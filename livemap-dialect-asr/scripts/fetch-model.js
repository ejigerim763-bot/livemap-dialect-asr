#!/usr/bin/env node
/* 下载试音页要用的吴语识别模型，放到 public/assets/model/。
 * 用法：node scripts/fetch-model.js            从 GitHub 下载（约 134 MB 的压缩包）
 *       node scripts/fetch-model.js 文件.onnx   用已经下载好的 model.int8.onnx
 * 模型核对 SHA-256 后切成每段 10 MB，网页一段一段读，断了也不用从头来。
 * 模型不提交到仓库（见 .gitignore），发布网站时要把 assets/model/ 一起上传。
 * 来源：WenetSpeech-Wu（Apache-2.0），由 sherpa-onnx 转成 ONNX INT8。 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { engine } = require('../public/data-lab.js');

const NAME = 'sherpa-onnx-wenetspeech-wu-u2pp-conformer-ctc-zh-int8-2026-02-03';
const URL_ = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/' + NAME + '.tar.bz2';
const OUT = path.join(__dirname, '..', 'public', 'assets', 'model');
const PART = 10 * 1024 * 1024;

let file = process.argv[2], tmp = null;
if (!file) {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wu-model-'));
  const tar = path.join(tmp, 'model.tar.bz2');
  console.log('正在下载', URL_);
  execFileSync('curl', ['-fL', '--retry', '3', '-o', tar, URL_], { stdio: ['ignore', 'inherit', 'inherit'] });
  console.log('正在解压');
  execFileSync('tar', ['-xjf', tar, '-C', tmp, NAME + '/model.int8.onnx']);
  file = path.join(tmp, NAME, 'model.int8.onnx');
}
const buf = fs.readFileSync(file);
const sum = crypto.createHash('sha256').update(buf).digest('hex');
if (buf.length !== engine.bytes || sum !== engine.sha256) {
  console.error('模型文件不对：大小或 SHA-256 与 public/data-lab.js 里记录的不一致，没有写入。\n实际：', buf.length, sum);
  process.exit(1);
}
fs.mkdirSync(OUT, { recursive: true });
const parts = [];
for (let i = 0; i * PART < buf.length; i++) {
  const name = 'part-' + String(i).padStart(2, '0') + '.bin';
  fs.writeFileSync(path.join(OUT, name), buf.subarray(i * PART, (i + 1) * PART));
  parts.push(name);
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ parts }));
if (tmp) fs.rmSync(tmp, { recursive: true });
console.log('已写入', path.relative(process.cwd(), OUT), '共', parts.length, '段，SHA-256 核对无误');
