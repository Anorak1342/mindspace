/* Mindspace shared entry screen. This is a convenience lock only: GitHub Pages serves the site files publicly. */
(() => {
  const path = window.location.pathname;
  const isArcadePage = path.endsWith("/arcade.html") || path.includes("/arcade-pro/") || /\/(mini-metro|connect-four|tiny-traffic-town)\.html$/.test(path);
  if (!isArcadePage) return;

  const ACCESS_KEY = "mindspaceArcadeAccessV2";
  const PASSWORD_SHA256 = "403774aa7e1635aaf218dc899900238e691ffb21ec1701255840aa614a28fc39";
  let unlocked = false;
  try { unlocked = sessionStorage.getItem(ACCESS_KEY) === "yes"; } catch (_) {}
  if (unlocked) return;

  document.documentElement.classList.add("mindspace-locked");
  const style = document.createElement("style");
  style.textContent = `
    html.mindspace-locked body > *:not(#mindspace-lock-screen):not(#mindspace-logo-reveal) { visibility: hidden !important; }
    #mindspace-lock-screen { visibility: visible !important; position: fixed; inset: 0; z-index: 2147483647;
      display:flex; align-items:center; justify-content:center; padding:24px; box-sizing:border-box;
      background: radial-gradient(ellipse at 50% 0%, #25345a 0%, #101522 52%, #080b12 100%);
      color:#f7f8fc; font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
    #mindspace-lock-screen * { box-sizing:border-box; }
    #mindspace-lock-screen .ms-lock-card { width:min(100%,420px); padding:38px 32px 30px; border:1px solid #ffffff20;
      border-radius:24px; background:#151c2ceF; box-shadow:0 24px 90px #0009; text-align:center; }
    #mindspace-lock-screen .ms-lock-mark { width:54px;height:54px;margin:0 auto 20px;display:block;filter:drop-shadow(0 0 12px #3ef0d055); }
    #mindspace-logo-reveal {position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:#05070f;color:#eef3ff;overflow:hidden;animation:msRevealIn .35s ease-out}
    #mindspace-logo-reveal .ms-stars {position:absolute;inset:0;background-image:radial-gradient(#eef3ffb0 .7px,transparent .9px),radial-gradient(#3ef0d055 .8px,transparent 1px);background-size:47px 47px,83px 83px}
    #mindspace-logo-reveal .ms-core {position:relative;display:flex;flex-direction:column;align-items:center;gap:18px;padding:20px;text-align:center}
    #mindspace-logo-reveal svg {width:clamp(130px,25vw,210px);animation:msLogoSettle 1.3s ease-out both}
    #mindspace-logo-reveal .ms-name {font:600 clamp(30px,6vw,58px)/1 Sora,system-ui,sans-serif;letter-spacing:.04em;opacity:0;animation:msNameIn .9s 1.1s ease-out forwards}
    #mindspace-logo-reveal .ms-name span {color:#3ef0d0}
    #mindspace-logo-reveal .ms-tag {font:300 13px Sora,system-ui,sans-serif;color:#9aa6c4;opacity:0;animation:msNameIn .8s 1.8s ease-out forwards}
    @keyframes msRevealIn{from{opacity:0}to{opacity:1}} @keyframes msLogoSettle{from{transform:scale(.72) rotate(-12deg);opacity:0;filter:blur(8px)}to{transform:scale(1);opacity:1;filter:drop-shadow(0 0 18px #3ef0d055)}} @keyframes msNameIn{to{opacity:1;transform:translateY(0)}}
    @media(prefers-reduced-motion:reduce){#mindspace-logo-reveal *{animation:none!important;opacity:1!important}}
    #mindspace-lock-screen h1 { margin:0 0 9px;font-size:29px;letter-spacing:-1px; }
    #mindspace-lock-screen p { margin:0 0 24px;color:#aeb8cd;font-size:14px;line-height:1.55; }
    #mindspace-lock-screen input { width:100%;height:52px;border:1px solid #3a4661;border-radius:12px;background:#0c1220;
      color:#fff;padding:0 16px;font-size:18px;letter-spacing:4px;text-align:center;outline:none; }
    #mindspace-lock-screen input:focus { border-color:#8997ff;box-shadow:0 0 0 3px #8997ff28; }
    #mindspace-lock-screen button { width:100%;height:52px;margin-top:13px;border:0;border-radius:12px;
      background:linear-gradient(100deg,#7185ff,#9a70ff);color:white;font-size:15px;font-weight:750;cursor:pointer; }
    #mindspace-lock-screen button:hover { filter:brightness(1.09); }
    #mindspace-lock-screen .ms-lock-error { min-height:20px;margin:12px 0 0;color:#ff8d9b;font-size:13px; }
    #mindspace-lock-screen .ms-lock-foot { margin:18px 0 0;color:#69758d;font-size:11px; }
  `;
  document.head.appendChild(style);

  function showLock() {
    if (!document.body || document.getElementById("mindspace-lock-screen")) return;
    const screen = document.createElement("div");
    screen.id = "mindspace-lock-screen";
    screen.innerHTML = `
      <form class="ms-lock-card" autocomplete="off">
        <svg class="ms-lock-mark" viewBox="0 0 64 64" role="img" aria-label="Mindspace constellation logo"><circle cx="32" cy="32" r="26" fill="none" stroke="#3ef0d0" stroke-width="1.5"/><path d="M15 45V19L32 34 49 19V45" fill="none" stroke="#eef3ff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="51" cy="12" r="3.5" fill="#3ef0d0"/></svg>
        <h1>Mindspace Arcade</h1>
        <p>The Arcade is password protected.<br>Enter your access code to continue.</p>
        <input id="ms-lock-password" type="password" inputmode="numeric" autocomplete="off" placeholder="Enter password" aria-label="Arcade password" required>
        <button type="submit">Unlock Arcade</button>
        <div class="ms-lock-error" id="ms-lock-error" role="alert"></div>
        <div class="ms-lock-foot">Your space to learn, play and create.</div>
      </form>`;
    document.body.appendChild(screen);
    const form = screen.querySelector("form");
    const input = screen.querySelector("input");
    const error = screen.querySelector("#ms-lock-error");
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input.value));
      const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,"0")).join("");
      if (hash === PASSWORD_SHA256) {
        try { sessionStorage.setItem(ACCESS_KEY, "yes"); } catch (_) {}
        const reveal = document.createElement("iframe");
        reveal.id = "mindspace-logo-reveal";
        reveal.title = "Mindspace logo animation";
        reveal.setAttribute("aria-label", "Mindspace logo animation");
        reveal.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;background:#05070f";
        reveal.srcdoc = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>Mindspace Logo Reveal</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Sora:wght@300;600&display=swap\" rel=\"stylesheet\">\n<style>\n/*\nVOICE: quiet, cinematic, a little cosmic\nIDEA: a constellation being named — scattered stars pulled into a mark\nPICTURE: full-bleed starfield; particles converge into an M inside an orbit ring\nCOLOUR and TYPE: deep space #05070f, starlight #eef3ff, one teal accent #3ef0d0; Sora\nLAYOUT: one centred composition, controls tucked bottom-right\n*/\n:root{color-scheme:dark;--bg:#05070f;--ink:#eef3ff;--acc:#3ef0d0}\n*{box-sizing:border-box;min-width:0}\nhtml,body{height:100%}\nbody{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Sora,system-ui,sans-serif;overflow:hidden}\ncanvas{position:fixed;inset:0;width:100%;height:100%;display:block}\n.word{position:fixed;left:50%;top:calc(50% + var(--off,150px));transform:translateX(-50%);display:flex;gap:.02em;font-weight:600;font-size:clamp(30px,6.5vw,64px);letter-spacing:.04em;pointer-events:none;white-space:nowrap}\n.word span{opacity:0;filter:blur(10px);transform:translateY(14px);transition:opacity .7s ease,filter .7s ease,transform .7s cubic-bezier(.2,.8,.2,1)}\n.word span.on{opacity:1;filter:blur(0);transform:none}\n.word span.a{color:var(--acc)}\n.tag{position:fixed;left:50%;top:calc(50% + var(--off,150px) + clamp(46px,8vw,82px));transform:translateX(-50%);font-weight:300;font-size:clamp(13px,1.8vw,16px);color:#9aa6c4;opacity:0;transition:opacity 1s ease;white-space:nowrap;pointer-events:none}\n.tag.on{opacity:1}\n.ctrl{position:fixed;right:16px;bottom:16px;display:flex;gap:8px}\nbutton{font:600 14px Sora,system-ui,sans-serif;color:var(--ink);background:rgba(238,243,255,.06);border:1px solid rgba(238,243,255,.18);border-radius:999px;min-height:44px;padding:0 18px;cursor:pointer;transition:background .2s}\nbutton:hover{background:rgba(62,240,208,.14)}\nbutton:focus-visible{outline:2px solid var(--acc);outline-offset:2px}\nbutton[aria-pressed=true]{border-color:var(--acc);color:var(--acc)}\n</style>\n</head>\n<body>\n<canvas id=\"c\"></canvas>\n<div class=\"word\" id=\"word\" aria-label=\"mindspace\"></div>\n<div class=\"tag\" id=\"tag\">games, ideas, and everything in between</div>\n<div class=\"ctrl\">\n<button id=\"loop\" aria-pressed=\"false\">Loop</button>\n<button id=\"replay\">Replay</button>\n</div>\n<script>\n{\nconst cv=document.getElementById('c'),ctx=cv.getContext('2d');\nconst wordEl=document.getElementById('word'),tagEl=document.getElementById('tag');\nconst reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;\nconst TEXT='mindspace';\nwordEl.innerHTML=[...TEXT].map((ch,i)=>`<span class=\"${i>=4?'a':''}\">${ch}</span>`).join('');\nconst letters=[...wordEl.children];\nlet W,H,DPR,R,cx,cy,stars=[],parts=[],nodes=[],t0=0,looping=false,done=false;\nconst ease=x=>x<0?0:x>1?1:1-Math.pow(1-x,4);\nconst easeIO=x=>x<0?0:x>1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;\nconst rnd=(a,b)=>a+Math.random()*(b-a);\n\nfunction mPath(){\n  const s=R*.52;\n  return [[-.62,.5],[-.62,-.45],[0,.18],[.62,-.45],[.62,.5]].map(([x,y])=>[cx+x*s,cy+y*s]);\n}\n\nfunction sample(){\n  const off=document.createElement('canvas');off.width=W;off.height=H;\n  const o=off.getContext('2d');\n  o.strokeStyle='#fff';o.lineCap='round';o.lineJoin='round';\n  o.lineWidth=Math.max(2,R*.035);\n  o.beginPath();o.arc(cx,cy,R,0,Math.PI*2);o.stroke();\n  o.lineWidth=Math.max(3,R*.09);\n  const m=mPath();o.beginPath();m.forEach(([x,y],i)=>i?o.lineTo(x,y):o.moveTo(x,y));o.stroke();\n  const d=o.getImageData(0,0,W,H).data,pts=[];\n  const step=Math.max(3,Math.round(R/38));\n  for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step)if(d[(y*W+x)*4+3]>128)pts.push([x+rnd(-.6,.6),y+rnd(-.6,.6)]);\n  return pts;\n}\n\nfunction build(){\n  DPR=Math.min(devicePixelRatio||1,2);\n  W=innerWidth;H=innerHeight;\n  cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);\n  R=Math.min(W,H)*.2;cx=W/2;cy=H/2-R*.45;\n  document.documentElement.style.setProperty('--off',(R*.75)+'px');\n  stars=Array.from({length:Math.round(W*H/2600)},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(.2,1.2),p:rnd(0,6.28),s:rnd(.4,1.6)}));\n  parts=sample().map(([tx,ty])=>{\n    const a=rnd(0,6.28),dist=rnd(Math.max(W,H)*.35,Math.max(W,H)*.8);\n    const dx=tx-cx,dy=ty-cy,dr=Math.hypot(dx,dy);\n    return{tx,ty,sx:cx+Math.cos(a)*dist,sy:cy+Math.sin(a)*dist,delay:.15+(dr/R)*.35+rnd(0,.55),swirl:rnd(.6,1.4)*(Math.random()<.5?-1:1),r:rnd(.6,1.6),tw:rnd(0,6.28)};\n  });\n  nodes=mPath();\n}\n\nfunction reset(){\n  t0=performance.now();done=false;\n  letters.forEach(l=>l.classList.remove('on'));tagEl.classList.remove('on');\n}\n\nfunction frame(now){\n  const t=reduce?20:(now-t0)/1000;\n  ctx.fillStyle='#05070f';ctx.fillRect(0,0,W,H);\n\n  const g=ctx.createRadialGradient(cx,cy,0,cx,cy,R*3);\n  const glow=easeIO((t-2.2)/1.6)*.22;\n  g.addColorStop(0,`rgba(62,240,208,${.05+glow})`);g.addColorStop(.4,`rgba(40,70,140,${.06+glow*.3})`);g.addColorStop(1,'rgba(5,7,15,0)');\n  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);\n\n  for(const s of stars){\n    const a=.35+.35*Math.sin(now/1000*s.s+s.p);\n    ctx.fillStyle=`rgba(238,243,255,${a})`;ctx.fillRect(s.x,s.y,s.r,s.r);\n  }\n\n  const settle=ease((t-2.6)/.8);\n  ctx.globalCompositeOperation='lighter';\n  for(const p of parts){\n    const k=ease((t-p.delay)/1.9);\n    const ang=(1-k)*p.swirl*2.2;\n    const bx=p.sx+(p.tx-p.sx)*k-cx,by=p.sy+(p.ty-p.sy)*k-cy;\n    const x=cx+bx*Math.cos(ang)-by*Math.sin(ang),y=cy+bx*Math.sin(ang)+by*Math.cos(ang);\n    const tw=.75+.25*Math.sin(now/400+p.tw);\n    const col=k>.98?`rgba(${Math.round(238-176*settle)},${Math.round(243-3*settle)},${Math.round(255-47*settle)},${tw})`:`rgba(238,243,255,${.25+.7*k})`;\n    ctx.fillStyle=col;\n    ctx.beginPath();ctx.arc(x,y,p.r*(1+(1-k)*.8),0,6.28);ctx.fill();\n  }\n  ctx.globalCompositeOperation='source-over';\n\n  const lineK=easeIO((t-2.8)/1.2);\n  if(lineK>0){\n    ctx.strokeStyle=`rgba(62,240,208,${.85*lineK})`;ctx.lineWidth=Math.max(1.2,R*.012);ctx.lineCap='round';ctx.lineJoin='round';\n    ctx.shadowColor='#3ef0d0';ctx.shadowBlur=14*lineK;\n    const segs=nodes.length-1,upto=lineK*segs;\n    ctx.beginPath();ctx.moveTo(...nodes[0]);\n    for(let i=1;i<=segs;i++){\n      const f=Math.min(1,Math.max(0,upto-(i-1)));if(f<=0)break;\n      const[ax,ay]=nodes[i-1],[bx,by]=nodes[i];ctx.lineTo(ax+(bx-ax)*f,ay+(by-ay)*f);\n    }\n    ctx.stroke();\n    ctx.beginPath();ctx.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+Math.PI*2*lineK);ctx.stroke();\n    ctx.shadowBlur=0;\n    nodes.forEach(([x,y],i)=>{\n      const nk=easeIO((t-2.8-i*.18)/.5);if(nk<=0)return;\n      ctx.fillStyle='#eef3ff';ctx.shadowColor='#3ef0d0';ctx.shadowBlur=20*nk;\n      ctx.beginPath();ctx.arc(x,y,R*.035*nk,0,6.28);ctx.fill();ctx.shadowBlur=0;\n    });\n  }\n\n  const orbK=easeIO((t-3.8)/.8);\n  if(orbK>0){\n    const a=-Math.PI/2+(t-3.8)*.9;\n    const ox=cx+Math.cos(a)*R,oy=cy+Math.sin(a)*R;\n    ctx.fillStyle=`rgba(62,240,208,${orbK})`;ctx.shadowColor='#3ef0d0';ctx.shadowBlur=24;\n    ctx.beginPath();ctx.arc(ox,oy,R*.05,0,6.28);ctx.fill();ctx.shadowBlur=0;\n  }\n\n  const pulse=t-3.9;\n  if(pulse>0&&pulse<1.4){\n    ctx.strokeStyle=`rgba(62,240,208,${.5*(1-pulse/1.4)})`;ctx.lineWidth=2;\n    ctx.beginPath();ctx.arc(cx,cy,R*(1+pulse*.9),0,6.28);ctx.stroke();\n  }\n\n  letters.forEach((l,i)=>{if(t>4.1+i*.09)l.classList.add('on')});\n  if(t>5.4)tagEl.classList.add('on');\n  if(!done&&t>9.5){done=true;if(looping)setTimeout(reset,600)}\n\n  requestAnimationFrame(frame);\n}\n\ndocument.getElementById('replay').addEventListener('click',reset);\nconst loopBtn=document.getElementById('loop');\nloopBtn.addEventListener('click',()=>{looping=!looping;loopBtn.setAttribute('aria-pressed',looping);if(looping&&done)reset()});\nlet rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(build,150)});\nconst go=()=>{build();reset();requestAnimationFrame(frame)};\ndocument.fonts&&document.fonts.ready?document.fonts.ready.then(go):go();\n}\n</script>\n</body>\n</html>";
        document.body.appendChild(reveal);
        screen.remove();
        setTimeout(() => { document.documentElement.classList.remove("mindspace-locked"); reveal.remove(); }, 10300);
      } else {
        error.textContent = "That password isn't correct. Try again.";
        input.value = "";
        input.focus();
      }
    });
    input.focus();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", showLock, { once:true });
  else showLock();
})();
