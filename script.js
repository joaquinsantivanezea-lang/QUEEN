/* ============================================================
   QUEEN — script.js
   ============================================================ */

// ─── STATE ───────────────────────────────────────────────────
const PASSWORD = '140226';
let musicPlaying = false;
let particleAnimId = null;
let heartsInterval = null;
let typingTimeout = null;
let proposalMomentTriggered = false;

// ─── ELEMENTS ────────────────────────────────────────────────
const introScreen    = document.getElementById('intro-screen');
const loginScreen    = document.getElementById('login-screen');
const mainScreen     = document.getElementById('main-screen');
const finalScreen    = document.getElementById('final-screen');
const passwordInput  = document.getElementById('password-input');
const unlockBtn      = document.getElementById('unlock-btn');
const errorMsg       = document.getElementById('error-msg');
const inputWrapper   = document.getElementById('input-wrapper');
const typewriterEl   = document.getElementById('typewriter-text');
const heartsRain     = document.getElementById('hearts-rain');
const decisionSect   = document.getElementById('decision-section');
const btnYes         = document.getElementById('btn-yes');
const btnNo          = document.getElementById('btn-no');
const noMsg          = document.getElementById('no-msg');
const music          = document.getElementById('bg-music');
const musicBtn       = document.getElementById('music-btn');
const musicIcon      = document.getElementById('music-icon');
const canvas         = document.getElementById('particles-canvas');
const ctx            = canvas.getContext('2d');
const fwCanvas       = document.getElementById('fireworks-canvas');
const fwCtx          = fwCanvas.getContext('2d');

// ─── TEXT ─────────────────────────────────────────────────────
const STORY_TEXT = `Somebody to love? 💕

Mi amor, mi cielo, mi futura esposa, mi señora, mi mujer… 💗

Amor, ¿sabesss? Hace unos días quise escribirte, pero no encontraba las palabras correctas para decirte todo lo que siento por ti. Ahora sí estoy listo para decirte esto que llevo guardado en el corazón 🥺

Y es que, amor, no voy a mencionar esos problemas que tuvimos, porque solo vuelven esto amargo 😓. Prefiero que nos enfoquemos en lo bonito, en lo que sentimos, en todo el amor que existe entre nosotros, porque así debió ser desde un principio 💕

Amor, te amo muchísimo y es verdad… eres mi todo 💗

Sabes, verte por videollamada es una sensación tan bonita que no puedo explicarla 🥰. Me sacas una sonrisa instantáneamente y me haces feliz con solo verte. Y a veces me pongo a pensar… si esto siento estando lejos de ti, ¿cómo será cuando estemos juntos? Cuando pueda abrazarte, tocar tu mano, sentir tu piel junto a la mía y mirarte a los ojos sin una pantalla de por medio 💕

Tus palabras me cautivan, mi amor. Eres perfecta, hermosa, divina, inteligente y única. Pero sobre todo eso… eres el amor de mi vida 💗

Porque pudieron haber pasado problemas antes —y ahora no más, mi amor 🥺— y aun así yo te sigo amando igual o incluso más desde la primera vez que llegaste a mi vida.

Mi amor, te amo mucho. Y si me lo permites, quiero convertirme en tu esposo, en el hombre que cuide tu corazón y en el amor de tu vida 💍💕

Y lo digo porque sé que voy a lograr todas esas metas que tengo en mi vida, y quiero cumplirlas contigo a mi lado, creciendo juntos, apoyándonos y construyendo nuestro futuro 💗

Te amo mucho, mucho, mucho, muchísimo, MEI 💕

Eres mi todo, mi paz, mi felicidad y siempre estaré para ti, en las buenas y en las malas 💕

Con amor,
Tu PUDÍN 🥺💕`;

const PROPOSAL_TRIGGER = 'Mi amor, te amo mucho. Y si me lo permites, quiero convertirme';

const NO_MESSAGES = [
  '¿Segura segura? 🥺',
  'Piénsalo otra vez amor 💕',
  'Mi corazón acaba de recibir daño crítico 😭',
  'El botón correcto es el rosado 😌',
  'No seas malita conmigo 🥺💕',
  'Ese botón no puede ser real… 😭',
  'Inténtalo una vez más, anda 💕'
];

// ─── CANVAS RESIZE ───────────────────────────────────────────
function resizeCanvases() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  fwCanvas.width  = window.innerWidth;
  fwCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvases);
resizeCanvases();

// ─── AMBIENT PARTICLES ───────────────────────────────────────
const particles = [];

function createParticle() {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.5 + 0.5,
    dx: (Math.random() - 0.5) * 0.35,
    dy: -Math.random() * 0.6 - 0.2,
    alpha: Math.random() * 0.6 + 0.2,
    color: Math.random() > 0.5 ? '#f4a7b9' : '#e8d5f5'
  };
}

for (let i = 0; i < 80; i++) particles.push(createParticle());

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.alpha;
    ctx.fill();
    p.x += p.dx;
    p.y += p.dy;
    p.alpha += (Math.random() - 0.5) * 0.02;
    p.alpha = Math.max(0.1, Math.min(0.8, p.alpha));
    if (p.y < -10) { Object.assign(p, createParticle()); p.y = canvas.height + 5; }
  }
  ctx.globalAlpha = 1;
  particleAnimId = requestAnimationFrame(drawParticles);
}

drawParticles();

// ─── MUSIC ───────────────────────────────────────────────────
music.volume = 0.3;

function tryAutoplay() {
  music.play().then(() => {
    musicPlaying = true;
    musicIcon.textContent = '♪';
    musicBtn.classList.remove('muted');
  }).catch(() => {
    musicPlaying = false;
    musicBtn.classList.add('muted');
    musicIcon.textContent = '♪';
  });
}

musicBtn.addEventListener('click', () => {
  if (musicPlaying) {
    music.pause();
    musicPlaying = false;
    musicIcon.textContent = '♪';
    musicBtn.classList.add('muted');
  } else {
    music.play();
    musicPlaying = true;
    musicIcon.textContent = '♪';
    musicBtn.classList.remove('muted');
  }
});

function setMusicVolume(target, duration = 1500) {
  const start  = music.volume;
  const diff   = target - start;
  const steps  = 60;
  let step = 0;
  const interval = setInterval(() => {
    step++;
    music.volume = Math.min(1, Math.max(0, start + diff * (step / steps)));
    if (step >= steps) clearInterval(interval);
  }, duration / steps);
}

// ─── SHOW / HIDE SCREENS ─────────────────────────────────────
function showScreen(el) {
  el.classList.add('active');
  el.classList.remove('fade-out');
}

function hideScreen(el, cb) {
  el.classList.add('fade-out');
  setTimeout(() => {
    el.classList.remove('active', 'fade-out');
    if (cb) cb();
  }, 950);
}

// ─── INTRO → LOGIN ───────────────────────────────────────────
window.addEventListener('load', () => {
  tryAutoplay();
  setTimeout(() => {
    hideScreen(introScreen, () => {
      showScreen(loginScreen);
      passwordInput.focus();
    });
  }, 3200);
});

// ─── LOGIN LOGIC ─────────────────────────────────────────────
function attemptUnlock() {
  const val = passwordInput.value.trim();
  if (val === PASSWORD) {
    unlockSuccess();
  } else {
    unlockError();
  }
}

function unlockError() {
  inputWrapper.classList.add('shake', 'error');
  errorMsg.classList.add('visible');
  passwordInput.value = '';
  setTimeout(() => {
    inputWrapper.classList.remove('shake', 'error');
  }, 600);
}

function unlockSuccess() {
  setMusicVolume(0.45);
  launchHeartBurst(document.querySelector('#login-screen'), 18);
  hideScreen(loginScreen, () => {
    showScreen(mainScreen);
    startHeartsRain();
    startTypewriter();
  });
}

unlockBtn.addEventListener('click', attemptUnlock);
passwordInput.addEventListener('keydown', e => { if (e.key === 'Enter') attemptUnlock(); });

// ─── HEART BURST (transition) ─────────────────────────────────
function launchHeartBurst(container, count) {
  const emojis = ['💕','💖','💗','💓','💞','❤️','💝'];
  for (let i = 0; i < count; i++) {
    const h = document.createElement('span');
    h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    h.style.cssText = `
      position:fixed;
      left:${Math.random()*100}vw;
      top:${Math.random()*100}vh;
      font-size:${Math.random()*1.5+0.8}rem;
      pointer-events:none;
      z-index:200;
      animation: floatUp ${Math.random()*2+1.5}s linear forwards;
      animation-delay:${Math.random()*0.5}s;
    `;
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 4000);
  }
}

// ─── HEARTS RAIN ─────────────────────────────────────────────
const HEART_EMOJIS = ['💕','💖','💗','💓','💞','❤️','💝','🌸','✨'];

function startHeartsRain() {
  function spawnHeart() {
    const h = document.createElement('span');
    h.className = 'floating-heart';
    h.textContent = HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)];
    const size = Math.random() * 1.2 + 0.7;
    const dur  = Math.random() * 8 + 7;
    h.style.cssText = `
      left:${Math.random()*100}vw;
      bottom:-30px;
      font-size:${size}rem;
      animation-duration:${dur}s;
    `;
    heartsRain.appendChild(h);
    setTimeout(() => h.remove(), dur * 1000 + 500);
  }
  heartsInterval = setInterval(spawnHeart, 600);
  for (let i = 0; i < 8; i++) setTimeout(spawnHeart, i * 220);
}

// ─── TYPEWRITER ──────────────────────────────────────────────
function startTypewriter() {
  const chars = STORY_TEXT.split('');
  let i = 0;
  let currentText = '';
  let baseSpeed = 38;

  function type() {
    if (i >= chars.length) {
      document.querySelector('.cursor-blink').style.display = 'none';
      setTimeout(() => showDecision(), 1200);
      return;
    }

    currentText += chars[i];
    typewriterEl.textContent = currentText;
    i++;

    // Check proposal moment
    if (!proposalMomentTriggered && currentText.includes(PROPOSAL_TRIGGER)) {
      proposalMomentTriggered = true;
      triggerProposalMoment();
    }

    // Slow down at special moment
    let delay = baseSpeed;
    if (proposalMomentTriggered && currentText.length > STORY_TEXT.indexOf(PROPOSAL_TRIGGER) + 5) {
      delay = baseSpeed * 1.35;
    }
    // Pause at newlines
    if (chars[i - 1] === '\n') delay += 260;

    typingTimeout = setTimeout(type, delay);
  }

  type();
}

// ─── PROPOSAL MOMENT ─────────────────────────────────────────
function triggerProposalMoment() {
  // Intensify background glow
  mainScreen.style.background =
    'radial-gradient(ellipse at center, #3d1025 0%, #1a0812 100%)';

  // Heartbeat effect on music
  setMusicVolume(0.55, 2000);

  // More hearts
  clearInterval(heartsInterval);
  heartsInterval = setInterval(() => {
    const emojis = ['💍','💕','💖','💗','💓'];
    const h = document.createElement('span');
    h.className = 'floating-heart';
    h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    const size = Math.random() * 1.8 + 0.9;
    const dur  = Math.random() * 6 + 6;
    h.style.cssText = `left:${Math.random()*100}vw;bottom:-30px;font-size:${size}rem;animation-duration:${dur}s;`;
    heartsRain.appendChild(h);
    setTimeout(() => h.remove(), dur * 1000 + 500);
  }, 320);

  // Pulse the text container
  typewriterEl.classList.add('proposal-moment');
}

// ─── SHOW DECISION ───────────────────────────────────────────
function showDecision() {
  decisionSect.classList.add('visible');
  // Scroll to decision smoothly
  setTimeout(() => {
    decisionSect.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 300);
}

// ─── DECISION BUTTONS ────────────────────────────────────────
let noCount = 0;

btnNo.addEventListener('click', () => {
  btnNo.classList.add('shake-btn');
  setTimeout(() => btnNo.classList.remove('shake-btn'), 500);
  noMsg.textContent = NO_MESSAGES[noCount % NO_MESSAGES.length];
  noCount++;
  launchHeartBurst(mainScreen, 6);
});

btnYes.addEventListener('click', () => {
  setMusicVolume(0.55, 1000);
  launchHeartBurst(document.body, 30);
  hideScreen(mainScreen, () => {
    clearInterval(heartsInterval);
    showScreen(finalScreen);
    startFireworks();
    setTimeout(() => intensiveHeartRain(), 400);
  });
});

// ─── INTENSIVE HEART RAIN (final screen) ─────────────────────
function intensiveHeartRain() {
  const container = document.querySelector('.final-content');
  setInterval(() => {
    const h = document.createElement('span');
    h.textContent = HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)];
    h.style.cssText = `
      position:fixed;
      left:${Math.random()*100}vw;
      bottom:-30px;
      font-size:${Math.random()*2+0.8}rem;
      pointer-events:none;
      z-index:3;
      animation: floatUp ${Math.random()*6+5}s linear forwards;
    `;
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 12000);
  }, 280);
}

// ─── FIREWORKS ───────────────────────────────────────────────
const fireworks = [];
const fwParticles = [];

function randomColor() {
  const colors = ['#f4a7b9','#e8d5f5','#ffd6c0','#fde8ee','#f9c6d0','#ffffff','#ffc0cb'];
  return colors[Math.floor(Math.random() * colors.length)];
}

function spawnFirework() {
  const x = Math.random() * fwCanvas.width;
  const y = Math.random() * fwCanvas.height * 0.6 + 50;
  const count = Math.floor(Math.random() * 30) + 20;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = Math.random() * 4 + 2;
    fwParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      color: randomColor(),
      r: Math.random() * 3 + 1,
      decay: Math.random() * 0.015 + 0.012,
      emoji: Math.random() > 0.7 ? HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)] : null
    });
  }
}

function animateFireworks() {
  fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
  for (let i = fwParticles.length - 1; i >= 0; i--) {
    const p = fwParticles[i];
    p.x  += p.vx;
    p.y  += p.vy;
    p.vy += 0.06; // gravity
    p.alpha -= p.decay;
    if (p.alpha <= 0) { fwParticles.splice(i, 1); continue; }
    fwCtx.globalAlpha = p.alpha;
    if (p.emoji) {
      fwCtx.font = `${p.r * 5}px serif`;
      fwCtx.fillText(p.emoji, p.x, p.y);
    } else {
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      fwCtx.fillStyle = p.color;
      fwCtx.fill();
    }
  }
  fwCtx.globalAlpha = 1;
  requestAnimationFrame(animateFireworks);
}

function startFireworks() {
  animateFireworks();
  spawnFirework();
  spawnFirework();
  spawnFirework();
  const fw = setInterval(() => {
    spawnFirework();
    if (Math.random() > 0.6) spawnFirework();
  }, 600);
  setTimeout(() => clearInterval(fw), 12000);
}
