from playwright.sync_api import sync_playwright
import sys,xml.etree.ElementTree as ET
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1250,'height':850})
 errors=[]
 p.on('pageerror',lambda e:(errors.append(e),print(e)))
 p.set_default_timeout(16000)
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/stack.html#branding')
 p.wait_for_selector('#marks button')
 assert p.locator('#marks button').count()==3 and p.locator('#marks button.on').inner_text()=='03'
 p.fill('#dedication','Для Ивана • 2026')
 assert p.is_disabled('#exportB')
 p.fill('#dedication','Для Ивана · 2026')
 p.click('#serialB')
 p.click('#marks button:nth-child(3)')
 for i in [0,1]:
  if i:
   p.click('#endBtn')
   p.fill('#dedication','Тест № 12')
   p.select_option('#boxNumber','0')
  with p.expect_download() as d:p.click('#exportB')
  root=ET.parse(d.value.path()).getroot()
  print(root.attrib,len(root),flush=True)
  assert root.attrib['width']==['430mm','324mm'][i] and len(root)>6 and len(root.findall('{*}image'))==0
 p.reload()
 p.wait_for_selector('#marks button')
 assert p.input_value('#dedication')=='Тест № 12'
 p.set_viewport_size({'width':390,'height':844})
 p.click('#longBtn')
 assert p.input_value('#dedication')=='Для Ивана · 2026'
 p.click('#clearB')
 assert p.is_disabled('#exportB') and not errors
 print('passed')
