/* ============================================================
   FRIENDSHIP CALCULATOR — script.js
   Logic: deterministic hash → consistent percentage per name pair
   ============================================================ */

// ---------- DOM References ----------
const name1Input    = document.getElementById('name1');
const name2Input    = document.getElementById('name2');
const calculateBtn  = document.getElementById('calculateBtn');
const resetBtn      = document.getElementById('resetBtn');
const resultPanel   = document.getElementById('resultPanel');
const resultEmoji   = document.getElementById('resultEmoji');
const percentageNum = document.getElementById('percentageNum');
const progressFill  = document.getElementById('progressFill');
const progressGlow  = document.getElementById('progressGlow');
const progressTrack = document.getElementById('progressTrack');
const resultMessage = document.getElementById('resultMessage');
const resultNames   = document.getElementById('resultNames');
const err1          = document.getElementById('err1');
const err2          = document.getElementById('err2');
const heartsBg      = document.getElementById('heartsBg');

// ---------- Friendship Tiers ----------
const tiers = [
  { max: 20,  emoji: '😅', message: "Better as strangers 😅",      color: '#a0aec0' },
  { max: 40,  emoji: '🤝', message: "Could be friends 🤝",          color: '#f6ad55' },
  { max: 60,  emoji: '😊', message: "Good friendship 😊",           color: '#68d391' },
  { max: 80,  emoji: '😍', message: "Great friends 😍",             color: '#76e4f7' },
  { max: 100, emoji: '❤️', message: "Best Friends Forever ❤️",      color: '#fc8181' },
];

// ---------- Deterministic Hash Function ----------
/**
 * Generates a consistent integer 0–99 from two strings.
 * Same input always → same result (no randomness).
 * Names are normalised (trimmed, lowercased, sorted) so
 * "Alice & Bob" === "Bob & Alice".
 */
function hashNames(a, b) {
  // Normalise: lowercase, trim whitespace, then sort alphabetically
  // so order doesn't matter.
  const sorted = [a.trim().toLowerCase(), b.trim().toLowerCase()].sort();
  const combined = sorted[0] + '💖' + sorted[1];

  // Simple but effective djb2-style hash
  let hash = 5381;
  for (let i = 0; i < combined.length; i++) {
    // Bitwise shift + add (standard djb2)
    hash = ((hash << 5) + hash) + combined.charCodeAt(i);
    hash |= 0; // Force 32-bit integer
  }

  // Map to 0–100 (inclusive)
  return Math.abs(hash) % 101;
}

// ---------- Tier Lookup ----------
function getTier(percentage) {
  return tiers.find(t => percentage <= t.max) || tiers[tiers.length - 1];
}

// ---------- Validation ----------
function validate() {
  let valid = true;

  if (!name1Input.value.trim()) {
    showError(name1Input, err1, "Please enter your name!");
    valid = false;
  } else {
    clearError(name1Input, err1);
  }

  if (!name2Input.value.trim()) {
    showError(name2Input, err2, "Please enter your friend's name!");
    valid = false;
  } else {
    clearError(name2Input, err2);
  }

  return valid;
}

function showError(input, errEl, msg) {
  input.classList.add('invalid');
  errEl.textContent = msg;
  // Shake animation
  input.animate([
    { transform: 'translateX(0)'   },
    { transform: 'translateX(-8px)' },
    { transform: 'translateX(8px)'  },
    { transform: 'translateX(-5px)' },
    { transform: 'translateX(0)'   },
  ], { duration: 350, easing: 'ease-out' });
}

function clearError(input, errEl) {
  input.classList.remove('invalid');
  errEl.textContent = '';
}

// ---------- Animated Counter ----------
/**
 * Animates the percentage number from 0 to target over ~1.2s.
 */
function animateCounter(target) {
  const duration = 1200; // ms
  const start    = performance.now();
  const from     = 0;

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    const current  = Math.round(from + (target - from) * eased);

    percentageNum.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      percentageNum.textContent = target; // Ensure exact final value
    }
  }

  requestAnimationFrame(step);
}

// ---------- Main Calculate Logic ----------
function calculate() {
  if (!validate()) return;

  const n1         = name1Input.value.trim();
  const n2         = name2Input.value.trim();
  const percentage = hashNames(n1, n2);
  const tier       = getTier(percentage);

  // --- Reveal result panel ---
  resultPanel.classList.add('visible');

  // --- Update emoji (re-trigger animation by cloning) ---
  resultEmoji.textContent = '';
  setTimeout(() => { resultEmoji.textContent = tier.emoji; }, 50);

  // --- Animate counter ---
  animateCounter(percentage);

  // --- Animate progress bar ---
  // Small delay so CSS transition fires after panel is visible
  setTimeout(() => {
    progressFill.style.width = percentage + '%';
    progressGlow.style.left  = percentage + '%';
    progressTrack.setAttribute('aria-valuenow', percentage);
  }, 80);

  // --- Result text ---
  resultMessage.textContent = tier.message;
  resultNames.textContent   = `${n1} & ${n2}`;

  // --- Tint percentage number with tier colour ---
  percentageNum.style.color = tier.color;

  // --- Burst extra hearts on high scores ---
  if (percentage >= 80) burstHearts(6);
}

// ---------- Reset ----------
function resetAll() {
  // Clear inputs & errors
  name1Input.value = '';
  name2Input.value = '';
  clearError(name1Input, err1);
  clearError(name2Input, err2);

  // Hide result panel
  resultPanel.classList.remove('visible');

  // Reset internals
  percentageNum.textContent = '0';
  percentageNum.style.color  = '';
  progressFill.style.width   = '0%';
  progressGlow.style.left    = '0%';
  progressTrack.setAttribute('aria-valuenow', 0);

  // Focus first input
  name1Input.focus();
}

// ---------- Floating Hearts Background ----------
const HEART_CHARS = ['❤️','💕','💖','💗','💓','💞','💝','🩷'];

/**
 * Creates and appends a single floating heart element.
 */
function spawnHeart() {
  const el       = document.createElement('span');
  el.className   = 'heart';
  el.textContent = HEART_CHARS[Math.floor(Math.random() * HEART_CHARS.length)];
  el.style.setProperty('--size',     (Math.random() * 20 + 14) + 'px');
  el.style.setProperty('--duration', (Math.random() * 10 + 8)  + 's');
  el.style.setProperty('--delay',    (Math.random() * 6)        + 's');
  el.style.left = Math.random() * 100 + 'vw';
  heartsBg.appendChild(el);

  // Remove after longest possible animation to avoid DOM bloat
  setTimeout(() => el.remove(), 20000);
}

/**
 * Burst extra hearts (used on high friendship scores).
 */
function burstHearts(count) {
  for (let i = 0; i < count; i++) {
    setTimeout(spawnHeart, i * 120);
  }
}

// Continuously spawn ambient hearts
function startAmbientHearts() {
  spawnHeart(); // Spawn immediately
  setInterval(spawnHeart, 1800);
}

// ---------- Event Listeners ----------
calculateBtn.addEventListener('click', calculate);
resetBtn.addEventListener('click', resetAll);

// Clear errors on typing
name1Input.addEventListener('input', () => clearError(name1Input, err1));
name2Input.addEventListener('input', () => clearError(name2Input, err2));

// Press Enter to calculate from either input
[name1Input, name2Input].forEach(input => {
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') calculate();
  });
});

// ---------- Init ----------
startAmbientHearts();
name1Input.focus();