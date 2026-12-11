/* MJ Davis — background music + maliit na play/pause button sa kanan.
   1) Ilagay ang mp3 mo sa parehong folder (halimbawa: music.mp3)
   2) Palitan ang MUSIC_SRC sa ibaba kung iba ang pangalan
   3) Sa bawat HTML, bago mag </head>:  <script src="music.js" defer></script>      */
(() => {
  'use strict';

  const MUSIC_SRC = 'music.mp3';
  const VOLUME = 0.35;          // 0 hanggang 1
  const KEY = 'mj-music';       // pangalan ng memory sa browser

  /* ----- Button + style ----- */
  const css = `
  .music-btn{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:9000;
    width:46px;height:46px;border-radius:50%;display:grid;place-items:center;cursor:pointer;
    border:1px solid rgba(255,255,255,.7);background:rgba(255,255,255,.38);color:#285F80;
    -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
    box-shadow:0 8px 24px rgba(40,95,128,.22);transition:transform .3s ease,background .3s ease}
  .music-btn:hover{transform:translateY(-3px);background:rgba(255,255,255,.6)}
  .music-btn:focus-visible{outline:2px solid #B8B4F0;outline-offset:3px}
  .music-btn svg{width:22px;height:22px;display:block}
  .music-btn .on{display:none}
  .music-btn[aria-pressed="true"] .on{display:block}
  .music-btn[aria-pressed="true"] .off{display:none}
  .music-btn[aria-pressed="true"]::after{content:"";position:absolute;inset:-1px;border-radius:50%;
    border:1px solid rgba(184,180,240,.9);animation:mpulse 2.4s ease-out infinite}
  @keyframes mpulse{from{transform:scale(1);opacity:.9}to{transform:scale(1.6);opacity:0}}
  @media (prefers-reduced-motion:reduce){.music-btn::after{animation:none!important}}`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'music-btn';
  btn.setAttribute('aria-label', 'Play background music');
  btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML =
    '<svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>' +
    '<svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/></svg>';
  document.body.appendChild(btn);

  /* ----- Audio ----- */
  const audio = new Audio(MUSIC_SRC);
  audio.loop = true;
  audio.volume = VOLUME;
  audio.preload = 'none';

  const save = (on) => {
    try { localStorage.setItem(KEY, JSON.stringify({ on, t: audio.currentTime || 0 })); } catch (e) {}
  };
  const setUI = (on) => {
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Pause background music' : 'Play background music');
  };
  const play = () => audio.play().then(() => { setUI(true); save(true); }).catch(() => { setUI(false); });
  const pause = () => { audio.pause(); setUI(false); save(false); };

  btn.addEventListener('click', () => (audio.paused ? play() : pause()));

  /* ----- Ituloy sa susunod na page kung naka-on na dati ----- */
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (saved && saved.on) {
    audio.currentTime = saved.t || 0;
    play();   // kung harangin ng browser, mananatiling "off" ang button
  }
  setInterval(() => { if (!audio.paused) save(true); }, 2000);
  addEventListener('pagehide', () => { if (!audio.paused) save(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !audio.paused) save(true); });
})();
