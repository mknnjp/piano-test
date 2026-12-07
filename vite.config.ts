import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

// 3ページ共通の HTML 前半（doctype・<html>・head の共通部分）を build/dev 時に展開する。
// 各 HTML は先頭を `<!-- inject:common-head -->` だけにして、
// ページ固有の title・viewport・スタイルはこの直後に書く。
const COMMON_HEAD = `<!DOCTYPE html>
<html lang="ja">

<head>
  <meta charset="UTF-8" />
  <link rel="stylesheet" href="/src/styles/common.css" />
`;

const HEAD_MARKER = '<!-- inject:common-head -->';

const commonHeadPlugin = (): Plugin => ({
  name: 'piano-test-common-head',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => (html.includes(HEAD_MARKER) ? html.replace(HEAD_MARKER, COMMON_HEAD) : html)
  }
});

export default defineConfig({
  base: './',
  plugins: [commonHeadPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        noteMap: fileURLToPath(new URL('./note-map.html', import.meta.url)),
        pianoTest: fileURLToPath(new URL('./piano_test2.html', import.meta.url))
      }
    }
  }
});