"""Rebuild the local navigation in this site's own seed pages (site/**/*.html with a <header class="top">).
tools/local-menu.json is Wellness's menu object from the hub's family.json (Site__Health site/family/family.json,
sites[id="wellness"].menu); tests/family.test.mjs checks they agree. The family bar is left to /family/.
Pages built by tools/sync-template.sh (header class "mast", once the check-up lands) take their menu from
overlay/partials/ instead, so this script never touches them.
"""
from pathlib import Path
from html import escape
import json, re

root = Path(__file__).resolve().parents[1]
site = root / 'site'
menu = json.loads((root / 'tools/local-menu.json').read_text(encoding='utf-8'))
for page in sorted(site.rglob('*.html')):
    source = page.read_text(encoding='utf-8')
    path = '/' + page.relative_to(site).as_posix().removesuffix('index.html')
    if 'data-health-family' not in source or not re.search(r'<header class="top(?: guide-head)?">', source):
        continue
    def link(pair, clinic=False):
        title, url = pair
        if not re.fullmatch(r'/(?!/)[a-z0-9/?=.-]*|https://(?:platform\.)?health\.sovereignweb\.site/[a-z/#-]+', url):
            raise ValueError(url)
        if url.startswith('/') and not (site / url.split('?')[0].strip('/') / 'index.html').is_file():
            raise ValueError(url)
        active = ' aria-current="page"' if path == url else ''
        attr = ' class="clinic"' if clinic else ''
        suffix = ' <span aria-hidden="true">↗</span>' if clinic else ''
        return f'<a{attr} href="{escape(url)}"{active}>{escape(title)}{suffix}</a>'
    html = '<nav class="own local-links" aria-label="This site">' + ''.join(link(p) for p in menu['links']) + '</nav>'
    if menu.get('clinic'):
        html += '\n  ' + link(menu['clinic'], True)
    def replace_header(match):
        header = re.sub(r'\s*<a class="clinic".*?</a>', '', match[0], flags=re.S)
        pattern = r'<nav (?:class="own(?: local-links)?"|aria-label="Main")[^>]*>.*?</nav>'
        if re.search(pattern, header, re.S):
            return re.sub(pattern, lambda _: html, header, count=1, flags=re.S)
        return header.replace('</header>', '  ' + html + '\n</header>')
    source = re.sub(r'<header class="top(?: guide-head)?">.*?</header>', replace_header, source, count=1, flags=re.S)
    if 'assets/local-nav.css' not in source:
        source = source.replace('</head>', '<link rel="stylesheet" href="/assets/local-nav.css">\n</head>', 1)
    page.write_text(source, encoding='utf-8')
