"""Build the hardware entry and single-file calculator, then stamp its service worker."""
import base64
import hashlib
import re
from html import escape
from pathlib import Path

root = Path(__file__).resolve().parent
vendor = root.parent / 'emulator' / 'vendor'
document = (root / 'index.html').read_text(encoding='utf-8')
hardware_page = document.replace('<html lang="zh-CN">', '<html lang="zh-CN" data-mode="hardware">', 1)
if hardware_page == document:
    raise ValueError('Cannot mark the hardware entry.')
(root / 'hardware.html').write_text(hardware_page, encoding='utf-8')
scripts = []


def collect_script(match):
    name = match[1]
    if name != 'offline-register.js':
        source = (root / name).read_text(encoding='utf-8')
        # Avoid closing an inline script when a JavaScript string contains HTML.
        source = re.sub(r'</script', lambda _: r'<\/script', source, flags=re.I)
        scripts.append(f'<script>\n{source}\n</script>')
    return ''


def inline_stylesheet(match):
    css = (root / match[1]).read_text(encoding='utf-8')
    return f'<style>\n{css}\n</style>'


def embedded_file(element_id, name):
    encoded = base64.b64encode((vendor / name).read_bytes()).decode('ascii')
    return f'<script type="application/octet-stream" id="{element_id}">{encoded}</script>'


document = re.sub(r'^[ \t]*<script src="([^"]+)" defer></script>\n?', collect_script, document, flags=re.M)
document = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_stylesheet, document)
if not scripts or re.search(r'<(?:script|link)\s[^>]*(?:src|href)=', document):
    raise ValueError('The single-file build must include all runtime scripts and styles.')

notices = '\n'.join(p.read_text(encoding='utf-8') for p in sorted(vendor.glob('LICENSE-*.txt')))
assets = [embedded_file('firmware-glue', 'emu_core.js'),
          embedded_file('firmware-wasm', 'emu_core_bg.wasm'),
          f'<template id="emulator-licenses"><pre>{escape(notices)}</pre></template>']
# Inline scripts execute after the calculator DOM exists, preserving defer order.
document = document.replace('</body>', '\n'.join(assets + scripts) + '\n</body>')
payload = document.encode('utf-8')
(root / 'offline.html').write_bytes(payload)
revision = hashlib.sha256(payload).hexdigest()[:16]
worker = root / 'sw.js'
code = worker.read_text(encoding='utf-8')
code, count = re.subn(r"^const revision = '[^']+';", f"const revision = '{revision}';", code, count=1)
if count != 1:
    raise ValueError('Missing service worker revision.')
worker.write_text(code, encoding='utf-8')
print(f'Built offline.html ({len(payload):,} bytes, {revision}).')
