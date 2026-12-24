# 负向测试：确认 check_operation_links 真能抓到双向引用不一致。
# 2026-12-10 重构：在独立临时目录运行，绝不修改真实 data/ 目录。
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"


def build_sandbox(tmp_dir: Path):
    """复制最小必要数据到临时目录，确保测试毫秒级完成且 100% 隔离。"""
    shutil.copy2(DATA / "fields.yaml", tmp_dir / "fields.yaml")
    shutil.copy2(DATA / "sources.yaml", tmp_dir / "sources.yaml")
    (tmp_dir / "battles").mkdir()
    (tmp_dir / "operations").mkdir()
    (tmp_dir / "ships").mkdir()
    shutil.copy2(DATA / "battles" / "denmark-strait.yaml", tmp_dir / "battles" / "denmark-strait.yaml")
    shutil.copy2(DATA / "battles" / "last-battle.yaml", tmp_dir / "battles" / "last-battle.yaml")
    shutil.copy2(DATA / "operations" / "rheinubung.yaml", tmp_dir / "operations" / "rheinubung.yaml")
    # 仅复制这两场战役真实引用的舰艇文件，避免空壳 ship 触发 0-fact 警告
    for p in (DATA / "ships").glob("*.yaml"):
        if p.stem in (
            "bismarck", "prinz-eugen", "hood", "prince-of-wales", "norfolk", "suffolk",
            "king-george-v", "rodney", "dorsetshire", "ark-royal", "victorious",
            "sheffield", "cossack", "maori", "sikh", "zulu", "piorun", "u-556",
            "anthony", "echo", "u-74",
        ):
            shutil.copy2(p, tmp_dir / "ships" / p.name)


def run(tmp_dir: Path):
    env = os.environ.copy()
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONUTF8"] = "1"
    r = subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "validate.py"), "--data", str(tmp_dir), "--json"],
        capture_output=True, text=True, encoding="utf-8", cwd=str(ROOT), env=env,
    )
    try:
        return json.loads(r.stdout)
    except json.JSONDecodeError:
        print("校验器输出不是 JSON：", r.stdout[:400], r.stderr[:400])
        return {"errors": [], "warnings": []}


def expect(label, items, needle):
    hits = [e for e in items if needle in str(e)]
    status = "OK  " if hits else "FAIL"
    print(f"{status} {label}")
    if not hits:
        print(f"     期望含 {needle!r}，实际：")
        for e in items[:6]:
            print("       -", str(e)[:140])
    return bool(hits)


def main():
    ok = True
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        build_sandbox(tmp)
        battle = tmp / "battles" / "denmark-strait.yaml"
        op = tmp / "operations" / "rheinubung.yaml"
        orig_battle = battle.read_text(encoding="utf-8")
        orig_op = op.read_text(encoding="utf-8")

        # 用例 1：战斗文件写了不存在的系列 id
        battle.write_text(orig_battle.replace("operation: rheinubung", "operation: nonexistent-op"), encoding="utf-8")
        d = run(tmp)
        ok &= expect("战斗引用不存在的系列 → 报错", d["errors"], "nonexistent-op")
        battle.write_text(orig_battle, encoding="utf-8")

        # 用例 2：系列里删掉 battle 指向，但战斗文件仍写 operation
        op.write_text(orig_op.replace("  - battle: denmark-strait\n    label:", "  - label:"), encoding="utf-8")
        d = run(tmp)
        ok &= expect("系列不再收录、战斗仍反向引用 → 报错", d["errors"], "phases 里没有")
        op.write_text(orig_op, encoding="utf-8")

        # 用例 3：phase 指向不存在的战斗
        op.write_text(orig_op.replace("battle: denmark-strait", "battle: ghost-battle"), encoding="utf-8")
        d = run(tmp)
        ok &= expect("phase 指向不存在的战役 → 报错", d["errors"], "ghost-battle")
        op.write_text(orig_op, encoding="utf-8")

        # 收尾：确认复原后无错误
        d = run(tmp)
        clean = not d["errors"] and not d["warnings"]
        print(("OK  " if clean else "FAIL") + " 复原后应无错误无警告")
        ok &= clean

    print()
    print("全部通过" if ok else "有用例失败")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
