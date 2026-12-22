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
    assert page.locator('#featured .project-card').count()==8
    assert page.locator('#disciplines .discipline').count()==7
    page.locator('[data-jump="Computer vision"]').click()
    assert page.locator('#library .project-card').count()==1
    assert 'Computer Vision' in page.locator('#library').inner_text()
    page.locator('#clear-filters').click()
    assert page.locator('#library .project-card').count()==23
    page.locator('#search').fill('nonexistentprojectname')
    assert 'No matching projects' in page.locator('#library').inner_text()
    page.locator('#clear-filters').click()
    page.locator('#search').fill('sheetgate')
    assert page.locator('#library .project-card').count()==1
    page.locator('#search').fill('')
    for url in links:
        if not url.startswith(base): continue
        assert page.goto(url).ok, url
        if '/lab/' in url:
            assert page.locator('#workbench .lab-panel').count()>0,url
            assert page.locator('#title').inner_text(),url
            key=url.split('project=')[-1]
            def click(id):
                page.locator('#'+id).click()
            def contains(id,value):
                assert value in page.locator('#'+id).inner_text(),(key,id,value)
            if key=='assets':
                click('allocate'); contains('status','allocation completed')
                click('release'); contains('status','released')
                click('log'); contains('issues','Open')
            elif key in ('pdf','offline','tender','ollama'):
                click('searchDocs'); contains('status','1 passage(s)')
            elif key in ('shop','restaurant'):
                page.locator('[data-add]').first.click()
                click('checkout'); contains('result','1 item(s)')
            elif key=='health':
                click('book'); contains('result','reserved in this tab')
            elif key=='metro':
                click('route'); contains('result','Park'); contains('result','4 stops')
            elif key in ('devops','fastapi'):
                page.locator('#route').select_option('/items/{item_id}')
                click('send'); contains('result','42')
            elif key=='yaml':
                page.locator('#gpa').fill('3.9')
                click('run'); contains('status','1 matching')
            elif key=='space':
                page.locator('#planet').fill('Earth')
                contains('status','1 records'); contains('planets','Earth')
            elif key=='trends':
                click('theme'); assert page.locator('#trends.light-trends').count()==1
            elif key=='tests':
                click('execute'); contains('status','5/5')
            elif key=='docker':
                click('next'); contains('status','Image built')
            elif key=='bakery':
                click('order'); click('process'); contains('inventory','Available stock: 4')
            elif key=='dsa':
                click('solve'); contains('result','lEOtcede')
            elif key=='vision':
                page.locator('#view').select_option('Original sample image')
                click('display'); contains('status','Original sample image')
                assert 'my_test_image.jpg' in page.locator('#visionImage').get_attribute('src')
            page.locator('#reset').click()
            assert page.locator('#workbench .lab-panel').count()>0,url
        else:
            page.locator('.kpi-num').first.wait_for()
            vals=page.locator('.kpi-num').all_inner_texts()
            expected={'sheetgate':['32','25','7','1'],'ruleshift':['16','7','8','1'],'flowwitness':['30','29','27','4']}
            key=url.rstrip('/').split('/')[-1]
            assert vals==expected[key],(key,vals)
            with page.expect_download() as download:
                page.locator('#exports [data-format="csv"]').click()
            assert download.value.suggested_filename.endswith('.csv')
            if key=='flowwitness':
                page.locator('#healthy').click()
                page.wait_for_function("document.querySelectorAll('.kpi-num')[3]?.textContent.trim()==='0'")
            if key=='sheetgate':
                page.locator('#run').click()
                page.wait_for_function("document.querySelectorAll('.kpi-num')[1]?.textContent.trim()==='25'")
    for width in (320,390,768,1024,1440):
        page.set_viewport_size({'width':width,'height':844})
        for url in [base,*[x for x in links if x.startswith(base)]]:
            assert page.goto(url).ok,url
            page.locator('h1').first.wait_for()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'),(width,url,page.evaluate('document.documentElement.scrollWidth'))
    page.set_viewport_size({'width':390,'height':844})
    page.goto(base+'demos/sheetgate/')
    page.locator('[data-page="rules"]').click()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    page.locator('[data-page="rows"]').click()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    page.goto(base+'demos/ruleshift/')
    page.locator('[data-page="documents"]').click()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    page.locator('[data-page="dependencies"]').click()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    page.goto(base+'demos/flowwitness/')
    page.locator('[data-page="inputs"]').click()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    manifest=page.locator('#manifestText').input_value().replace('Fictional','Edited')
    page.locator('#manifestText').fill(manifest)
    page.locator('#sourceFile').set_input_files({'name':'source.csv','mimeType':'text/csv','buffer':b'Record ID,Amount\nI001,2\n'})
    page.wait_for_function("document.getElementById('sourceInfo').textContent.includes('source.csv')")
    assert page.locator('#manifestText').input_value()==manifest
    page.goto(base+'demos/lab/?project=invalid')
    assert 'Project not found' in page.locator('#title').inner_text()
    assert not errors,errors
    browser.close()
server.shutdown()
print('23 catalog links, local browser demos, controls and responsive layout passed.')
