#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Incremental S3-compatible sync tool for Dockyard images -> Cloudflare R2.

Uses standard AWS Signature Version 4 (region=auto, service=s3) over HTTPS
with only the Python stdlib + `requests`. Never logs or prints secret values.

Credentials are read from environment variables first, falling back to `.env.r2`
in the repository root:
  R2_ACCOUNT_ID
  R2_BUCKET
  R2_ACCESS_KEY_ID
  R2_SECRET_ACCESS_KEY

Usage:
  python -X utf8 scripts/sync_r2_images.py --dry-run
  python -X utf8 scripts/sync_r2_images.py
  python -X utf8 scripts/sync_r2_images.py --check
  python -X utf8 scripts/sync_r2_images.py --pull
  python -X utf8 scripts/sync_r2_images.py --prune
  python -X utf8 scripts/sync_r2_images.py --workers 16 --proxy http://127.0.0.1:10808
"""

from __future__ import annotations

import argparse
import concurrent.futures
import datetime as dt
import hashlib
import hmac
import mimetypes
import os
import pathlib
import sys
import threading
import time
import urllib.parse
import xml.etree.ElementTree as ET

import requests

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_IMG_DIR = ROOT / "public" / "img"
DEFAULT_ENV_FILE = ROOT / ".env.r2"
DEFAULT_PREFIX = "img/"
DEFAULT_CACHE_CONTROL = "public, max-age=2592000"
AWS_REGION = "auto"
AWS_SERVICE = "s3"
RETRYABLE_STATUS = {429, 500, 502, 503, 504}

CONTENT_TYPE_MAP = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".avif": "image/avif",
    ".ico": "image/x-icon",
}

_THREAD_LOCAL = threading.local()


def _configure_stdio() -> None:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:
            pass


def _load_env_file(env_path: pathlib.Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if not env_path.is_file():
        return values
    for raw_line in env_path.read_text(encoding="utf-8-sig").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[7:].strip()
        if "=" not in line:
            continue
        k, v = line.split("=", 1)
        k = k.strip()
        v = v.strip()
        if len(v) >= 2 and v[0] == v[-1] and v[0] in ("'", '"'):
            v = v[1:-1]
        values[k] = v
    return values


def _resolve_credentials(env_path: pathlib.Path) -> tuple[str, str, str, str]:
    file_vals = _load_env_file(env_path)

    def get_val(name: str) -> str:
        return (os.environ.get(name) or file_vals.get(name) or "").strip()

    account_id = get_val("R2_ACCOUNT_ID")
    bucket = get_val("R2_BUCKET")
    access_key = get_val("R2_ACCESS_KEY_ID")
    secret_key = get_val("R2_SECRET_ACCESS_KEY")

    missing = [
        name
        for name, val in (
            ("R2_ACCOUNT_ID", account_id),
            ("R2_BUCKET", bucket),
            ("R2_ACCESS_KEY_ID", access_key),
            ("R2_SECRET_ACCESS_KEY", secret_key),
        )
        if not val
    ]
    if missing:
        raise RuntimeError(
            f"缺少 R2 凭据字段：{', '.join(missing)}。"
            f"请在环境变量或 {env_path.name} 中填写后再重试。"
        )
    return account_id, bucket, access_key, secret_key


def _rfc3986_quote(value: str) -> str:
    return urllib.parse.quote(value, safe="-_.~")


def _encode_path(path: str) -> str:
    segments = path.split("/")
    return "/".join(_rfc3986_quote(seg) for seg in segments)


def _hmac_sha256(key: bytes, msg: str) -> bytes:
    return hmac.new(key, msg.encode("utf-8"), hashlib.sha256).digest()


def _content_type_for(path: pathlib.Path) -> str:
    ext = path.suffix.lower()
    if ext in CONTENT_TYPE_MAP:
        return CONTENT_TYPE_MAP[ext]
    guessed, _ = mimetypes.guess_type(path.name)
    return guessed or "application/octet-stream"


def _file_hashes(path: pathlib.Path) -> tuple[str, str, int]:
    md5_h = hashlib.md5()
    sha_h = hashlib.sha256()
    total = 0
    with path.open("rb") as fp:
        for chunk in iter(lambda: fp.read(65536), b""):
            md5_h.update(chunk)
            sha_h.update(chunk)
            total += len(chunk)
    return md5_h.hexdigest(), sha_h.hexdigest(), total


class R2Client:
    """Minimal S3 SigV4 client targeting Cloudflare R2 path-style endpoints."""

    def __init__(
        self,
        account_id: str,
        bucket: str,
        access_key: str,
        secret_key: str,
        proxy: str | None = None,
        max_retries: int = 4,
    ) -> None:
        self.account_id = account_id
        self.bucket = bucket
        self.access_key = access_key
        self._secret_key = secret_key
        self.host = f"{account_id}.r2.cloudflarestorage.com"
        self.endpoint = f"https://{self.host}"
        self.proxy = proxy
        self.max_retries = max_retries

    def _session(self) -> requests.Session:
        sess = getattr(_THREAD_LOCAL, "r2_session", None)
        if sess is None:
            sess = requests.Session()
            if self.proxy:
                sess.proxies = {"http": self.proxy, "https": self.proxy}
            _THREAD_LOCAL.r2_session = sess
        return sess

    def _signing_key(self, datestamp: str) -> bytes:
        k_date = _hmac_sha256(("AWS4" + self._secret_key).encode("utf-8"), datestamp)
        k_region = _hmac_sha256(k_date, AWS_REGION)
        k_service = _hmac_sha256(k_region, AWS_SERVICE)
        return _hmac_sha256(k_service, "aws4_request")

    def _signed_request(
        self,
        method: str,
        object_key: str | None = None,
        query: dict[str, str] | None = None,
        body: bytes = b"",
        payload_sha256: str | None = None,
        extra_headers: dict[str, str] | None = None,
    ) -> requests.Response:
        bucket_enc = _rfc3986_quote(self.bucket)
        if object_key is None or object_key == "":
            canonical_uri = f"/{bucket_enc}"
        else:
            key_clean = object_key.lstrip("/")
            canonical_uri = f"/{bucket_enc}/{_encode_path(key_clean)}"

        canonical_query = ""
        if query:
            encoded_pairs = sorted(
                (_rfc3986_quote(str(k)), _rfc3986_quote(str(v)))
                for k, v in query.items()
            )
            canonical_query = "&".join(f"{k}={v}" for k, v in encoded_pairs)

        url = f"{self.endpoint}{canonical_uri}"
        if canonical_query:
            url = f"{url}?{canonical_query}"

        sha256_hex = payload_sha256 or hashlib.sha256(body).hexdigest()

        last_err: Exception | None = None
        for attempt in range(self.max_retries + 1):
            now = dt.datetime.now(dt.timezone.utc)
            amz_date = now.strftime("%Y%m%dT%H%M%SZ")
            datestamp = now.strftime("%Y%m%d")

            sign_headers: dict[str, str] = {
                "host": self.host,
                "x-amz-content-sha256": sha256_hex,
                "x-amz-date": amz_date,
            }
            if extra_headers:
                for hk, hv in extra_headers.items():
                    sign_headers[hk.lower()] = " ".join(str(hv).strip().split())

            sorted_keys = sorted(sign_headers.keys())
            canonical_headers = "".join(f"{k}:{sign_headers[k]}\n" for k in sorted_keys)
            signed_headers = ";".join(sorted_keys)

            canonical_request = "\n".join(
                (
                    method.upper(),
                    canonical_uri,
                    canonical_query,
                    canonical_headers,
                    signed_headers,
                    sha256_hex,
                )
            )
            credential_scope = f"{datestamp}/{AWS_REGION}/{AWS_SERVICE}/aws4_request"
            string_to_sign = "\n".join(
                (
                    "AWS4-HMAC-SHA256",
                    amz_date,
                    credential_scope,
                    hashlib.sha256(canonical_request.encode("utf-8")).hexdigest(),
                )
            )
            signature = hmac.new(
                self._signing_key(datestamp),
                string_to_sign.encode("utf-8"),
                hashlib.sha256,
            ).hexdigest()

            req_headers = {
                k: v for k, v in sign_headers.items() if k != "host"
            }
            req_headers["Authorization"] = (
                f"AWS4-HMAC-SHA256 Credential={self.access_key}/{credential_scope}, "
                f"SignedHeaders={signed_headers}, Signature={signature}"
            )

            try:
                resp = self._session().request(
                    method=method.upper(),
                    url=url,
                    headers=req_headers,
                    data=body if body else None,
                    timeout=(15, 60),
                )
            except requests.RequestException as exc:
                last_err = exc
                if attempt < self.max_retries:
                    time.sleep(min(16.0, 0.8 * (2 ** attempt)))
                    continue
                raise RuntimeError(
                    f"网络错误 ({method} {object_key or self.bucket}): {type(exc).__name__}: {exc}"
                ) from exc

            if resp.status_code in RETRYABLE_STATUS and attempt < self.max_retries:
                retry_after = resp.headers.get("Retry-After")
                delay = min(16.0, 0.8 * (2 ** attempt))
                if retry_after:
                    try:
                        delay = max(delay, min(30.0, float(retry_after)))
                    except ValueError:
                        pass
                time.sleep(delay)
                continue

            return resp

        raise RuntimeError(f"请求重试耗尽 ({method} {object_key or self.bucket}): {last_err}")

    def list_objects(self, prefix: str) -> dict[str, tuple[str, int]]:
        """List all remote objects under prefix -> {key: (etag_lower, size)}."""
        objects: dict[str, tuple[str, int]] = {}
        token: str | None = None
        while True:
            query: dict[str, str] = {
                "list-type": "2",
                "max-keys": "1000",
                "prefix": prefix,
            }
            if token:
                query["continuation-token"] = token
            resp = self._signed_request("GET", object_key=None, query=query)
            if resp.status_code != 200:
                snippet = resp.text[:300].replace("\n", " ")
                raise RuntimeError(
                    f"ListObjectsV2 失败 (HTTP {resp.status_code}): {snippet}"
                )
            root = ET.fromstring(resp.content)
            ns = ""
            if root.tag.startswith("{"):
                ns = root.tag.split("}", 1)[0] + "}"
            for item in root.findall(f"{ns}Contents"):
                key_el = item.find(f"{ns}Key")
                etag_el = item.find(f"{ns}ETag")
                size_el = item.find(f"{ns}Size")
                if key_el is None or not key_el.text:
                    continue
                etag = (etag_el.text or "").strip().strip('"').lower() if etag_el is not None else ""
                size = int((size_el.text or "0").strip()) if size_el is not None else 0
                objects[key_el.text] = (etag, size)
            trunc_el = root.find(f"{ns}IsTruncated")
            is_truncated = (trunc_el.text or "").strip().lower() == "true" if trunc_el is not None else False
            if not is_truncated:
                break
            next_el = root.find(f"{ns}NextContinuationToken")
            if next_el is None or not next_el.text:
                break
            token = next_el.text
        return objects

    def put_object(
        self,
        key: str,
        path: pathlib.Path,
        expected_md5: str,
        expected_sha256: str,
        cache_control: str = DEFAULT_CACHE_CONTROL,
    ) -> None:
        data = path.read_bytes()
        content_type = _content_type_for(path)
        resp = self._signed_request(
            "PUT",
            object_key=key,
            body=data,
            payload_sha256=expected_sha256,
            extra_headers={
                "Content-Type": content_type,
                "Cache-Control": cache_control,
            },
        )
        if not (200 <= resp.status_code < 300):
            snippet = resp.text[:250].replace("\n", " ")
            raise RuntimeError(f"PutObject 失败 ({key}, HTTP {resp.status_code}): {snippet}")
        remote_etag = (resp.headers.get("ETag") or "").strip().strip('"').lower()
        if remote_etag and "-" not in remote_etag and remote_etag != expected_md5:
            raise RuntimeError(f"ETag 校验不符 ({key}): 本地={expected_md5} 远端={remote_etag}")

    def delete_object(self, key: str) -> None:
        resp = self._signed_request("DELETE", object_key=key)
        if not (200 <= resp.status_code < 300):
            snippet = resp.text[:250].replace("\n", " ")
            raise RuntimeError(f"DeleteObject 失败 ({key}, HTTP {resp.status_code}): {snippet}")

    def get_object(
        self,
        key: str,
        dest: pathlib.Path,
        expected_etag: str = "",
        expected_size: int | None = None,
    ) -> int:
        resp = self._signed_request("GET", object_key=key)
        if not (200 <= resp.status_code < 300):
            snippet = resp.text[:250].replace("\n", " ")
            raise RuntimeError(f"GetObject 失败 ({key}, HTTP {resp.status_code}): {snippet}")
        data = resp.content
        if expected_size is not None and len(data) != expected_size:
            raise RuntimeError(f"大小校验不符 ({key}): 远端={expected_size} 实收={len(data)}")
        if expected_etag and "-" not in expected_etag:
            actual_md5 = hashlib.md5(data).hexdigest()
            if actual_md5 != expected_etag:
                raise RuntimeError(f"MD5 校验不符 ({key}): 远端={expected_etag} 实收={actual_md5}")
        dest.parent.mkdir(parents=True, exist_ok=True)
        tmp = dest.parent / f".{dest.name}.tmp.{threading.get_ident()}"
        try:
            tmp.write_bytes(data)
            os.replace(tmp, dest)
        except Exception:
            try:
                if tmp.exists():
                    tmp.unlink()
            except OSError:
                pass
            raise
        return len(data)


def _scan_local_files(img_dir: pathlib.Path, prefix: str) -> list[tuple[str, pathlib.Path]]:
    if not img_dir.is_dir():
        raise RuntimeError(f"本地图片目录不存在：{img_dir}")
    norm_prefix = prefix.strip("/")
    items: list[tuple[str, pathlib.Path]] = []
    for p in sorted(img_dir.rglob("*")):
        if not p.is_file():
            continue
        rel = p.relative_to(img_dir).as_posix()
        key = f"{norm_prefix}/{rel}" if norm_prefix else rel
        items.append((key, p))
    return items


def parse_args() -> argparse.Namespace:
    ap = argparse.ArgumentParser(
        description="Incremental sync of public/img/ to Cloudflare R2 via S3 SigV4."
    )
    ap.add_argument("--dry-run", action="store_true", help="仅比对并打印计划，不发写请求")
    ap.add_argument(
        "--check",
        action="store_true",
        help="只读校验：若有任何本地图片缺失或 MD5/大小不符则返回退出码 1",
    )
    ap.add_argument(
        "--pull",
        action="store_true",
        help="反向同步模式：从 R2 prefix 拉取缺失或 MD5/大小不一致的对象到本地 --dir",
    )
    ap.add_argument(
        "--filter",
        default=None,
        help="可选相对路径前缀/子串过滤（如 ships/bismarck），配合 --pull 定向拉取",
    )
    ap.add_argument(
        "--limit",
        type=int,
        default=0,
        help="可选最多处理文件数（0 表示不限），便于快速冒烟自测",
    )
    ap.add_argument(
        "--prune",
        action="store_true",
        help="额外删除 R2 prefix 下本地已不存在的孤儿对象（默认关闭）",
    )
    ap.add_argument(
        "--workers",
        type=int,
        default=16,
        help="并发上传/删除线程数（默认 16）",
    )
    ap.add_argument(
        "--proxy",
        default=None,
        help="可选 HTTP/HTTPS 代理 URL，如 http://127.0.0.1:10808",
    )
    ap.add_argument(
        "--dir",
        type=pathlib.Path,
        default=DEFAULT_IMG_DIR,
        help="本地图片目录（默认 public/img）",
    )
    ap.add_argument(
        "--prefix",
        default=DEFAULT_PREFIX,
        help="R2 对象键前缀（默认 img/）",
    )
    ap.add_argument(
        "--env-file",
        type=pathlib.Path,
        default=DEFAULT_ENV_FILE,
        help="凭据文件路径（默认 .env.r2，环境变量优先）",
    )
    return ap.parse_args()


def main() -> int:
    _configure_stdio()
    args = parse_args()
    if args.workers < 1:
        print("错误：--workers 必须 >= 1", file=sys.stderr)
        return 1
    if args.limit < 0:
        print("错误：--limit 必须 >= 0", file=sys.stderr)
        return 1
    if args.pull and (args.check or args.prune):
        print("错误：--pull 不能与 --check 或 --prune 混用", file=sys.stderr)
        return 1

    try:
        account_id, bucket, access_key, secret_key = _resolve_credentials(args.env_file)
    except RuntimeError as exc:
        print(f"错误：{exc}", file=sys.stderr)
        return 1

    t0 = time.monotonic()
    img_dir = args.dir if args.dir.is_absolute() else (ROOT / args.dir)
    prefix = args.prefix
    client = R2Client(
        account_id=account_id,
        bucket=bucket,
        access_key=access_key,
        secret_key=secret_key,
        proxy=args.proxy,
    )

    if args.pull:
        print(f"反向拉取：r2://{bucket}/{prefix} -> {img_dir}", flush=True)
        if not img_dir.exists() and not args.dry_run:
            img_dir.mkdir(parents=True, exist_ok=True)
        img_root_resolved = img_dir.resolve()
        print("拉取远端对象列表（ListObjectsV2）...", flush=True)
        try:
            remote_map = client.list_objects(prefix)
        except RuntimeError as exc:
            print(f"错误：{exc}", file=sys.stderr)
            return 1
        print(f"远端现有对象：{len(remote_map)}（耗时 {time.monotonic() - t0:.1f}s）", flush=True)

        norm_prefix = prefix.strip("/")
        prefix_slash = f"{norm_prefix}/" if norm_prefix else ""
        flt = args.filter.replace("\\", "/").lstrip("/") if args.filter else None

        to_download: list[tuple[str, pathlib.Path, str, int]] = []
        skipped = 0
        missing = 0
        mismatched = 0
        dl_bytes = 0
        matched_count = 0

        for key in sorted(remote_map.keys()):
            if prefix_slash:
                if not key.startswith(prefix_slash):
                    continue
                rel = key[len(prefix_slash) :]
            else:
                rel = key
            if not rel or rel.endswith("/"):
                continue
            parts = pathlib.PurePosixPath(rel).parts
            if ".." in parts or rel.startswith("/"):
                print(f"警告：跳过不安全的远端键 {key}", file=sys.stderr)
                continue
            if flt and not (rel.startswith(flt) or flt in rel):
                continue
            dest = (img_dir / pathlib.Path(*parts)).resolve()
            try:
                dest.relative_to(img_root_resolved)
            except ValueError:
                print(f"警告：跳过越界路径 {key}", file=sys.stderr)
                continue
            matched_count += 1
            if args.limit > 0 and matched_count > args.limit:
                break
            etag, size = remote_map[key]
            if dest.is_file():
                md5_hex, _, local_size = _file_hashes(dest)
                is_multipart = "-" in etag
                if local_size == size and (is_multipart or not etag or md5_hex == etag):
                    skipped += 1
                    continue
                mismatched += 1
            else:
                missing += 1
            to_download.append((key, dest, etag, size))
            dl_bytes += size

        print(
            f"比对结果：待下载 {len(to_download)}（缺失 {missing} / 不一致 {mismatched}，"
            f"{dl_bytes / 1048576:.1f} MiB）| 跳过 {skipped}",
            flush=True,
        )
        if args.dry_run:
            print("[dry-run] 未执行任何写操作。", flush=True)
            return 0

        downloaded = 0
        failed_downloads: list[tuple[str, str]] = []
        t_dl = time.monotonic()
        if to_download:
            print(f"开始并发下载（workers={args.workers}）...", flush=True)
            with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
                fut_map = {
                    ex.submit(client.get_object, key, dest, etag, size): key
                    for key, dest, etag, size in to_download
                }
                done = 0
                total = len(fut_map)
                for fut in concurrent.futures.as_completed(fut_map):
                    key = fut_map[fut]
                    done += 1
                    try:
                        fut.result()
                        downloaded += 1
                    except Exception as exc:
                        failed_downloads.append((key, str(exc)))
                    if done % 200 == 0 or done == total:
                        elapsed = max(0.001, time.monotonic() - t_dl)
                        rate = done / elapsed
                        print(
                            f"  进度 {done}/{total} | 成功 {downloaded} | 跳过 {skipped} | "
                            f"失败 {len(failed_downloads)} | {elapsed:.1f}s ({rate:.1f} files/s)",
                            flush=True,
                        )
        total_elapsed = time.monotonic() - t0
        print(
            f"完成：下载 {downloaded} | 跳过 {skipped} | 失败 {len(failed_downloads)} | "
            f"总耗时 {total_elapsed:.1f}s",
            flush=True,
        )
        if failed_downloads:
            for key, err in failed_downloads[:20]:
                print(f"  x {key}: {err}", file=sys.stderr)
            return 1
        return 0

    print(f"扫描本地目录：{img_dir} -> r2://{bucket}/{prefix}", flush=True)
    local_items = _scan_local_files(img_dir, prefix)
    local_keys = {k for k, _ in local_items}
    print(f"本地文件数：{len(local_items)}", flush=True)

    print("拉取远端对象列表（ListObjectsV2）...", flush=True)
    try:
        remote_map = client.list_objects(prefix)
    except RuntimeError as exc:
        print(f"错误：{exc}", file=sys.stderr)
        return 1
    print(f"远端现有对象：{len(remote_map)}（耗时 {time.monotonic() - t0:.1f}s）", flush=True)

    to_upload: list[tuple[str, pathlib.Path, str, str, int]] = []
    skipped = 0
    mismatched = 0
    missing = 0
    upload_bytes = 0

    for key, path in local_items:
        md5_hex, sha_hex, size = _file_hashes(path)
        remote = remote_map.get(key)
        if remote is not None and remote[0] == md5_hex and remote[1] == size:
            skipped += 1
            continue
        if remote is None:
            missing += 1
        else:
            mismatched += 1
        to_upload.append((key, path, md5_hex, sha_hex, size))
        upload_bytes += size

    orphans = sorted(k for k in remote_map.keys() if k not in local_keys)

    print(
        f"比对结果：待上传 {len(to_upload)}（缺失 {missing} / 不一致 {mismatched}，"
        f"{upload_bytes / 1048576:.1f} MiB）| 跳过 {skipped} | 远端孤儿 {len(orphans)}",
        flush=True,
    )

    if args.check:
        if to_upload:
            print("校验失败：以下本地图片在 R2 缺失或不一致（最多列 20 条）：", file=sys.stderr)
            for key, _, _, _, _ in to_upload[:20]:
                print(f"  - {key}", file=sys.stderr)
            return 1
        print(f"校验通过：{len(local_items)}/{len(local_items)} 张图片在 R2 完整且 MD5/大小一致。", flush=True)
        if orphans:
            print(f"提示：远端存在 {len(orphans)} 个本地无对应的孤儿对象（如需清理可运行 --prune）。", flush=True)
        return 0

    if args.dry_run:
        if args.prune:
            print(f"[dry-run] 将删除远端孤儿：{len(orphans)}", flush=True)
        print("[dry-run] 未执行任何写操作。", flush=True)
        return 0

    uploaded = 0
    failed_uploads: list[tuple[str, str]] = []
    t_up = time.monotonic()

    if to_upload:
        print(f"开始并发上传（workers={args.workers}）...", flush=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
            fut_map = {
                ex.submit(client.put_object, key, path, md5_hex, sha_hex): key
                for key, path, md5_hex, sha_hex, _ in to_upload
            }
            done = 0
            total = len(fut_map)
            for fut in concurrent.futures.as_completed(fut_map):
                key = fut_map[fut]
                done += 1
                try:
                    fut.result()
                    uploaded += 1
                except Exception as exc:
                    failed_uploads.append((key, str(exc)))
                if done % 200 == 0 or done == total:
                    elapsed = max(0.001, time.monotonic() - t_up)
                    rate = done / elapsed
                    print(
                        f"  进度 {done}/{total} | 成功 {uploaded} | 跳过 {skipped} | "
                        f"失败 {len(failed_uploads)} | {elapsed:.1f}s ({rate:.1f} files/s)",
                        flush=True,
                    )

    deleted = 0
    failed_deletes: list[tuple[str, str]] = []
    if args.prune and orphans:
        print(f"开始清理远端孤儿（{len(orphans)} 个）...", flush=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
            fut_map = {ex.submit(client.delete_object, key): key for key in orphans}
            for fut in concurrent.futures.as_completed(fut_map):
                key = fut_map[fut]
                try:
                    fut.result()
                    deleted += 1
                except Exception as exc:
                    failed_deletes.append((key, str(exc)))

    total_elapsed = time.monotonic() - t0
    print(
        f"完成：上传 {uploaded} | 跳过 {skipped} | 删除孤儿 {deleted} | "
        f"失败 {len(failed_uploads) + len(failed_deletes)} | 总耗时 {total_elapsed:.1f}s",
        flush=True,
    )

    if failed_uploads or failed_deletes:
        for key, err in (failed_uploads + failed_deletes)[:20]:
            print(f"  x {key}: {err}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
