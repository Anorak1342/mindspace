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
        const reveal = document.createElement("div");
        reveal.id = "mindspace-logo-reveal";
        reveal.innerHTML = '<div class="ms-stars"></div><div class="ms-core"><svg viewBox="0 0 100 100" role="img" aria-label="Mindspace constellation logo"><circle cx="50" cy="50" r="42" fill="none" stroke="#3ef0d0" stroke-width="1.5"/><path d="M24 70V30L50 54 76 30V70" fill="none" stroke="#eef3ff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="82" cy="18" r="4.5" fill="#3ef0d0"/></svg><div class="ms-name">mind<span>space</span></div><div class="ms-tag">games, ideas, and everything in between</div></div>';
        document.body.appendChild(reveal);
        screen.remove();
        setTimeout(() => { document.documentElement.classList.remove("mindspace-locked"); reveal.remove(); }, 3000);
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
