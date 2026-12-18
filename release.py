"""Run before uploading each new Detroit release: python release.py"""
from pathlib import Path
from hashlib import sha256
import re

root = Path(__file__).resolve().parent
index = root / 'index.html'
css_file = root / 'style.css'

def digest(path):
    return sha256(path.read_bytes()).hexdigest()[:16]

def versioned(path):
    return f'{path}?v={digest(root / path)}'

# Version local CSS image URLs first, then include the resulting CSS hash in HTML.
css = css_file.read_text(encoding='utf-8')
css = re.sub(r'(url\([\'\"]?)(assets/[^\s?\'\")]+)(?:\?v=[\w.-]+)?',
             lambda m: m[1] + versioned(m[2]), css)
css_file.write_text(css, encoding='utf-8', newline='\n')

html = index.read_text(encoding='utf-8')
html = re.sub(r'((?:src|href)=[\'\"])((?:assets/[^\s?\'\"]+)|(?:style\.css|script\.js|motion\.js))(?:\?v=[\w.-]+)?([\'\"])',
              lambda m: m[1] + versioned(m[2]) + m[3], html)
# The build identifier is independent of its own previous value, so reruns are stable.
release_pattern = r'(<meta name="detroit-release" content=")[^"]*(">)'
normalized, n = re.subn(release_pattern, r'\g<1>BUILD\2', html)
if n != 1:
    raise SystemExit('Missing or duplicated detroit-release meta tag.')
combined = normalized.encode('utf-8') + (root / 'sw.js').read_bytes()
build = sha256(combined).hexdigest()[:20]
html = re.sub(release_pattern, lambda m: m[1] + build + m[2], html)
index.write_text(html, encoding='utf-8', newline='\n')
print('Detroit release:', build)
