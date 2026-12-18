// Builds the static site into dist/ from the captured page content and our own styles/scripts.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, 'src');
const dist = join(root, 'dist');

const meta = JSON.parse(readFileSync(join(src, 'pages/meta.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const FAVICON = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#343a40"/><circle cx="16" cy="16" r="7" fill="#adb5bd"/></svg>'
);

function rewriteLinks(html, prefix, converter) {
    const map = converter
        ? [['https://rvalladares.com/gp5/gp5converter/', prefix + 'gp5/gp5converter/']]
        : [
            ['https://rvalladares.com/gp5/gpeditor/usb.html', prefix + 'gp5/gpeditor/usb.html'],
            ['https://rvalladares.com/gp5/gpeditor/', prefix + 'gp5/gpeditor/'],
            ['https://rvalladares.com/gp5/gpscenes/bt.html', prefix + 'gp5/gpscenes/bt.html'],
            ['https://rvalladares.com/gp5/gpscenes/', prefix + 'gp5/gpscenes/'],
            ['https://rvalladares.com/gp5/gp5converter/', prefix + 'gp5/gp5converter/'],
        ];
    for (const [from, to] of map) html = html.split(from).join(to);
    return html;
}

function attrs(obj) {
    return Object.entries(obj).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
}

function page({ out, source, converter = false, scenes = false }) {
    const depth = out.split('/').length - 1;
    const prefix = '../'.repeat(depth);
    const m = meta[source];
    const content = rewriteLinks(readFileSync(join(src, 'pages', source + '.html'), 'utf8'), prefix, converter);
    const css = converter
        ? `<link rel="stylesheet" href="${prefix}vendor/bootstrap.min.css"><link rel="stylesheet" href="${prefix}assets/converter.css">`
        : `<link rel="stylesheet" href="${prefix}vendor/bootstrap.min.css"><link rel="stylesheet" href="${prefix}assets/editor.css">${scenes ? `<link rel="stylesheet" href="${prefix}assets/scenes.css">` : ''}`;
    const js = converter
        ? `<script src="${prefix}assets/converter.js" defer></script>`
        : `<script src="${prefix}vendor/bootstrap.bundle.min.js" defer></script><script src="${prefix}assets/${source === 'scenes' ? 'scenes.js' : source === 'scenes_bt' ? 'scenes_bt.js' : 'editor.js'}" defer></script>`;
    const html = `<!doctype html>
<html${attrs(m.html)}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1${converter ? '' : ', viewport-fit=cover'}">
<meta name="theme-color" content="#212529">
<meta name="description" content="${esc(m.description)}">
<title>${esc(m.title)}</title>
<link rel="icon" href="${FAVICON}" type="image/svg+xml">
${css}
${js}
</head>
<body${attrs(m.body)}>
${content}
</body>
</html>
`;
    const file = join(dist, out);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
    console.log('wrote', out, html.length);
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'vendor'), { recursive: true });
mkdirSync(join(dist, 'assets'), { recursive: true });
copyFileSync(join(root, 'node_modules/bootstrap/dist/css/bootstrap.min.css'), join(dist, 'vendor/bootstrap.min.css'));
copyFileSync(join(root, 'node_modules/bootstrap/dist/js/bootstrap.bundle.min.js'), join(dist, 'vendor/bootstrap.bundle.min.js'));
copyFileSync(join(src, 'editor.css'), join(dist, 'assets/editor.css'));
copyFileSync(join(src, 'editor.js'), join(dist, 'assets/editor.js'));
copyFileSync(join(src, 'converter.css'), join(dist, 'assets/converter.css'));
copyFileSync(join(src, 'converter.js'), join(dist, 'assets/converter.js'));
copyFileSync(join(src, 'scenes.css'), join(dist, 'assets/scenes.css'));
copyFileSync(join(src, 'scenes.js'), join(dist, 'assets/scenes.js'));
copyFileSync(join(src, 'scenes_bt.js'), join(dist, 'assets/scenes_bt.js'));

page({ out: 'index.html', source: 'editor' });
page({ out: 'gp5/gpeditor/index.html', source: 'editor' });
page({ out: 'gp5/gpeditor/usb.html', source: 'usb' });
page({ out: 'gp5/gpscenes/index.html', source: 'scenes', scenes: true });
page({ out: 'gp5/gpscenes/bt.html', source: 'scenes_bt', scenes: true });
page({ out: 'gp5/gp5converter/index.html', source: 'converter', converter: true });
