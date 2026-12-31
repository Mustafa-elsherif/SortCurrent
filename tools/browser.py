"""Exercise real WASM inference, privacy boundaries, corrections, SSE and narrow displays."""
import os
from pathlib import Path
from subprocess import Popen, PIPE
import tempfile
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
CHROME = os.environ.get("CHROME_BIN")


def exercise(url, local):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=CHROME, args=["--disable-dev-shm-usage"])
        context = browser.new_context(viewport={'width':1360,'height':960},accept_downloads=True)
        page = context.new_page()
        page.set_default_timeout(15000)
        requests, errors = [], []
        page.on("request",lambda r: requests.append((r.method,r.url)))
        page.on("pageerror", lambda e:errors.append(str(e)))
        page.goto(url,wait_until="networkidle")
        expect(page.locator("#gallery button")).to_have_count(6)
        page.locator("#next").click()
        expect(page.locator("#location")).to_have_text("San Jose, California")
        page.locator("#gallery button").first.click()
        expect(page.locator("#result")).to_contain_text("Metal", timeout=45000)
        expect(page.locator(".score")).to_have_count(5)
        expect(page.locator("#answer a")).to_contain_text("NYC-3")
        page.select_option("#city",'SEA')
        expect(page.locator("#answer a")).to_contain_text("SEA-3")
        page.fill("#item","paper cup")
        expect(page.locator("#answer a")).to_have_count(0)
        page.fill("#item","glass jar")
        expect(page.locator("#answer")).to_contain_text("disagree")
        page.fill("#item","<svg onload=alert(1)>")
        expect(page.locator("#answer svg")).to_have_count(0)
        page.click("#saveCase")
        expect(page.locator("#counter")).to_have_text('1')
        page.set_input_files('#upload', {'name':'secret.jpg','mimeType':'image/jpeg','buffer':b'not an image'})
        expect(page.locator("#result")).to_have_text("Unable to inspect")
        page.set_input_files('#upload', str(ROOT/'web/samples/3285.jpg'))
        expect(page.locator("#result")).to_contain_text("Metal")
        page.click('#clear')
        expect(page.locator('#preview')).to_be_hidden()
        if local:
            # Serve a real licensed image through a test-only browser media stream.
            page.evaluate("""async () => {
              const c = document.createElement('canvas')
              c.width = c.height = 524
              const photo = new Image()
              photo.src='samples/3285.jpg'
              await photo.decode()
              const paint=()=>c.getContext('2d').drawImage(photo,0,0,524,524)
              paint()
              navigator.mediaDevices.getUserMedia=async opts=>{
                if(opts.audio!==false) throw Error('Audio forbidden')
                window.testVideo=c.captureStream(8)
                window.frameTimer=setInterval(paint,125)
                return window.testVideo
              }
            }""")
            page.click('#camera')
            page.click('#live')
            expect(page.locator('#result')).to_contain_text('Live · metal',timeout=20000)
            page.click('#snap')
            expect(page.locator('#result')).to_contain_text('Metal')
            assert page.evaluate("window.testVideo.getTracks().every(t=>t.readyState==='ended')")
            page.evaluate('clearInterval(window.frameTimer)')
            page.click('#clear')
        assert all(method=='GET' and urlsplit(u).netloc==urlsplit(url).netloc
                   and 'secret' not in u for method,u in requests), requests
        print('WASM, local file and citation checks passed',flush=True)
        page.click('nav [href="#queue"]')
        if local:
            page.click('#station summary')
            page.click('#connect')
            expect(page.locator("#lineStatus")).to_contain_text("Listening")
        else:
            expect(page.locator("#station")).to_be_hidden()
        page.click('#play')
        expect(page.locator('#playing')).to_contain_text('15 of 15',timeout=60000)
        expect(page.locator('.case')).to_have_count(16)
        if local:
            expect(page.locator("#lineStatus")).to_contain_text("Local event 15")
            page.click('#connect')
        page.select_option('#budget','5')
        page.select_option('#filter','chosen')
        expect(page.locator('.case')).to_have_count(5)
        page.locator('.case select').first.select_option('other')
        page.select_option('#filter','closed')
        expect(page.locator('.case')).to_have_count(1)
        with page.expect_download() as download:
            page.click('#download')
        csv=Path(download.value.path()).read_text()
        assert len(csv.splitlines())==17 and 'other' in csv and 'secret' not in csv
        page.once('dialog',lambda d:d.accept())
        page.click('#resetAll')
        expect(page.locator("#counter")).to_have_text('0')
        page.click('nav [href="#study"]')
        page.select_option('#fraction','2')
        expect(page.locator('#comparison')).to_contain_text('confidence')
        page.select_option('#domain','studio')
        expect(page.locator('#accuracyTitle')).to_contain_text('346')
        for width in (320,390,768,1024,1440):
            page.set_viewport_size(dict(width=width,height=860))
            for section in ('home','inspect','queue','study'):
                page.click('nav [href="#'+section+'"]')
                if section=='inspect' and width==320:
                    page.locator('#choices button').first.click()
                    expect(page.locator(".score")).to_have_count(5)
                assert page.evaluate("document.body.scrollWidth<=window.innerWidth"), (section,width)
        assert not errors,errors
        print('Replay, review, CSV, study and 20 responsive layout checks passed',flush=True)
        context.close()
        browser.close()


if __name__=="__main__":
    if site:=os.environ.get("SITE_URL"):
        exercise(site,False)
    else:
        with tempfile.TemporaryDirectory() as temp:
            proc=Popen(["node",str(ROOT/"stream/server.mjs")],cwd=temp,env={**os.environ,"PORT":"0"},
                       stdout=PIPE,text=True)
            try:
                endpoint=proc.stdout.readline().strip().split()[-1]
                exercise(endpoint+'/',True)
            finally:
                proc.terminate()
                proc.wait(timeout=5)
