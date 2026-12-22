"""Capture real browser interaction sequences as lightweight GIF previews."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
from PIL import Image
from io import BytesIO
import os
os.chdir(Path(__file__).resolve().parents[1])
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
out=Path('demos/lab/screenshots')
out.mkdir(exist_ok=True)
def gif(name, frames):
    images=[Image.open(BytesIO(b)).convert('RGB') for b in frames]
    width=900
    images=[im.resize((width,round(im.height*width/im.width)),Image.Resampling.LANCZOS) for im in images]
    height=max(im.height for im in images)
    normalized=[]
    for im in images:
        canvas=Image.new('RGB',(width,height),'#f5f4ef')
        canvas.paste(im,(0,0))
        normalized.append(canvas.quantize(colors=128))
    normalized[0].save(out/(name+'.gif'),save_all=True,append_images=normalized[1:],duration=[1300,1700,2500],loop=0,optimize=True)
    assert (out/(name+'.gif')).stat().st_size>1000
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={'width':1280,'height':900},device_scale_factor=1,reduced_motion='reduce')
    def snap(selector):
        return page.locator(selector).screenshot(animations='disabled')
    page.goto(base+'demos/lab/?project=restaurant')
    page.locator('#workbench .product-photo').first.wait_for()
    frames=[snap('#workbench')]
    page.locator('[data-add="0"]').click()
    page.locator('[data-add="2"]').click()
    frames.append(snap('#workbench'))
    page.locator('#checkout').click()
    assert 'Sample total' in page.locator('#receipt').inner_text()
    frames.append(snap('#workbench'))
    gif('restaurant-motion',frames)
    page.goto(base+'demos/lab/?project=assets')
    page.locator('#workbench .asset-row').first.wait_for()
    frames=[snap('#workbench')]
    page.locator('#apply').click()
    assert 'Team B' in page.locator('#rows').inner_text()
    frames.append(snap('#workbench'))
    page.locator('#action').select_option('Release')
    page.locator('#apply').click()
    frames.append(snap('#workbench'))
    gif('assets-motion',frames)
    page.goto(base)
    page.locator('#compareGrid .compare-card').first.wait_for()
    frames=[snap('#compareGrid')]
    page.locator('[data-compare="HealthcareHub"]').check()
    assert page.locator('#compareGrid .compare-card').count()==4
    frames.append(snap('#compareGrid'))
    page.locator('[data-compare="PolicyDesk"]').uncheck()
    frames.append(snap('#compareGrid'))
    gif('compare-motion',frames)
    browser.close()
server.shutdown()
print('Captured real restaurant, asset and comparison interactions as GIFs.')
