/* Smooth scroll & motion */
html {
  scroll-behavior: smooth;
}

a,
button,
.btn,
.btn-outline,
.link-btn,
nav a,
.socials a,
.poem-card,
.journal-item,
.card {
  transition:
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.28s ease,
    border-color 0.28s ease,
    color 0.25s ease,
    opacity 0.25s ease,
    box-shadow 0.3s ease;
}

.btn:active,
.btn-outline:active,
.link-btn:active,
button:active {
  transform: scale(0.97);
}

/* Smooth logo click response */
.logo {
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.logo.is-clicked .logo-mj {
  transform: translateY(-3px);
}

.logo.is-clicked .logo-name {
  transform: translateY(-5px) rotate(-5deg) scale(1.03);
}

/* Mobile footer & wave layer fix */
body {
  position: relative;
  overflow-x: hidden;
}

.bg-ocean-waves,
.poetry-bg-waves,
.about-bg-waves,
.poem-bg-waves,
.connect-bg-waves {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
  transform: translateZ(0);
}

.navbar {
  z-index: 30;
}

main,
section,
article,
.section,
.poem-container,
.connect-section,
.wave-strip {
  position: relative;
  z-index: 2;
}

.footer {
  position: relative;
  z-index: 15;
  width: 100%;
  clear: both;
  overflow: hidden;
  transform: translateZ(0);
}

@media (max-width: 760px) {
  .wave-strip {
    margin-bottom: 36px;
    height: 72px;
  }

  .footer {
    padding: 52px 6% 36px;
  }
}

/* Cross-browser bubbles */
.bubble-layer {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 25;
  overflow: hidden;
}

.compat-bubble {
  position: fixed;
  border-radius: 50%;
  pointer-events: none;
  will-change: transform, opacity;
  background: radial-gradient(
    circle at 30% 28%,
    rgba(255, 255, 255, 0.92) 0%,
    rgba(156, 203, 240, 0.45) 55%,
    rgba(47, 111, 148, 0.16) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow:
    inset 0 2px 5px rgba(255, 255, 255, 0.9),
    0 6px 14px rgba(31, 74, 102, 0.12);
  animation: bubbleRise var(--dur, 1050ms) cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes bubbleRise {
  0% {
    opacity: 0.9;
    transform: translate(-50%, -50%) translate(0px, 0px) scale(0.45);
  }
  65% {
    opacity: 0.72;
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) translate(var(--dx, 0px), var(--dy, -46px)) scale(1.15);
  }
}

/* Artwork watermark & protection */
.protected-artwork {
  position: relative;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}

.protected-artwork img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  -webkit-user-drag: none;
}

.protected-artwork::after {
  content: "MJ DAVIS · © 2026";
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-family: 'Poppins', sans-serif;
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.54);
  text-shadow: 0 1px 6px rgba(31, 74, 102, 0.45);
  background: repeating-linear-gradient(
    -28deg,
    rgba(255, 255, 255, 0.04) 0px,
    rgba(255, 255, 255, 0.04) 24px,
    rgba(31, 74, 102, 0.03) 24px,
    rgba(31, 74, 102, 0.03) 48px
  );
  transform: rotate(-18deg) scale(1.15);
  pointer-events: none;
  z-index: 3;
}

.artwork-watermark-tag {
  position: absolute;
  right: 10px;
  bottom: 10px;
  z-index: 4;
  pointer-events: none;
  font-family: 'Poppins', sans-serif;
  font-size: 0.62rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(246, 235, 211, 0.88);
  background: rgba(31, 74, 102, 0.45);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  padding: 3px 8px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.35);
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  .compat-bubble,
  .bg-wave-layer,
  .bg-wave-band,
  .wave-layer,
  .logo-mj,
  .logo-name {
    animation: none !important;
  }
}
