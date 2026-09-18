#!/usr/bin/env python3
"""
gen_knowledge_audio.py —— 从 src/knowledge.json 读取知识点文案，
调用 TTS skill（./TTS skill/tts_skill）批量生成中英文播报语音，
输出到 public/audio/，供前端悬浮小灯泡知识点播报使用。

用法：
    python3 gen_knowledge_audio.py            # 生成全部（跳过已存在且非空文件）
    python3 gen_knowledge_audio.py --force    # 强制重新生成
    python3 gen_knowledge_audio.py --lang zh  # 只生成中文
    python3 gen_knowledge_audio.py --list     # 只列出待生成清单
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "TTS skill"))

from tts_skill import TTSClient, BatchItem, BatchConfig, OutputTarget  # noqa: E402

# 音色选择：面向小学生 —— 中文用「晓伊（活泼）」，英文用「Ana（儿童）」
VOICES = {
    "zh": "zh-CN-XiaoyiNeural",
    "en": "en-US-AnaNeural",
}
SPEED = 0.95  # 稍慢语速，便于小朋友听清
MIN_VALID_BYTES = 1024  # <1KB 的 mp3 视为损坏，需重新生成


def main() -> int:
    ap = argparse.ArgumentParser(description="生成知识点播报语音")
    ap.add_argument("--force", action="store_true", help="忽略已存在文件，强制重新生成")
    ap.add_argument("--lang", choices=["zh", "en"], default=None, help="只生成指定语言")
    ap.add_argument("--concurrency", type=int, default=3, help="并发数（默认 3，≤5）")
    ap.add_argument("--list", action="store_true", help="只列出待生成的条目，不调用 TTS")
    args = ap.parse_args()

    data = json.loads((ROOT / "src" / "knowledge.json").read_text(encoding="utf-8"))
    points = data.get("points", [])
    if not points:
        print("knowledge.json 中没有知识点", file=sys.stderr)
        return 1

    out_dir = ROOT / "public" / "audio"
    out_dir.mkdir(parents=True, exist_ok=True)

    # —— 第一遍扫描：决定哪些要重生成 ——
    todo: list[tuple[str, str, str, str]] = []  # (kp_id, lang, text, dest_filename)
    for p in points:
        for lang in ("zh", "en"):
            if args.lang and lang != args.lang:
                continue
            fname = p["audio"][lang]
            dest = out_dir / fname
            text = (p["text"][lang] or "").strip()
            if not text:
                print(f"[跳过] {p['id']}/{lang} 文案为空", file=sys.stderr)
                continue
            # 跳过已存在且未损坏的文件（除非 --force）
            if not args.force and dest.exists() and dest.stat().st_size >= MIN_VALID_BYTES:
                continue
            todo.append((p["id"], lang, text, fname))

    if args.list:
        for kp_id, lang, _, fname in todo:
            print(f"  [{lang}] {kp_id} -> {fname}")
        print(f"\n共 {len(todo)} 条待生成。")
        return 0

    if not todo:
        print("所有音频均已存在，无需生成（可用 --force 强制重建）。")
        return 0

    print(f"待合成 {len(todo)} 条（音色：{VOICES}）…", file=sys.stderr)

    # —— 用临时子目录合成，避免互相覆盖 ——
    import tempfile, shutil
    tmp_root = Path(tempfile.mkdtemp(prefix="kp_audio_", dir=ROOT))
    try:
        # 每条独占 tmp 文件名（global counter），永不冲突
        items: list[BatchItem] = []
        for idx, (kp_id, lang, text, _fname) in enumerate(todo):
            items.append(BatchItem(
                text=text,
                voice=VOICES[lang],
                speed=SPEED,
                output_basename=f"{idx:03d}_{lang}_{kp_id}",
            ))

        client = TTSClient()
        target = OutputTarget(directory=tmp_root, use_desktop=False)

        report = client.synthesize_batch(
            items,
            target=target,
            config=BatchConfig(concurrency=args.concurrency, fail_fast=False),
        )

        moved, failed = 0, []
        # 按索引精确配对 —— synthesize_batch 按提交顺序返回 results
        for idx, ((kp_id, lang, _text, fname), r) in enumerate(zip(todo, report.results)):
            dest = out_dir / fname
            if r.success and r.path and r.path.exists():
                # 二次校验：空文件 / 极小文件视作失败
                if r.path.stat().st_size < MIN_VALID_BYTES:
                    failed.append((fname, "音频文件过小，可能合成失败"))
                    print(f"  FAIL {fname}: 音频过小 ({r.path.stat().st_size}B)", file=sys.stderr)
                    try:
                        r.path.unlink(missing_ok=True)
                    except Exception:
                        pass
                    continue
                # 用 copy+unlink 原子替换（Path.replace 在某些 fs 上会跨设备失败，copy 更稳）
                shutil.copyfile(r.path, dest)
                try:
                    r.path.unlink(missing_ok=True)
                except Exception:
                    pass
                moved += 1
                print(f"  OK  {fname} ({dest.stat().st_size} bytes)")
            else:
                failed.append((fname, r.error or "未知错误"))
                print(f"  FAIL {fname}: {r.error}", file=sys.stderr)

        print(f"\n完成：成功 {moved}，失败 {len(failed)}，目录 {out_dir}", file=sys.stderr)
        if failed:
            print("\n失败明细：", file=sys.stderr)
            for fname, err in failed:
                print(f"  - {fname}: {err}", file=sys.stderr)
        return 0 if not failed else 4
    finally:
        # 清理临时目录（含残留 __tmp_*.mp3）
        try:
            shutil.rmtree(tmp_root, ignore_errors=True)
        except Exception:
            pass


if __name__ == "__main__":
    sys.exit(main())
