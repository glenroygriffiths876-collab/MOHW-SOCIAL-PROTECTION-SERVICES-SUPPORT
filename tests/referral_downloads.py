"""Use CHROME_BIN to exercise real PDF/Word exports using synthetic information."""
import os
import subprocess
import tempfile
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from zipfile import ZipFile
from xml.etree import ElementTree
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def exercise(page, base, width, folder):
    page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
    requests = []
    page.on("request", lambda r: requests.append((r.method, r.url, r.post_data or "")))
    print('Opening referral workflow',width,flush=True)
    page.route(base+"referral-test", lambda route: route.fulfill(content_type="text/html",
        body='<meta charset="utf-8"><section id="view-referrals"><div class="referral-journey"></div></section>'
             '<link rel="stylesheet" href="assets/referral-generator-preview.css">'
             '<script defer src="assets/source-disclosures.js"></script>'
             '<script defer src="assets/referral-generator-preview.js"></script>'
             '<script defer src="assets/referral-documents-enhanced.js"></script>'))
    page.goto(base+"referral-test", wait_until="domcontentloaded")

    form = page.locator("#refgen-form")
    form.wait_for(state="visible",timeout=8000)
    # Exercise the same directory lookup and client-side form used on the live Hub.
    assert page.locator('#refgen-programme').is_disabled()
    form.locator('[name=parish]').select_option('St. James')
    page.locator('#refgen-programme option[value="PATH"]').wait_for(state='attached')
    options = page.locator('#refgen-programme option').all_text_contents()
    assert 'JCPD Economic Empowerment Grant' not in options
    assert 'JASL Travel and Basic Living Support' not in options
    page.locator('#refgen-programme').select_option('PATH')
    assert 'family head' in form.locator('[name=bring]').input_value().lower()
    assert 'mlss' in form.locator('[name=agency]').input_value().lower()
    refs=page.locator('#refgen-sources details.hub-sources')
    assert refs.count()==1 and refs.is_visible()
    assert not refs.get_attribute('open')
    assert refs.locator('a').count()>0
    assert form.locator('.refgen-contact-actions').get_by_text('Official source',exact=True).count()==0
    refs.locator('summary').click()
    assert refs.locator('a').first.is_visible()
    refs.locator('summary').click()
    for kind in ["referral","summary"]:
        form.locator('[name=parish]').select_option('St. James')
        page.locator('#refgen-programme').select_option('PATH')
        assert '4 Sam Sharpe Square' in form.locator('[name=location]').input_value()
        for name,value in {"client":"FictionalQAmarker","agency":"Example Intake",
                           "officer":"Example Worker","organisation":"Training Unit",
                           "officerPhone":"000-000-0000","discussed":"Practice discussion",
                           "nextstep":"Practice follow-up","bring":"Example checklist"}.items():
            form.locator(f'[name="{name}"]').fill(value)
        form.locator('[name=reason]').fill("Practice request")

        form.locator('[name=fiction]').check()
        form.locator('button[type=submit]').click()
        if kind=='summary':
            page.locator('#refgen-summary').click()
        page.evaluate("window.open = url => {window.testShare = url}")
        page.locator('#refgen-share').click()
        assert page.evaluate("new URL(window.testShare).searchParams.get('text')") == page.locator('#refgen-text').inner_text()
        assert '876-971-4193' in page.locator('#refgen-text').inner_text()
        assert all(label not in page.locator('#refgen-text').inner_text() for label in ['Official source','Office listing','Sources & references'])
        for fmt,button in [('pdf','pdf'),('docx','word')]:
            with page.expect_download(timeout=15000) as event:
                page.locator('#refgen-'+button).click()
            file = Path(folder)/f'{width}-{kind}.{fmt}'
            event.value.save_as(file)
            if fmt=='docx':
                with ZipFile(file) as zipfile:
                    content=' '.join(ElementTree.fromstring(zipfile.read('word/document.xml')).itertext())
                    assert 'https://socialsupport.beginningconcepts.org/' in zipfile.read('word/_rels/document.xml.rels').decode()
            else:
                content=subprocess.check_output(['pdftotext',str(file),'-'],text=True)
            assert all(t in content for t in ['FictionalQAmarker','Example Intake','Example checklist','Practice discussion','Example Worker'])
            assert 'OFFICIAL SOURCE' not in content.upper() and 'OFFICE LISTING' not in content.upper()
        form.locator('[name=client]').fill('Changed')
        assert page.locator('#refgen-preview').is_hidden()
        page.locator('#refgen-clear').click()
        assert form.locator('[name=client]').input_value()==''
    assert all('FictionalQAmarker' not in url+body and method!='POST' for method,url,body in requests)
    assert 'FictionalQAmarker' not in page.evaluate("JSON.stringify([localStorage, sessionStorage])")
    print(f'{width}px: four downloaded files parsed, edits invalidate preview, clear and privacy checks passed.')

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT))
    Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p, tempfile.TemporaryDirectory() as folder:
        browser=p.chromium.launch(executable_path=str(Path(os.environ['CHROME_BIN']).resolve()) if os.getenv('CHROME_BIN') else None,args=['--no-sandbox','--disable-dev-shm-usage'])
        for w,h in [(390,844),(768,1024),(1440,900)]:
            page=browser.new_page(viewport={'width':w,'height':h},reduced_motion='reduce',service_workers='block')
            exercise(page,f'http://127.0.0.1:{server.server_port}/',w,folder)
            page.close()
        browser.close()
    server.shutdown()
