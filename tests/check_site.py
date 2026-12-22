from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import os
os.chdir(Path(__file__).resolve().parents[1])
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={'width':1440,'height':1000})
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base)
    page.locator('#library .project-card').last.wait_for()
    assert page.locator('#library .project-card').count()==23
    links=page.locator('#library .card-actions a:first-child').evaluate_all('(x)=>x.map(a=>a.href)')
    assert len(set(links))==23,links
    page.locator('#search').fill('sheetgate')
    assert page.locator('#library .project-card').count()==1
    page.locator('#search').fill('')
    for url in links:
        if not url.startswith(base): continue
        assert page.goto(url).ok, url
        if '/lab/' in url:
            assert page.locator('#workbench .lab-panel').count()>0,url
            assert page.locator('#title').inner_text(),url
            page.locator('#reset').click()
            assert page.locator('#workbench .lab-panel').count()>0,url
        else:
            page.locator('.kpi-num').first.wait_for()
            vals=page.locator('.kpi-num').all_inner_texts()
            expected={'sheetgate':['32','25','7','1'],'ruleshift':['16','7','8','1'],'flowwitness':['30','29','27','4']}
            key=url.rstrip('/').split('/')[-1]
            assert vals==expected[key],(key,vals)
            if key=='flowwitness':
                page.locator('#healthy').click()
                page.wait_for_function("document.querySelectorAll('.kpi-num')[3]?.textContent.trim()==='0'")
            if key=='sheetgate':
                page.locator('#run').click()
                page.wait_for_function("document.querySelectorAll('.kpi-num')[1]?.textContent.trim()==='25'")
    page.goto(base)
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    assert not errors,errors
    browser.close()
server.shutdown()
print('23 catalog links, local browser demos, controls and responsive layout passed.')
