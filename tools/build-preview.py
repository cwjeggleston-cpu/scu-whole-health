#!/usr/bin/env python3
"""Build a single-file preview of SCU Whole Health: fonts, styles and scripts inlined.
Usage: python3 tools/build-preview.py  ->  dist/SCU-Whole-Health-preview.html"""
import base64, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUB = ROOT / 'public'
OUT = ROOT / 'dist' / 'SCU-Whole-Health-preview.html'

html = (PUB / 'index.html').read_text(encoding='utf-8')
css = (PUB / 'app.css').read_text(encoding='utf-8')
css = re.sub(r'url\((fonts/[^)]+\.woff2)\)',
             lambda m: 'url(data:font/woff2;base64,' + base64.b64encode((PUB / m.group(1)).read_bytes()).decode() + ')', css)
html = html.replace('<link rel="stylesheet" href="app.css">', '<style>\n' + css + '\n</style>')
html = re.sub(r'\n?<link rel="(?:manifest|apple-touch-icon|preload)"[^>]*>', '', html)
fav = base64.b64encode((PUB / 'icons' / 'favicon.svg').read_bytes()).decode()
html = re.sub(r'<link rel="icon"[^>]*>', '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,' + fav + '">', html)
html = html.replace('<script src="config.js"></script>', '<script>window.SCU_PREVIEW = true;</script>\n<script src="config.js"></script>')
html = html.replace('<script src="main.js"></script>', '<script src="vendor/qrcode.js"></script>\n<script src="main.js"></script>')

def inline(m):
    js = (PUB / m.group(1)).read_text(encoding='utf-8').replace('</script', '<\\/script')
    return '<script>\n/* ' + m.group(1) + ' */\n' + js + '\n</script>'

html = re.sub(r'<script src="([^"]+\.js)"></script>', inline, html)
html = re.sub(r'brand/([\w.-]+\.png)', lambda m: 'data:image/png;base64,' + base64.b64encode((PUB / 'brand' / m.group(1)).read_bytes()).decode(), html)
OUT.parent.mkdir(exist_ok=True)
OUT.write_text(html, encoding='utf-8')
print(f'Wrote {OUT} ({OUT.stat().st_size / 1024:.0f} KB)')
