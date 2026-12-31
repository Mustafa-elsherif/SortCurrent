"""Capture the running site with Chromium, using the same disposable service as browser tests."""
import os
from pathlib import Path
from subprocess import Popen,PIPE
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]
out=root/'docs/screens'
out.mkdir(exist_ok=True,parents=True)
with TemporaryDirectory() as temp, sync_playwright() as pw:
    server=Popen(['node',str(root/'stream/server.mjs')],cwd=temp,env={**os.environ,'PORT':'0'},
                 stdout=PIPE,text=True)
    try:
        base=server.stdout.readline().split()[-1]
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN'))
        page=browser.new_page(viewport={'width':1440,'height':960})
        page.goto(base,wait_until='networkidle')
        def save(name):
            page.evaluate("document.fonts.ready")
            page.evaluate("Promise.all([...document.images].filter(i => i.offsetWidth).map(i=>i.decode()))")
            page.screenshot(path=out/(name+'.jpg'),quality=90,full_page=True)
        save('overview')
        page.locator('#gallery button').first.click()
        expect(page.locator('#answer a')).to_contain_text('NYC-3',timeout=30000)
        save('inspection')
        page.set_viewport_size({'width':390,'height':844})
        save('mobile')
        page.click('nav [href="#home"]')
        save('phone-home')
        page.set_viewport_size({'width':1440,'height':960})
        page.click('nav [href="#study"]')
        save('study')
        page.click('nav [href="#queue"]')
        page.click('#play')
        expect(page.locator('#playing')).to_contain_text('15 of 15',timeout=60000)
        page.select_option('#filter','chosen')
        save('review')
        browser.close()
    finally:
        server.terminate()
        server.wait(timeout=5)
