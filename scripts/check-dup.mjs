#!/usr/bin/env node
// ソース内の「同じ行の並び」（重複コードの機械検出）を探すスクリプト
//   pnpm check:dup
// 5行以上が他の場所（別ファイル・同一ファイル内）と完全に一致していたら報告する。
// 終了コード1で終わるので、CI のゲートにも使える。
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const MIN_LINES = 5;
const TARGET_DIRS = ['src', 'tests'];

/** 対象ファイル（.ts / .css / .html）を集める */
const collectFiles = () => {
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (['.ts', '.css', '.html'].includes(path.extname(entry.name))) files.push(full);
    }
  };
  TARGET_DIRS.forEach((dir) => walk(path.join(root, dir)));
  return files;
};

/** 行の配列。右空白を除き、空行は比較対象外（長さ0）にする */
const readLines = (file) =>
  fs.readFileSync(file, 'utf8').split('\n').map((line) => line.replace(/\s+$/, ''));

/** fileA の [ai..] と fileB の [bj..] から始まる一致する最長の塊を探す */
const findBlocks = (fileA, linesA, fileB, linesB) => {
  const blocks = [];
  const index = new Map();
  for (let i = 0; i <= linesA.length - MIN_LINES; i++) {
    const line = linesA[i];
    if (!line) continue;
    if (!index.has(line)) index.set(line, []);
    index.get(line).push(i);
  }
  for (let j = 0; j <= linesB.length - MIN_LINES; j++) {
    const line = linesB[j];
    if (!line) continue;
    for (const i of index.get(line) ?? []) {
      // 同一ファイル内では、自分自身と完全に重なる範囲は除外
      if (fileA === fileB && i === j) continue;
      let length = 0;
      while (
        i + length < linesA.length && j + length < linesB.length &&
        linesA[i + length] === linesB[j + length] && linesA[i + length]
      ) length++;
      if (length >= MIN_LINES) {
        blocks.push({ fileA, fileB, ai: i, bj: j, length });
        break;
      }
    }
  }
  return blocks;
};

const files = collectFiles();
const lines = new Map(files.map((file) => [file, readLines(file)]));

const blocks = [];
for (let a = 0; a < files.length; a++) {
  for (let b = a; b < files.length; b++) {
    blocks.push(...findBlocks(files[a], lines.get(files[a]), files[b], lines.get(files[b])));
  }
}

// 同じ開始位置の重複報告をまとめる
const deduped = [];
for (const block of blocks) {
  const last = deduped[deduped.length - 1];
  if (last && last.fileA === block.fileA && last.fileB === block.fileB && last.ai === block.ai) continue;
  deduped.push(block);
}

const rel = (file) => path.relative(root, file);
let total = 0;
for (const block of deduped) {
  total += block.length;
  console.log(
    `${rel(block.fileA)} [${block.ai + 1}-${block.ai + block.length}]` +
    `  <->  ${rel(block.fileB)} [${block.bj + 1}-${block.bj + block.length}]` +
    `  (${block.length}行${block.fileA === block.fileB ? '・同一ファイル内' : ''})`
  );
  lines.get(block.fileA).slice(block.ai, block.ai + Math.min(block.length, 8))
    .forEach((line) => console.log('    | ' + line.slice(0, 100)));
  if (block.length > 8) console.log('    | ...');
}

console.log(`\n重複ブロック: ${deduped.length}件 / 重複行数: ${total}`);
if (deduped.length > 0) {
  console.log('重複が見つかりました。共通化できるか確認してください。');
  process.exit(1);
}