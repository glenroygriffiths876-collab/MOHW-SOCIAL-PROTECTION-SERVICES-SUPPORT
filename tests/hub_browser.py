"""Exercise rendered Hub workflows; requires Playwright, Chromium and axe-core 4.10.3."""
import argparse
import base64
import asyncio
import hashlib
import json
import os
import traceback
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlparse

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
SIZES = [(390, 844), (768, 1024), (1440, 900)]
TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


async def exercise(browser, base, size, axe):
    context = await browser.new_context(viewport=dict(zip(("width", "height"), size)),
                                        reduced_motion="reduce", ignore_https_errors=True)
    page = await context.new_page()
    page.set_default_timeout(5000)
    errors, network, checks, scans = [], set(), [], []
    page.on("pageerror", lambda e: errors.append(str(e)[:500]))
    def network_issue(request, result):
        path = urlparse(request.url)
        if path.scheme in ("http", "https"):
            network.add((path.netloc + path.path, str(result)))
    page.on("requestfailed", lambda r: network_issue(r, r.failure))
    page.on("response", lambda r: network_issue(r.request, r.status) if r.status >= 400 else None)
    def loc(css):
        return page.locator(css).first
    async def click(css):
        await loc(css).click()
    async def visible(css):
        await loc(css).wait_for(state="visible")
    async def scan(label):
        await page.wait_for_timeout(700)  # Let navigation transitions settle before measuring colours.
        if not await page.evaluate("typeof axe !== 'undefined'"):
            await page.add_script_tag(path=axe)
        result = await page.evaluate("""async tags => {
            const r = await axe.run(document, {runOnly: {type:'tag', values:tags},
                resultTypes:['violations','incomplete']});
            return {violations:r.violations.map(v=>({rule:v.id,impact:v.impact,
                targets:v.nodes.map(n=>[n.target.join(' '),n.failureSummary])})),
                needs_manual_review:r.incomplete.map(v=>v.id),
                overflow:Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)-innerWidth};
            }""", TAGS)
        scans.append(dict(view=label, **result))
        try:
            result["screenshot_jpeg_base64"] = base64.b64encode(await page.screenshot(type="jpeg", quality=72, animations="disabled", timeout=8000)).decode("ascii")
            scans[-1]["screenshot_jpeg_base64"] = result["screenshot_jpeg_base64"]
        except Exception as e:
            scans[-1]["screenshot_error"] = str(e)[:200]
    async def trial(name, fun):
        try:
            detail = await fun()
            checks.append(dict(check=name, passed=True, detail=detail))
        except Exception as e:
            checks.append(dict(check=name, passed=False, error=traceback.format_exc()[-2400:]))
    async def home():
        resp = await page.goto(base, wait_until="commit", timeout=100000)
        assert resp.status == 200, resp.status
        await loc("#ad-home").wait_for(timeout=100000)
        return dict(http=resp.status, version=browser.version,
                    video_paused=await loc("#ae-home video").evaluate("v=>v.paused"),
                    video_autoplay=await loc("#ae-home video").evaluate("v=>v.autoplay"))
    async def adaptive():
        await visible("#ae-home .ae-role-card")
        assert await page.locator("#ae-home .ae-role-card").count() == 2
        assert await page.locator("#ae-home .ae-video-hero video").count() == 1
        assert await loc("#ae-home").evaluate("el=>el.firstElementChild.classList.contains('ae-video-hero')")
        assert await loc("#ae-home video").evaluate("v=>v.muted && !v.loop && v.playsInline")
        # This browser uses reduced motion, so the video should remain paused.
        assert await loc("#ae-home video").evaluate("v=>v.paused")
        assert await loc(".ae-hero-skip").is_visible()
        hero_colours = await loc("#ae-home .ae-video-hero").evaluate("""el=>({
            background:getComputedStyle(el).backgroundColor,
            label:getComputedStyle(el.querySelector('.ae-hero-label strong')).color,
            skip:getComputedStyle(el.querySelector('.ae-hero-skip')).color
        })""")
        assert hero_colours["background"] == "rgb(16, 38, 80)", hero_colours
        assert hero_colours["label"] == "rgb(255, 255, 255)" and hero_colours["skip"] == "rgb(255, 255, 255)", hero_colours
        assert await loc("#ae-home .ae-listen").evaluate("el=>getComputedStyle(el).justifyContent==='center'")

        await scan("adaptive-welcome")
        # Check the exact large-text regression on the role cards, then restore the preference.
        await click("#ad-header .ad-access")
        await visible("#p2-access-dialog[open]")
        await click('[data-ax-pref="size"][data-ax-value="xlarge"]')
        assert await loc(".ax-done").is_visible()
        await click(".ax-done")
        metrics = await loc("#ae-home .ae-role-card .ae-role-copy").evaluate("""el => {
            const title = el.querySelector('strong'), desc = el.querySelector('.ae-role-description');
            return {width:el.clientWidth, titleWidth:title.getBoundingClientRect().width,
              font:parseFloat(getComputedStyle(title).fontSize),
              descFont:parseFloat(getComputedStyle(desc).fontSize),
              layout:getComputedStyle(el).flexDirection,
              overflow:document.documentElement.scrollWidth-innerWidth};
        }""")
        assert metrics["layout"] == "column" and metrics["titleWidth"] >= 140, metrics
        assert metrics["font"] >= 26 and metrics["descFont"] >= 20, metrics
        assert metrics["overflow"] <= 2, metrics
        await scan("adaptive-welcome-extra-large")
        await click("#ad-header .ad-access")
        await click('[data-ax-pref="size"][data-ax-value="normal"]')
        await click(".ax-done")
        await click("#ae-home .ae-role-card:first-child")
        assert await loc("#ae-home h1").inner_text() == "What do you need help with?"
        assert await page.locator("#ae-home .ae-need:visible").count() == 7
        assert await page.get_by_role("button",name="I need legal help",exact=False).is_visible()
        assert await page.evaluate("sessionStorage.getItem('mohw-interface-role')") == "client"
        await scan("adaptive-citizen")
        await click(".ae-top .ae-urgent")
        await visible("#ae-emergency[open] a[href='tel:119']")
        await click("#ae-emergency button:last-child")
        await page.get_by_role("button",name="Create my support plan",exact=True).click()
        await visible("#choices")
        assert await loc("#choices input[value='food']").is_visible()
        assert not await loc("#parish").is_visible()
        await loc("#choices input[value='food']").check()
        await page.get_by_role("button",name="Next",exact=True).click()
        await visible("#parish")
        await loc("#parish").select_option("Hanover")
        await page.get_by_role("button",name="Next",exact=True).click()
        await loc("#age").select_option("family")
        await page.get_by_role("button",name="Next",exact=True).click()
        await loc("#urgency").select_option("routine")
        await click("#generate")
        await visible("#result")
        assert "PATH" in await loc("#content").inner_text()
        await click("#reset")
        assert not await loc("#result").is_visible()
        await page.goto(base, wait_until="domcontentloaded")
        await visible("#ae-switch")
        page.once("dialog",lambda dialog: dialog.accept())
        await click("#ae-switch")
        await visible("#ae-home .ae-role-card")
        await click("#ae-home .ae-role-card:nth-child(2)")
        await visible("#wj-home")
        assert await loc("#wj-home .wj-steps").locator("li").count() == 5
        assert await page.get_by_role("button",name="Start assessment",exact=True).is_disabled()
        await scan("adaptive-professional")
        await loc("#wj-home select").select_option("Hanover")
        await page.get_by_role("button",name="Start assessment",exact=True).click()
        await visible("#dc-parish")
        assert await loc("#dc-parish").input_value() == "Hanover"
        await click("#dc-list [data-dc-situation='1']")
        await click("#dc-content [data-dc-stage='2']")
        await visible("#dc-content [data-dc-route]")
        await click("#dc-content [data-dc-route]")
        selected = await loc("#wj-decision .wj-context").inner_text()
        assert "Hanover" in selected and "Selected service:" in selected, selected
        await click("#wj-decision button:has-text('Next: check parish offices')")
        await visible("#view-services.active")
        await page.wait_for_function("document.querySelector('#ad-parish')?.value === 'Hanover'")
        await click("#wj-services button:has-text('Next: prepare referral')")
        await visible("#view-referrals.active")
        await page.wait_for_function("document.querySelector('#refgen-programme')?.value.length > 0")
        assert await loc("#refgen-form [name=parish]").input_value() == "Hanover"
        assert (await loc("#refgen-programme").input_value()) in selected
        assert "google.com/maps/" in await loc("#refgen-form [name=maplink]").input_value()
        await click("#ad-header .ad-access")
        await visible("#p2-access-dialog[open]")
        await click(".ax-done")
        await page.goto(base,wait_until="domcontentloaded")
        await visible("#ae-switch")
        page.once("dialog",lambda dialog: dialog.accept())
        await click("#ae-switch")
        await visible("#ae-home .ae-role-card")
        await page.get_by_role("button",name="Browse all sections instead").click()
        await visible("#ad-home .ad-home-tiles")
        return "Citizen plan, urgent help, role switching, parish-guided professional workflow, automatic map link, legacy navigation"
    async def goto(name):
        # Use the real visible home link, then the selected homepage tile.
        if not await loc("#ad-home").is_visible():
            await click("#ad-header .ad-brand")
        await click('#ad-home [data-ad-nav="'+name+'"]')
        await visible("#view-"+name+".active")
    async def menu():
        if not await loc(".ad-menu-button").is_visible():
            assert await page.locator(".ad-desktop-nav button:visible").count() == 5
            await click('.ad-desktop-nav [data-ad-nav="about"]')
            return "desktop navigation"
        await click(".ad-menu-button")
        assert await page.locator("#ad-menu button:visible").count()==5
        await click('#ad-menu [data-ad-nav="about"]')
        assert not await loc("#ad-menu").is_visible()
    async def feedback():
        await click("#hub-more-toggle")
        await click('#hub-more-items [data-ad-action="feedback"]')
        await visible("#guideMessageDialog[open]")
        await page.keyboard.press("Escape")
        assert not await loc("#guideMessageDialog").is_visible()
    async def share():
        await click("#hub-more-toggle")
        await click('#hub-more-items [data-ad-action="share"]')
        await visible("#guideShareDialog[open]")
        target = await loc("#guideShareUrl").inner_text()
        await page.keyboard.press("Escape")
        return target
    async def gia():
        await click("#gia-floating-global")
        await visible("#gia2Dialog[open]")
        assert await loc(".gia2-privacy-disclosure").get_attribute("open") is None
        assert not await loc(".gia2-privacy-disclosure p").is_visible()
        assert not await loc(".gia2-voice-choice").count()
        assert await loc("#gia2HomeParish option").count() == 15
        await loc("#gia2HomeParish").select_option("Hanover")
        assert "Hanover" in await loc(".gia2-simple-welcome").inner_text()
        await page.evaluate("""() => {
            window.__giaSpeech = {reads:[],stops:0};
            window.__giaOriginalAudio = window.MOHWAudio;
            window.MOHWAudio = {...window.MOHWAudio,read:(blocks,owner)=>{window.__giaSpeech.reads.push({text:Array.isArray(blocks)?blocks.map(b=>b.text).join(" "):blocks,owner,elements:Array.isArray(blocks)&&blocks.every(b=>b.element?.isConnected)});return Promise.resolve(true)},stop:()=>{window.__giaSpeech.stops++}};
            window.SpeechRecognition = class {
                start(){setTimeout(()=>{this.onresult?.({results:[[{transcript:'What documents do I need for PATH?'}]]});this.onend?.()},10)}
                abort(){}
            };
        }""")
        # Reopen to render microphone affordance even when the headless browser lacks recognition.
        await page.keyboard.press("Escape")
        await click("#gia-floating-global")
        await visible("#gia2Dialog[open]")
        await click(".gia2-voice")
        await visible(".gia2-voice-choice")
        assert "PATH" in await loc("#gia2Question").input_value()
        assert await page.evaluate("window.__giaSpeech.reads.length") == 0
        await click('[data-action="spoken:yes"]')
        await loc("#gia2Question").press("Enter")
        await visible(".gia2-spoken-controls")
        await page.wait_for_function("window.__giaSpeech.reads.length > 0")
        assert await page.evaluate("window.__giaSpeech.reads[0].owner") == "gia"
        assert await page.evaluate("window.__giaSpeech.reads[0].elements")
        assert await loc("#gia2ContextParish").input_value() == "Hanover"
        assert "What documents do I need for PATH?" not in await page.evaluate("window.__giaSpeech.reads[0].text")
        before = await page.evaluate("window.__giaSpeech.reads.length")
        await click('[data-action="spoken:replay"]')
        assert await page.evaluate("window.__giaSpeech.reads.length") == before+1
        await click('[data-action="spoken:toggle"]')
        assert "Enable voice replies" in await loc('[data-action="spoken:toggle"]').inner_text()
        await click('[data-action="spoken:toggle"]')
        await loc("#gia2Question").fill("My husband hit me")
        before = await page.evaluate("window.__giaSpeech.reads.length")
        await loc("#gia2Question").press("Enter")
        await visible(".gia2-urgent")
        await page.wait_for_function("n=>window.__giaSpeech.reads.length>n",arg=before)
        spoken = await page.evaluate("window.__giaSpeech.reads.at(-1).text")
        assert "safe" in spoken.lower()
        assert "119" not in spoken and "876-553-0372" not in spoken
        assert "Police emergency" not in spoken and "Mute GIA" not in spoken
        assert await loc(".gia2-call-card a[href='tel:119']").is_visible()
        await loc("#gia2Question").fill("I am safe for now")
        await loc("#gia2Question").press("Enter")
        followup = await page.evaluate("window.__giaSpeech.reads.at(-1).text")
        assert followup != spoken and "safety" in followup.lower()
        await page.keyboard.press("Escape")
        assert not await loc("#gia2Dialog").is_visible()
        assert await page.evaluate("window.__giaSpeech.stops") > 0
        await page.evaluate("window.MOHWAudio = window.__giaOriginalAudio")
    async def access():
        await click("#ad-header .ad-access")
        await visible("#p2-access-dialog[open]")
        await click('[data-ax-pref="size"][data-ax-value="large"]')
        assert await loc('[data-ax-pref="size"][data-ax-value="large"]').get_attribute('aria-pressed')=='true'
        await click('[data-ax-pref="size"][data-ax-value="normal"]')
        await loc('#ax-tab-display').focus()
        await page.keyboard.press('ArrowRight')
        assert await loc('#ax-tab-listen').get_attribute('aria-selected')=='true'
        await page.keyboard.press('ArrowRight')
        assert await loc('#ax-tab-support').get_attribute('aria-selected')=='true'
        await scan("accessibility-support")
        await click(".asl-launch")
        await visible("#asl-dictionary-modal[open] iframe")
        frame = page.frame_locator("#asl-dictionary-modal iframe")
        try:
            await frame.get_by_role("heading",name="ASL Dictionary",exact=False).first.wait_for(timeout=40000)
            checks.append(dict(check="embedded dictionary content",passed=True))
        except Exception:
            checks.append(dict(check="embedded dictionary content",passed=False,error="Dictionary heading unavailable within 40 seconds"))
        await click('.asl-modal-close')
        assert await loc('.asl-launch').evaluate('e=>e===document.activeElement')
        await click('.ax-board summary')
        await click('[data-deaf-phrase="1"]')
        await click('#deaf-show')
        await visible('#deaf-message-dialog[open]')
        assert "writing" in (await loc('#deaf-message-dialog p').inner_text()).lower()
        await page.keyboard.press('Escape')
        await click('#p2-access-dialog .ax-close')
    async def parishes():
        await loc("#ad-parish option").first.wait_for(state="attached")
        options=await loc("#ad-parish").locator("option").evaluate_all("els=>els.map(e=>e.value).filter(v=>v!=='all')")
        assert len(options)==14, options
        for parish in options:
            await loc("#ad-parish").select_option(parish)
            assert await loc("#ad-parish").input_value()==parish
        await loc("#ad-search").fill("zz-no-such-office")
        assert not await page.locator("#ad-office-list .ad-office").count()
        await loc("#ad-search").fill("")
        await loc("#ad-parish").select_option("all")
        await click('[data-ad-map-mode="list"]')
        assert not await loc("#ad-map-panel").is_visible()
        await click('[data-ad-map-mode="map"]')
        await visible("#ad-map-panel")
        return options
    async def map_button():
        await click(".leaflet-control-zoom-in")
        await visible(".leaflet-marker-icon")
        await click(".leaflet-marker-icon")
        return (await loc("#ad-parish").input_value())
    async def directory():
        await click('#cr-tabs [data-cr-tab="programmes"]')
        await visible("#programmeSearch")
        await loc("#programmeSearch").fill("PATH")
        await visible("#programmeCards article")
        await scan("programme-search")
        await loc("#programmeSearch").fill("")
        await click('#cr-internal-tabs [data-cr-browse="categories"]')
        await visible("#categoryCards article")
        await click('#cr-tabs [data-cr-tab="contacts"]')
        await visible("#contactCards article")
        await scan("contacts")
    async def referral():
        await goto("referrals")
        await scan("referrals")
        await click("#cr-referral > details > summary")
        for step in range(6):
            await click('.flagship-stage-map [data-cr-step="'+str(step)+'"]')
            assert str(step+1) in await loc('#cr-ref-counter').inner_text()
    async def decision():
        await goto("decision")
        await scan("decision")
        await visible("#dc-query")
        await loc("#dc-parish").select_option("St. James")
        await loc("#dc-query").fill("disability")
        await click("#dc-list button")
        await click('#dc-content [data-dc-stage="2"]')
        route = await loc("[data-dc-route]").get_attribute("data-dc-route")
        await click("[data-dc-route]")
        await visible("#dc-referral")
        await click("#dc-referral")
        await visible("#view-referrals.active")
        assert await loc("#refgen-form [name=parish]").input_value() == "St. James"
        assert await loc("#refgen-programme").input_value() == route
    async def manual():
        await goto("manual")
        await loc("#manual-book canvas").wait_for(timeout=65000)
        before=await loc("#manual-count").inner_text()
        await click('#manual-next')
        await page.wait_for_function("old=>document.querySelector('#manual-count').innerText!==old",arg=before)
        await click('#manual-options summary')
        await click('#manual-sound')
        assert await loc('#manual-sound').get_attribute('aria-pressed')=='false'
        await click('#manual-sound')
        await click('#manual-plus')
        await click('#manual-fit')
        async with page.expect_download(timeout=12000) as item:
            await click("#manual-download")
        download=await item.value
        path=await download.path()
        assert path.read_bytes().startswith(b'%PDF-')
        return dict(filename=download.suggested_filename,bytes=path.stat().st_size)
    await trial("home",home)
    if checks[0]["passed"]:
        await trial("adaptive experience",adaptive)
        if not checks[-1]["passed"]:
            # Recover original browsing for independent regression checks, without hiding adaptive failures.
            await page.goto(base,wait_until="domcontentloaded")
            await page.evaluate("sessionStorage.setItem('mohw-interface-role','browse')")
            await page.reload(wait_until="domcontentloaded")
        for label,fun in [("home accessibility",lambda:scan("home")),("main menu",menu),
                ("feedback dialog",feedback),("share dialog",share),("Gia dialog",gia),
                ("accessibility settings, keyboard, board",access)]:
            await trial(label,fun)
            for _ in range(3):
                if await page.locator("dialog[open]").count(): await page.keyboard.press("Escape")
        await trial("service navigation",lambda:goto("services"))
        await trial("office accessibility",lambda:scan("offices"))
        await trial("14 parish choices, search and map/list",parishes)
        await trial("map zoom and parish marker",map_button)
        await trial("programmes, categories, contacts",directory)
        await trial("six referral steps",referral)
        await trial("decision search and referral navigation",decision)
        await trial("manual reader and PDF download",manual)
    await context.close()
    return dict(viewport=size,checks=checks,scans=scans,page_errors=errors,network=sorted(network))


async def run(args):
    base=args.url
    server=None
    if not base:
        server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=ROOT))
        Thread(target=server.serve_forever,daemon=True).start()
        base="http://127.0.0.1:"+str(server.server_port)+"/"
    async with async_playwright() as p:
        launch = dict(executable_path=args.browser, args=["--no-sandbox"])
        if os.getenv("HTTPS_PROXY"):
            launch["proxy"] = dict(server=os.environ["HTTPS_PROXY"], bypass="127.0.0.1,localhost")
        b=await p.chromium.launch(**launch)
        results=await asyncio.gather(*(exercise(b,base,s,args.axe) for s in SIZES))
        await b.close()
    if server: server.shutdown()
    report=dict(time_utc=datetime.now(timezone.utc).isoformat(), target=args.url or "local checkout",
                axe_sha256=hashlib.sha256(Path(args.axe).read_bytes()).hexdigest(), results=results)
    Path(args.output).write_text(json.dumps(report,indent=2)+"\n")


if __name__=="__main__":
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--browser",required=True)
    ap.add_argument("--axe",required=True)
    ap.add_argument("--url",help="Omit to start a local server")
    ap.add_argument("--output",required=True)
    asyncio.run(run(ap.parse_args()))
