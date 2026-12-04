"""Build the hosted calculator entries and a standalone HTML classroom edition."""
import base64
import hashlib
import re
from html import escape
from pathlib import Path

root = Path(__file__).resolve().parent
vendor = root.parent / 'emulator' / 'vendor'
document = (root / 'index.html').read_text(encoding='utf-8')
hardware_page, count = re.subn(r'<html(?=\s|>)', '<html data-mode="hardware"', document, count=1)
if count != 1:
    raise ValueError('Cannot mark the hardware entry.')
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
# Changing the entry URL and versioning its local scripts lets existing class
# devices go straight to the gate, even if an older site worker is installed.
def version_asset(match):
    return f'{match[1]}="{match[2]}?v={revision}"'


hosted = re.sub(r'(src|href)="([^"]+\.(?:css|js))"', version_asset, hardware_page)
for entry in ['launch.html', 'hardware.html']:
    (root / entry).write_text(hosted, encoding='utf-8')
print(f'Built calculator entries and offline.html ({len(payload):,} bytes, {revision}).')
