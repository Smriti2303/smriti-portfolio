from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import os, shutil
os.chdir(Path(__file__).resolve().parents[1])
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/demos/lab/'
slugs='assets pdf offline tender ollama vision metro shop health restaurant space trends yaml devops tests docker bakery dsa fastapi'.split()
with sync_playwright() as p:
    kwargs={}
    browser=p.chromium.launch(**kwargs)
    page=browser.new_page(viewport={'width':1280,'height':900},device_scale_factor=1)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    def click(id): page.locator('#'+id).click()
    def has(id,v): assert v in page.locator('#'+id).inner_text(),(slug,id,v)
    out=Path('demos/lab/screenshots');out.mkdir(exist_ok=True)
    for slug in slugs:
        page.goto(base+'?project='+slug)
        page.locator('#workbench .lab-panel').first.wait_for()
        page.screenshot(path=str(out/(slug+'.jpg')),type='jpeg',quality=76,full_page=True,animations='disabled')
        if slug in ('shop','restaurant'):
            page.locator('.product-photo').first.wait_for()
            assert page.locator('.product-photo').count()>=6
        if slug=='assets':
            click('apply');has('rows','Team B');has('activity','Allocate')
            page.locator('#action').select_option('Release');click('apply');has('status','updated')
        elif slug in ('pdf','offline','tender','ollama'):
            page.locator('#doc').fill('test phrase\nother');page.locator('#query').fill('test');click('searchDocs');has('evidence','Line 1')
        elif slug in ('shop','restaurant'):
            page.locator('[data-add]').first.click();click('checkout');has('receipt','Sample total')
        elif slug=='health':
            click('book');has('bookings','General consultation');click('book');has('status','available')
        elif slug=='metro':
            click('route');has('journey','Central');has('journey','Airport')
        elif slug in ('devops','fastapi'):
            page.locator('#method').select_option('POST');click('send');has('response','HTTP 201')
            page.locator('#method').select_option('GET');click('send');has('response','USB hub')
        elif slug=='yaml':
            page.locator('#gpa').fill('3.9');click('run');has('validation','Casey')
        elif slug=='space':
            page.locator('#planet').fill('Earth');has('planets','Earth');has('status','1 planets')
        elif slug=='trends':
            page.locator('[data-task]').first.click();has('progress','1/5')
        elif slug=='tests':
            click('execute');has('status','5/5')
        elif slug=='docker':
            click('build');click('start');has('lifecycle','Running');click('stop');has('lifecycle','Stopped')
        elif slug=='bakery':
            click('order');click('process');has('inventory','4')
        elif slug=='dsa':
            click('solve');has('solution','lEOtcede')
        elif slug=='vision':
            from PIL import Image
            import io
            b=io.BytesIO();Image.new('RGB',(4,4),'white').save(b,format='PNG')
            page.locator('#imageFile').set_input_files({'name':'white.png','mimeType':'image/png','buffer':b.getvalue()})
            page.wait_for_function("document.getElementById('status').textContent.includes('computed')")
            has('stats','Brightness')
        click('reset')
        for width in (320,390,768,1024,1280):
            page.set_viewport_size({'width':width,'height':900})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'),(slug,width)
        page.set_viewport_size({'width':1280,'height':900})
        print('PASS',slug,flush=True)
    for flagship in ('sheetgate','ruleshift','flowwitness'):
        page.goto(base.replace('lab/',flagship+'/'))
        page.locator('.kpi-num').first.wait_for()
        page.screenshot(path=str(out/(flagship+'.jpg')), type='jpeg',quality=76,full_page=True,animations='disabled')
    assert not errors,errors
    browser.close()
server.shutdown()
