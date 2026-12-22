"""Repeatable public demo acceptance tests; all inputs are fictional.
Run from the portfolio: python tests/check_live_demos.py
Optional PORTFOLIO_BASE and POLICYDESK_BASE point to preview servers."""
import io, json, os, time, traceback
from pathlib import Path
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright
from PIL import Image

BASE=os.getenv('PORTFOLIO_BASE','https://smriti2303.github.io/smriti-portfolio/').rstrip('/')+'/'
POLICY=os.getenv('POLICYDESK_BASE','https://smriti2303.github.io/PolicyDesk/')
OUT=Path(os.getenv('AUDIT_OUT','audit-results'));OUT.mkdir(parents=True,exist_ok=True)
SLUGS='assets pdf offline tender ollama vision metro shop health restaurant space trends yaml devops tests docker bakery dsa fastapi'.split()
TESTS=[(s,BASE+'demos/lab/?project='+s) for s in SLUGS]+[(s,BASE+'demos/'+s+'/') for s in ('sheetgate','ruleshift','flowwitness')]+[('policydesk',POLICY)]
PROFILES=[('desktop',{'viewport':{'width':1440,'height':900},'device_scale_factor':1}),('mobile',{'viewport':{'width':390,'height':844},'device_scale_factor':2,'is_mobile':True,'has_touch':True})]
results=[]
def check(page,slug):
 def L(id): return page.locator('#'+id)
 def click(id): L(id).click()
 def has(id,value): assert value in L(id).inner_text(),(slug,id,value,L(id).inner_text()[:500])
 def export(locator):
  with page.expect_download(timeout=10000) as dl: locator.click()
  assert dl.value.path().stat().st_size>0, 'Empty export'
 def layout():
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), 'Horizontal page overflow'
 if slug=='policydesk':
  L('account').locator('option').first.wait_for(state='attached')
  page.locator('[data-question]').first.click()
  page.locator('.source-button').first.click()
  assert L('source-dialog').is_visible()
  assert L('source-content').inner_text().strip()
  page.get_by_role('button',name='Close source').click()
  L('account').select_option(index=1);has('library-count','documents')
  L('question').fill('zzzzzzzz unknown topic');page.locator('#question-form button[type="submit"]').click()
  has('messages','couldn’t find an answer');layout();return
 if slug in ('sheetgate','ruleshift','flowwitness'):
  page.locator('.kpi-num').first.wait_for()
  initial=page.locator('.kpi-num').all_inner_texts()
  expected={'sheetgate':['32','25','7','1'],'ruleshift':['16','7','8','1'],'flowwitness':['30','29','27','4']}
  assert initial==expected[slug],(slug,initial)
  export(page.locator('#exports [data-format="csv"]'))
  if slug=='sheetgate':
   for tab in ('rules','rows','history'):
    page.locator('[data-page="'+tab+'"]').click();layout()
   page.locator('[data-page="overview"]').click();click('run')
   page.wait_for_function("document.querySelectorAll('.kpi-num')[1]?.textContent.trim()==='25'")
  elif slug=='ruleshift':
   for tab in ('documents','dependencies','history'):
    page.locator('[data-page="'+tab+'"]').click();layout()
   page.locator('[data-page="overview"]').click()
   L('newThreshold').fill('25000');click('simulate')
   page.wait_for_function("document.querySelectorAll('.kpi-num')[1]?.textContent.trim()==='0'")
  else:
   page.locator('[data-page="inputs"]').click();layout()
   L('manifestText').fill('{}');L('manifestText').fill(json.dumps({'name':'Synthetic test','steps':[]}))
   page.locator('[data-page="overview"]').click();click('healthy')
   page.wait_for_function("document.querySelectorAll('.kpi-num')[3]?.textContent.trim()==='0'")
  layout();return
 page.locator('#workbench .lab-panel').first.wait_for()
 assert L('source').get_attribute('href').startswith('https://github.com/Smriti2303/')
 if slug=='assets':
  click('apply');has('rows','Team B');has('activity','Allocate');L('action').select_option('Release');click('apply');has('status','updated');export(L('export'));export(L('exportLog'))
  if L('assetImport').count():
   payload={'name':'assets.csv','mimeType':'text/csv','buffer':b'ID,Type,Team,Status\nIT-201,Laptop,Team C,Allocated\n'}
   L('assetImport').set_input_files(payload)
   page.wait_for_function("document.getElementById('importFeedback').textContent.includes('1 valid assets imported')")
   has('rows','IT-201');L('assetImport').set_input_files(payload)
   page.wait_for_function("document.getElementById('importFeedback').textContent.includes('Import rejected')")
   assert page.locator('[data-asset="IT-201"]').count()==1;export(L('template'))
 elif slug in ('pdf','offline','tender','ollama'):
  L('doc').fill('test phrase\nother');L('query').fill('test');click('searchDocs');has('evidence','Line 1');export(L('export'))
  L('query').fill('nonexistentxyz');click('searchDocs');has('evidence','No matching evidence')
 elif slug in ('shop','restaurant'):
  assert page.locator('.product-photo').count()>=6
  page.locator('[data-add]').first.click();page.locator('[data-inc]').first.click();page.locator('[data-dec]').first.click()
  if L('discount').count():
   L('discount').fill('101');assert L('checkout').is_disabled()
   L('discount').fill('10');assert L('checkout').is_enabled()
  click('checkout');has('receipt','Sample total');export(L('export'))
  if L('receiptHistory').count():
   has('receiptHistory','001');export(L('exportOrders'))
 elif slug=='health':
  click('book');has('bookings','General consultation');click('book');has('status','available');export(L('export'));page.locator('[data-cancel]').first.click();assert page.locator('[data-cancel]').count()==0
 elif slug=='metro':
  click('route');has('journey','Central');has('journey','Airport');export(L('export'))
 elif slug in ('devops','fastapi'):
  L('method').select_option('POST');click('send');has('response','HTTP 201');L('method').select_option('GET');click('send');has('response','USB hub');export(L('export'))
 elif slug=='yaml':
  L('gpa').fill('3.9');click('run');has('validation','Casey');export(L('export'))
 elif slug=='space':
  L('planet').fill('Earth');has('planets','Earth');has('status','1 planets');export(L('export'))
 elif slug=='trends':
  page.locator('[data-task]').first.click();has('progress','1/5');export(L('export'))
 elif slug=='tests':
  click('execute');has('status','5/5');L('expected').fill('999');click('add');has('status','5/6');export(L('export'))
 elif slug=='docker':
  click('build');click('start');has('lifecycle','Running');click('stop');has('lifecycle','Stopped');export(L('export'))
  L('port').fill('70000');has('config','Invalid port')
  if L('build').is_disabled():assert L('start').is_disabled() and L('export').is_disabled()
  L('port').fill('8080');click('build');has('lifecycle','Built')
 elif slug=='bakery':
  click('order');click('process');has('inventory','4');L('qty').fill('100');click('order');click('process');has('orders','Rejected');export(L('export'))
 elif slug=='dsa':
  click('solve');has('solution','lEOtcede')
 elif slug=='vision':
  b=io.BytesIO();Image.new('RGB',(4,4),'white').save(b,format='PNG')
  L('imageFile').set_input_files({'name':'white.png','mimeType':'image/png','buffer':b.getvalue()})
  page.wait_for_function("document.getElementById('status').textContent.includes('computed')")
  has('stats','Brightness');has('stats','255.0');export(L('export'))
 layout()
 click('theme');assert page.locator('html').get_attribute('data-theme')=='dark';layout()
 click('reset');assert page.locator('#workbench .lab-panel').count()>0
 layout()

with sync_playwright() as p:
 browser=p.chromium.launch()
 for profile,options in PROFILES:
  for slug,url in TESTS:
   context=browser.new_context(**options,accept_downloads=True,reduced_motion='reduce')
   page=context.new_page();page.set_default_timeout(7000)
   errors=[];bad_resources=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('response',lambda r:bad_resources.append(f'{r.status} {r.url}') if r.status>=400 and r.request.resource_type in ('document','script','stylesheet','image') and 'favicon' not in r.url else None)
   row={'project':slug,'viewport':profile,'url':url,'result':'PASS'};started=time.monotonic()
   try:
    response=page.goto(url,wait_until='domcontentloaded',timeout=30000)
    assert response and response.ok,'HTTP '+str(response.status if response else 'no response')
    check(page,slug)
    page.evaluate("async()=>{await Promise.allSettled([...document.images].map(i=>i.decode()))}")
    missing=page.evaluate("()=>[...document.images].filter(i=>i.getBoundingClientRect().width>0 && !i.naturalWidth).map(i=>i.src)")
    assert not missing,('Broken visible images',missing)
    assert not errors,('JavaScript errors',errors)
    assert not bad_resources,('Failed resources',bad_resources)
    page.screenshot(path=str(OUT/f'{slug}-{profile}.jpg'),type='jpeg',quality=72,full_page=True,animations='disabled',timeout=20000)
   except Exception as e:
    row['result']='FAIL';row['error']=str(e)[:900]
    try:page.screenshot(path=str(OUT/f'{slug}-{profile}-failure.jpg'),type='jpeg',quality=72,full_page=True,animations='disabled',timeout=8000)
    except Exception:pass
   row['seconds']=round(time.monotonic()-started,2);results.append(row);print(f"{row['result']} {slug} {profile} {row.get('error','')}",flush=True)
   context.close()
 browser.close()
report={'run_at_utc':datetime.now(timezone.utc).isoformat(),'total':len(results),'passed':sum(r['result']=='PASS' for r in results),'results':results}
(OUT/'report.json').write_text(json.dumps(report,indent=2))
print(json.dumps({'total':report['total'],'passed':report['passed']}),flush=True)
assert report['passed']==report['total'],'One or more demo acceptance tests failed; see report.json'
