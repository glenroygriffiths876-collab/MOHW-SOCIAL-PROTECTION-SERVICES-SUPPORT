(()=>{if(document.getElementById('sphWellbeing')||!document.getElementById('sphBreakOpen'))return;document.body.insertAdjacentHTML('beforeend',"<dialog id=\"sphBreak\" aria-labelledby=\"sphBreakTitle\"><div style=\"display:flex;align-items:center;gap:12px\"><img src=\"assets/social-support-install-192-v2.png\" alt=\"Social Protection Hub app logo\" width=\"115\" style=\"background:white;border-radius:8px\"><div style=\"flex:1\"><small>SOCIAL PROTECTION SERVICES SUPPORT HUB</small><h2 id=\"sphBreakTitle\">Take a Break · Snake</h2></div><button id=\"sphBreakClose\" aria-label=\"Close game\">×</button></div><p>Collect the dots and avoid your own tail. Swipe or use the arrows.</p><div style=\"display:flex;justify-content:space-between\"><strong>Score: <span id=\"sphSnakeScore\">0</span></strong><strong>Best: <span id=\"sphSnakeBest\">0</span></strong></div><canvas id=\"sphSnakeCanvas\" width=\"360\" height=\"360\" role=\"img\" aria-label=\"Snake game board\">Visual game board. If the board is not accessible to you, try Breathe & Reset instead.</canvas><p id=\"sphSnakeStatus\" role=\"status\">Ready to play.</p><div style=\"display:flex;gap:8px;justify-content:center\"><button id=\"sphSnakeStart\">Start / restart</button><button id=\"sphSnakePause\">Pause</button></div><div class=\"break-pad\" aria-label=\"Direction controls\"><button data-dir=\"0,-1\" aria-label=\"Up\">↑</button><button data-dir=\"-1,0\" aria-label=\"Left\">←</button><button data-dir=\"0,1\" aria-label=\"Down\">↓</button><button data-dir=\"1,0\" aria-label=\"Right\">→</button></div></dialog>\n<dialog id=\"sphWellbeing\" aria-labelledby=\"sphWellTitle\"><div style=\"display:flex;align-items:center;gap:12px\"><img src=\"assets/social-support-install-192-v2.png\" width=\"100\" alt=\"Social Protection Hub\"><div style=\"flex:1;min-width:0\"><small>YOUR MOMENT OF WELLBEING</small><h2 id=\"sphWellTitle\">Take a Break</h2></div><button id=\"sphWellClose\" aria-label=\"Close wellbeing menu\">×</button></div><p class=\"sph-break-intro\">A little time for yourself. Choose an activity and return to your support journey whenever you are ready.</p><button class=\"well-choice\" id=\"sphChooseSnake\">Social Support Snake<small>A quick, light-hearted game.</small></button><button class=\"well-choice\" id=\"sphChooseBreath\">Breathe &amp; Reset<small>A gentle guided breathing exercise.</small></button><button class=\"well-choice\" id=\"sphChooseNature\"> Nature Escape<small>Enjoy peaceful nature videos and sounds.</small></button></dialog>\n<dialog id=\"sphBreathe\" aria-labelledby=\"sphBreathTitle\"><div style=\"display:flex;justify-content:space-between;align-items:center\"><img class=\"sph-break-logo\" src=\"assets/social-support-install-192-v2.png\" alt=\"Social Protection Hub\" width=\"52\" height=\"52\"><h2 id=\"sphBreathTitle\" style=\"flex:1\">Breathe &amp; Reset</h2><button id=\"sphBreathClose\" aria-label=\"Close breathing exercise\">×</button></div><p>Breathe gently and comfortably. Stop if you feel dizzy or uncomfortable.</p><label>Session duration <select id=\"sphBreathDuration\"><option value=\"60\">1 minute</option><option value=\"180\">3 minutes</option><option value=\"300\">5 minutes</option></select></label><div id=\"sphBreathStage\" aria-hidden=\"true\"><div id=\"sphBreathOrb\"><img src=\"assets/social-support-install-192-v2.png\" alt=\"\"></div></div><h3 id=\"sphBreathPhase\" role=\"status\" style=\"text-align:center\">Ready when you are</h3><p id=\"sphBreathTime\" style=\"text-align:center;font-variant-numeric:tabular-nums\">1:00</p><div style=\"display:flex;gap:8px;justify-content:center;flex-wrap:wrap\"><button id=\"sphBreathStart\">Start</button><button id=\"sphBreathStop\">Stop / reset</button></div><p style=\"text-align:center\">Follow the timing only if comfortable. You can breathe at your own pace.</p></dialog>\n<dialog id=\"sphNature\" aria-labelledby=\"sphNatureTitle\">\n  <div class=\"nature-header\"><img src=\"assets/social-support-install-192-v2.png\" alt=\"Social Protection Hub\"><div><h2 id=\"sphNatureTitle\">Nature Escape</h2><p>Pause. Unwind. Reconnect.</p></div><button type=\"button\" id=\"sphNatureClose\" aria-label=\"Close Nature Escape\">×</button></div>\n  <p class=\"nature-intro\">Enjoy longer 4K and Full HD scenes with soothing nature sounds. Choose a scene and press Play when you are ready.</p>\n  <div class=\"nature-stage\">\n    <div class=\"nature-placeholder\" id=\"sphNaturePlaceholder\"><strong>A little peace in your day</strong><p>Choose a scene and press Play when you are ready.</p></div>\n    <video id=\"sphNatureVideo\" aria-label=\"Nature relaxation video\" controls playsinline loop preload=\"none\" hidden></video>\n  </div>\n  <div class=\"nature-options\"><label>Choose a scene<select id=\"sphNatureScene\"><option value=\"0\">Underwater coral reef · 4K · 13 min</option><option value=\"1\">Tropical island escape · 4K · 4 min</option><option value=\"2\">Lakes and waterfalls · 4K · nearly 5 min</option><option value=\"3\">Coastal waterfall at sunset · Full HD</option><option value=\"4\">Woodland waterfall · Full HD</option><option value=\"5\">Canyon sunrise and birdsong · Full HD</option></select></label><label>Take a break for<select id=\"sphNatureDuration\"><option value=\"60\">1 minute</option><option value=\"180\">3 minutes</option><option value=\"300\" selected>5 minutes</option><option value=\"600\">10 minutes</option><option value=\"900\">15 minutes</option><option value=\"0\">No timer</option></select></label></div>\n  <div class=\"nature-actions\"><button type=\"button\" id=\"sphNaturePrev\" aria-label=\"Previous scene\"> Previous</button><button type=\"button\" id=\"sphNaturePlay\"> Play</button><button type=\"button\" id=\"sphNatureNext\" aria-label=\"Next scene\">Next </button><button type=\"button\" id=\"sphNatureSound\" aria-label=\"Nature sounds\" aria-pressed=\"true\">Sound on</button><button type=\"button\" id=\"sphNatureFullscreen\">Full screen</button></div>\n  <p id=\"sphNatureStatus\" role=\"status\">Ready when you are.</p><p id=\"sphNatureClock\" aria-label=\"Time remaining\">1:00</p>\n  <div class=\"nature-foot\">Streams directly from Wikimedia Commons; HD and 4K may use more mobile data. Sound starts gently when you press Play. The scenes play selected excerpts, skipping the opening and closing portions. The 4K scenes use separately credited nature soundscapes. Full HD options use less mobile data. <br>Footage: <a id=\"sphNatureCredit\" target=\"_blank\" rel=\"noopener noreferrer\"></a> · <a id=\"sphNatureLicence\" target=\"_blank\" rel=\"noopener noreferrer\"></a>.<span id=\"sphNatureAudioCredit\" hidden> Soundscape: <a id=\"sphNatureAudioSource\" target=\"_blank\" rel=\"noopener noreferrer\"></a> · <a id=\"sphNatureAudioLicence\" target=\"_blank\" rel=\"noopener noreferrer\"></a>.</span> </div>\n</dialog>");
(()=>{const $=id=>document.getElementById(id),menu=$('sphWellbeing'),d=$('sphBreathe'),orb=$('sphBreathOrb'),duration=$('sphBreathDuration'),phase=$('sphBreathPhase'),time=$('sphBreathTime');let timer=null,start=0,last=-1;function showTime(n){time.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}function stop(msg='Ready when you are'){clearInterval(timer);timer=null;last=-1;orb.className='';phase.textContent=msg;duration.disabled=false;$('sphBreathStart').disabled=false;showTime(Number(duration.value))}function tick(){const elapsed=(performance.now()-start)/1000,remain=Math.max(0,Math.ceil(Number(duration.value)-elapsed));showTime(remain);if(!remain){stop('Session complete. Take your time.');showTime(0);return}const p=elapsed%10<4?0:1;if(p!==last){last=p;orb.className=p?'exhale':'inhale';phase.textContent=p?'Breathe out slowly':'Breathe in gently'}}$('sphWellClose').onclick=()=>menu.close();menu.addEventListener('close',()=>{if(!['sphBreak','sphBreathe','sphNature'].some(id=>$(id)?.open))$('hub-more-toggle')?.focus()});$('sphChooseBreath').onclick=()=>{menu.close();stop();d.showModal();duration.focus()};$('sphBreathClose').onclick=()=>d.close();d.addEventListener('close',()=>{stop();$('hub-more-toggle')?.focus()});duration.onchange=()=>showTime(Number(duration.value));$('sphBreathStart').onclick=()=>{if(timer)return;start=performance.now();last=-1;duration.disabled=true;$('sphBreathStart').disabled=true;tick();timer=setInterval(tick,100)};$('sphBreathStop').onclick=()=>stop();document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)stop('Session stopped. Start again when ready.')})})();
;

(()=>{const $=id=>document.getElementById(id),d=$('sphBreak'),open=$('sphBreakOpen'),canvas=$('sphSnakeCanvas'),ctx=canvas.getContext('2d'),n=18,cell=20;const logo=new Image();logo.src='assets/social-support-install-192-v2.png';logo.onload=()=>{if(snake)draw()};let snake,food,dir,next,locked,score,best=0,timer=null,paused=false,ended=false,startPoint;try{best=Number(localStorage.getItem('sphSnakeBest'))||0}catch(_){}function status(t){$('sphSnakeStatus').textContent=t}function scores(){$('sphSnakeScore').textContent=score;$('sphSnakeBest').textContent=best}function place(){const empty=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!snake.some(s=>s.x===x&&s.y===y))empty.push({x,y});food=empty.length?empty[Math.floor(Math.random()*empty.length)]:null}function draw(){const hc=document.documentElement.classList.contains('p2-contrast');ctx.fillStyle=hc?'#111':'#ffffff';ctx.fillRect(0,0,360,360);if(logo.complete&&logo.naturalWidth){ctx.save();ctx.globalAlpha=hc?0.08:0.12;const w=270,h=w*logo.naturalHeight/logo.naturalWidth;ctx.drawImage(logo,(360-w)/2,(360-h)/2,w,h);ctx.restore()}if(food){ctx.fillStyle=hc?'#ffeb70':'#a65e18';ctx.beginPath();ctx.arc(food.x*cell+10,food.y*cell+10,7,0,Math.PI*2);ctx.fill()}snake.forEach((s,i)=>{ctx.fillStyle=hc?'#fff':i?'#245c9e':'#153a70';ctx.fillRect(s.x*cell+1,s.y*cell+1,18,18)})}function stop(){clearInterval(timer);timer=null}function reset(){stop();snake=[{x:9,y:9},{x:8,y:9},{x:7,y:9}];dir=next={x:1,y:0};locked=false;score=0;paused=false;ended=false;place();scores();draw();$('sphSnakePause').textContent='Pause'}function finish(t){stop();ended=true;status(t+' Score: '+score)}function tick(){dir=next;locked=false;const h={x:(snake[0].x+dir.x+n)%n,y:(snake[0].y+dir.y+n)%n},eat=food&&h.x===food.x&&h.y===food.y;if(snake.slice(0,eat?snake.length:-1).some(s=>s.x===h.x&&s.y===h.y)){finish('Game over.');return}snake.unshift(h);if(eat){score++;if(score>best){best=score;try{localStorage.setItem('sphSnakeBest',best)}catch(_){}}scores();place();if(!food){draw();finish('You win!');return}}else snake.pop();draw()}function play(){stop();paused=false;timer=setInterval(tick,160);$('sphSnakePause').textContent='Pause';status('Playing')}function turn(x,y){if(!timer||locked||(x===-dir.x&&y===-dir.y))return;next={x,y};locked=true}open.onclick=e=>{e.preventDefault();const menu=$('sphWellbeing'),toggle=$('hub-more-toggle');if(toggle?.getAttribute('aria-expanded')==='true')toggle.click();document.querySelectorAll('audio,video').forEach(v=>{if(!v.paused)v.pause()});window.speechSynthesis?.cancel();if(!menu.open)menu.showModal();$('sphChooseSnake').focus()};document.getElementById('sphChooseSnake').onclick=()=>{document.getElementById('sphWellbeing').close();reset();status('Ready to play.');d.showModal();$('sphSnakeStart').focus()};$('sphBreakClose').onclick=()=>d.close();d.addEventListener('close',()=>{stop();$('hub-more-toggle')?.focus()});$('sphSnakeStart').onclick=()=>{reset();play()};$('sphSnakePause').onclick=()=>{if(ended)return;if(timer){stop();paused=true;status('Paused');$('sphSnakePause').textContent='Resume'}else if(paused)play()};d.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>turn(...b.dataset.dir.split(',').map(Number)));d.addEventListener('keydown',e=>{const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};if(m[e.key]&&timer){e.preventDefault();turn(...m[e.key])}});canvas.addEventListener('pointerdown',e=>{startPoint=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointerup',e=>{if(!startPoint)return;const x=e.clientX-startPoint[0],y=e.clientY-startPoint[1];startPoint=null;if(Math.max(Math.abs(x),Math.abs(y))>15)Math.abs(x)>Math.abs(y)?turn(Math.sign(x),0):turn(0,Math.sign(y))});document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer){stop();paused=true;status('Paused');$('sphSnakePause').textContent='Resume'}})})();

;

(()=>{
 const $=id=>document.getElementById(id), d=$('sphNature'),menu=$('sphWellbeing'),v=$('sphNatureVideo'),scene=$('sphNatureScene'),duration=$('sphNatureDuration'),play=$('sphNaturePlay'),status=$('sphNatureStatus'),clock=$('sphNatureClock'),placeholder=$('sphNaturePlaceholder'),sound=$('sphNatureSound');
 const media=[
  [
    "8/86/Discovering_Tenggol-_Aerial_Views_and_Submerged_Delights_in_4K.webm",
    "Steven Lee",
    "CC BY 3.0",
    "licenses/by/3.0/",
    [
      "d/d3/NausetBeach.ogg",
      "Groov3 · waves recorded at Nauset Beach",
      "CC BY-SA 4.0",
      "licenses/by-sa/4.0/"
    ],
    900,
    1710
  ],
  [
    "e/ef/Bora_Bora_%2C_French_Polynesia_in_Ultra_4K.webm",
    "Le Monde en Vidéo",
    "CC BY 3.0",
    "licenses/by/3.0/",
    [
      "d/d3/NausetBeach.ogg",
      "Groov3 · waves recorded at Nauset Beach",
      "CC BY-SA 4.0",
      "licenses/by-sa/4.0/"
    ],
    45,
    275
  ],
  [
    "5/5c/Plitvice_Lakes_National_Park%2C_Croatia_in_Ultra_4k.webm",
    "Le Monde en Vidéo",
    "CC BY 3.0",
    "licenses/by/3.0/",
    [
      "9/9e/Forest_lawn_creek.ogg",
      "Dsw4 · unedited creek recording",
      "Public domain",
      null
    ],
    45,
    330
  ],
  [
    "4/4c/%E2%99%A5%E2%99%A5_Relaxing_3_Hour_Video_of_a_Waterfall_on_an_Ocean_Beach_at_Sunset.webm",
    "MoneySavingVideos",
    "CC BY 3.0",
    "licenses/by/3.0/",
    null,
    60,
    null
  ],
  [
    "0/03/%E2%99%A5%E2%99%A5_Very_Relaxing_3_Hour_Video_of_SMALL_Waterfall.webm",
    "MoneySavingVideos",
    "CC BY 3.0",
    "licenses/by/3.0/",
    null,
    60,
    null
  ],
  [
    "5/57/%E2%99%A5%E2%99%A5_Relaxing_Sunrise%2C_Waterfall%2C_and_Birds_at_Grand_Canyon_of_the_Yellowstone_%282_hours%29.webm",
    "MoneySavingVideos",
    "CC BY 3.0",
    "licenses/by/3.0/",
    null,
    60,
    null
  ]
];
 const ambience=new Audio();ambience.loop=true;ambience.preload='none';let soundEnabled=true;
 let loaded=-1,remaining=300,timer=null,last=0,completed=false,requestId=0;
 const current=()=>media[Number(scene.value)];const url=path=>'https://upload.wikimedia.org/wikipedia/commons/'+path;const source=path=>'https://commons.wikimedia.org/wiki/File:'+path.split('/').pop();
 function segmentEnd(){const m=current();return m[6]||Math.max(m[5]+1,v.duration-60);}
 function inSegment(){return loaded===Number(scene.value)&&Number.isFinite(v.duration)&&v.currentTime>=current()[5]-0.05&&v.currentTime<segmentEnd()&&!v.seeking;}
 function syncSound(){const separate=!!current()[4],ready=inSegment()&&!v.paused&&v.readyState>=3;v.muted=separate||!soundEnabled||!ready;ambience.muted=!soundEnabled;ambience.volume=ready?0.35:0;sound.textContent=soundEnabled?'Sound on':'Sound off';sound.setAttribute('aria-pressed',String(soundEnabled));}
 function conceal(){v.hidden=true;placeholder.hidden=false;v.muted=true;ambience.volume=0;}
 function reveal(){if(!d.open||!inSegment()||v.readyState<2)return;v.hidden=false;placeholder.hidden=true;syncSound();}
 function enforceSegment(){if(loaded!==Number(scene.value)||!Number.isFinite(v.duration))return;if(v.currentTime<current()[5]-0.05||v.currentTime>=segmentEnd()-0.2){conceal();v.currentTime=current()[5];}else reveal();}
 function playAmbience(){if(current()[4]&&d.open&&!v.paused){syncSound();ambience.play().catch(()=>{if(d.open&&!v.paused&&soundEnabled)status.textContent='Sound could not start. Tap Sound to retry.';});}}
 function display(){const t=Math.max(0,Math.ceil(remaining));clock.textContent=Number(duration.value)?Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):'No timer';}
 function resetClock(){remaining=Number(duration.value);completed=false;display();}
 function stopTimer(){clearInterval(timer);timer=null;}
 function credit(){const m=current(),a=$('sphNatureCredit'),l=$('sphNatureLicence');a.textContent=m[1]+' (source; opening and closing portions omitted)';a.href=source(m[0]);l.textContent=m[2];l.href='https://creativecommons.org/'+m[3];const ac=$('sphNatureAudioCredit');ac.hidden=!m[4];if(m[4]){const [p,author,lic,licPath]=m[4],as=$('sphNatureAudioSource'),al=$('sphNatureAudioLicence');as.textContent=author;as.href=source(p);al.textContent=lic;al.href=licPath?'https://creativecommons.org/'+licPath:source(p)+'#Licensing';}}
 function showPlay(){play.textContent=v.paused?'Play':'Pause';}
 function release(){requestId++;stopTimer();loaded=-1;v.pause();ambience.pause();ambience.removeAttribute('src');ambience.load();v.removeAttribute('src');v.load();loaded=-1;v.hidden=true;placeholder.hidden=false;showPlay();}
 function tick(){const now=performance.now();if(!v.paused&&v.readyState>=3&&inSegment()&&Number(duration.value)){remaining-=Math.min((now-last)/1000,1);display();if(remaining<=0){completed=true;v.pause();stopTimer();status.textContent='Your break is complete. Take your time.';}}last=now;}
 function loadScene(){const i=Number(scene.value);if(loaded===i)return;const m=current();loaded=i;v.controls=false;v.loop=false;conceal();v.src=url(m[0])+'#t='+m[5]+(m[6]?','+m[6]:'');if(m[4]){ambience.src=url(m[4][0]);ambience.volume=0;}syncSound();credit();}
 function begin(){if(!d.open)return;if(completed)resetClock();const id=++requestId;loadScene();document.querySelectorAll('audio,video').forEach(x=>{if(x!==v&&!x.paused)x.pause()});if(window.speechSynthesis)window.speechSynthesis.cancel();status.textContent='Loading your scene…';if(current()[4]){ambience.volume=0;ambience.play().catch(()=>{});}v.play().catch(()=>{if(d.open&&id===requestId){ambience.pause();status.textContent='Unable to play. Try another scene or open the source link below.';showPlay();}});}
 function selectScene(i){const wasPlaying=!v.paused;release();scene.value=String((i+media.length)%media.length);credit();resetClock();status.textContent='Ready when you are.';if(wasPlaying)begin();}
 $('sphChooseNature').onclick=()=>{menu.close();release();resetClock();credit();v.volume=0.35;v.defaultMuted=false;soundEnabled=true;syncSound();status.textContent='Ready when you are.';d.showModal();$('sphNaturePlay').focus();};
 $('sphNatureClose').onclick=()=>d.close();
 d.addEventListener('close',()=>{release();$('hub-more-toggle')?.focus()});
 play.onclick=()=>v.paused?begin():v.pause();
 scene.onchange=()=>selectScene(Number(scene.value));
 $('sphNaturePrev').onclick=()=>selectScene(Number(scene.value)-1);
 $('sphNatureNext').onclick=()=>selectScene(Number(scene.value)+1);
 duration.onchange=()=>{resetClock();if(!v.paused){last=performance.now();if(!timer)timer=setInterval(tick,250)}};
 sound.onclick=()=>{soundEnabled=!soundEnabled;syncSound();if(soundEnabled)playAmbience();};
 // The explicit sound toggle owns sound preference; temporary muting during seeks must not change it.
 $('sphNatureFullscreen').onclick=()=>{if(v.hidden)return;if(v.requestFullscreen)v.requestFullscreen().catch(()=>{});else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();};
 v.addEventListener('loadedmetadata',enforceSegment);
 v.addEventListener('loadeddata',enforceSegment);
 v.addEventListener('timeupdate',enforceSegment);
 v.addEventListener('seeking',conceal);
 v.addEventListener('seeked',()=>{enforceSegment();if(!v.paused)playAmbience();});
 v.addEventListener('ended',()=>{if(d.open&&!completed&&loaded!==-1){conceal();v.currentTime=current()[5];begin();}});
 v.addEventListener('playing',()=>{if(!d.open){v.pause();return;}if(completed)resetClock();last=performance.now();if(!timer)timer=setInterval(tick,250);enforceSegment();status.textContent='Enjoy your moment of calm.';playAmbience();showPlay();});
 v.addEventListener('pause',()=>{if(d.open&&!completed&&loaded===Number(scene.value)&&Number.isFinite(v.duration)&&v.currentTime>=segmentEnd()-0.3){conceal();v.currentTime=current()[5];begin();return;}ambience.pause();stopTimer();showPlay();if(d.open&&!completed)status.textContent='Paused. Continue when you are ready.';});
 v.addEventListener('waiting',()=>{v.muted=true;ambience.volume=0;if(d.open&&!v.paused)status.textContent='Buffering your scene…';});
 v.addEventListener('error',()=>{if(d.open&&loaded!==-1){ambience.pause();stopTimer();status.textContent='This scene could not load. Try another scene or open the source below.';showPlay();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&d.open){v.pause();stopTimer();status.textContent='Paused while you were away.';}});
 window.addEventListener('pagehide',()=>{if(d.open)release();});
 credit();display();
})();

})();
