#!/usr/bin/env python3
"""用同一批录音跑一个识别模型，结果存成表格，可以直接导入网站的“对照面板”。

先装：pip install sherpa-onnx numpy
模型从 https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models 下载并解压。

用法（在 livemap-dialect-asr 目录下）：
  python scripts/asr-bench.py --kind whisper --model 模型文件夹 --name "Whisper-medium" public/assets/audio/*.wav > 结果.csv
--kind：whisper（Whisper 各尺寸，或自己微调后转成 ONNX 的 Whisper）、sense（SenseVoice）、wenet（WeNet CTC，如吴语 Conformer-U2++）
文件夹里有 INT8 版本时优先用 INT8。录音要是 16 位 PCM 的 WAV。
clip 列是录音文件名（不带 .wav），ref 列留空：网站自带的四段录音会自动配上参考答案，自己的录音请把答案填进去。
"""
import argparse, csv, sys, time, wave
from pathlib import Path


def pick(folder, *patterns):
    for p in patterns:
        hit = sorted(Path(folder).glob(p))
        if hit:
            return str(hit[0])
    sys.exit(f"在 {folder} 里没有找到 {patterns[-1]}")


def load(kind, folder, threads):
    import sherpa_onnx

    make = sherpa_onnx.OfflineRecognizer
    tokens = pick(folder, "*tokens.txt")
    if kind == "whisper":
        return make.from_whisper(
            encoder=pick(folder, "*encoder.int8.onnx", "*encoder*.onnx"),
            decoder=pick(folder, "*decoder.int8.onnx", "*decoder*.onnx"),
            tokens=tokens, language="zh", task="transcribe", num_threads=threads)
    model = pick(folder, "model.int8.onnx", "*.onnx")
    if kind == "sense":
        return make.from_sense_voice(model=model, tokens=tokens, language="zh", use_itn=False, num_threads=threads)
    return make.from_wenet_ctc(model=model, tokens=tokens, num_threads=threads)


def read(path):
    import numpy as np

    with wave.open(path) as w:
        if w.getsampwidth() != 2:
            sys.exit(f"{path} 不是 16 位 WAV")
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        return w.getframerate(), pcm.reshape(-1, w.getnchannels()).mean(axis=1)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--kind", choices=["whisper", "sense", "wenet"], required=True)
    a.add_argument("--model", required=True)
    a.add_argument("--name", required=True)
    a.add_argument("--threads", type=int, default=2)
    a.add_argument("wavs", nargs="+")
    o = a.parse_args()
    rec = load(o.kind, o.model, o.threads)
    out = csv.writer(sys.stdout, lineterminator="\n")
    out.writerow(["model", "clip", "ref", "out"])
    for path in o.wavs:
        rate, pcm = read(path)
        s = rec.create_stream()
        s.accept_waveform(rate, pcm)
        t = time.time()
        rec.decode_stream(s)
        out.writerow([o.name, Path(path).stem, "", s.result.text.strip()])
        print(f"{Path(path).name}: {time.time() - t:.1f} 秒", file=sys.stderr)


if __name__ == "__main__":
    main()
