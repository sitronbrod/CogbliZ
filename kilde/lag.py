# Tegner arbeidene i arbeider.html og lagrer dem i ../bilder. Kjøres med Python som har playwright og Pillow.
import glob, io, os, pathlib, http.server, threading, functools
from PIL import Image
from playwright.sync_api import sync_playwright
K = pathlib.Path(__file__).resolve().parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=K))
threading.Thread(target=srv.serve_forever, daemon=True).start()
exe = glob.glob(os.path.expanduser('~/Library/Caches/ms-playwright/chromium_h*/**/chrome-headless-shell'), recursive=True)[-1]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=exe)
    g = b.new_page(viewport=dict(width=1440, height=900), device_scale_factor=2)
    g.on('pageerror', lambda e: print('FEIL', e))
    g.goto(f'http://127.0.0.1:{srv.server_port}/arbeider.html'); g.wait_for_selector('body[data-klar]')
    for n in ('ferge', 'jazz', 'bok', 'smule', 'regn', 'maake'):
        i = Image.open(io.BytesIO(g.locator('#' + n).screenshot())).convert('RGB')
        for w, navn in ((i.width * 5 // 6, n), (i.width * 5 // 12, n + '-liten')):
            j = i.resize((w, i.height * w // i.width), Image.LANCZOS); j.save(K.parent / 'bilder' / f'{navn}.webp', quality=80, method=5)
            print(navn, j.size, (K.parent / 'bilder' / f'{navn}.webp').stat().st_size // 1024, 'kB')
    b.close()
