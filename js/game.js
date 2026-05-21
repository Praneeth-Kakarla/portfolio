/* ============================================================
   game.js — Mission Journey Game Engine
   Linked from: index.html
   ============================================================ */

/* ═══════════════════════════════════════
   GAME STATE
   ═══════════════════════════════════════ */
const G = {
  xp: 0,
  lives: 3,
  items: { key: false, map: false, chip: false, badge: false },
  puzzles: { puz1: false, puz2: false },
  obstacles: { obs1: false, obs2: false },
  bossDown: false
};

const MAX_XP = 180;

/* ═══════════════════════════════════════
   START MISSION
   ═══════════════════════════════════════ */
document.getElementById('start-btn').addEventListener('click', function () {
  document.getElementById('mission-intro').classList.add('gone');
  document.getElementById('hud').classList.add('visible');
  notify('🚀 Mission Started', 'Scroll down to begin. Collect items, crack puzzles, survive obstacles!', 'good');
});

/* ═══════════════════════════════════════
   XP SYSTEM
   ═══════════════════════════════════════ */
function addXP(amount) {
  G.xp = Math.min(G.xp + amount, MAX_XP);
  document.getElementById('xp-num').textContent = G.xp;
  document.getElementById('xp-fill').style.width = Math.round((G.xp / MAX_XP) * 100) + '%';
}

/* ═══════════════════════════════════════
   LIVES SYSTEM
   ═══════════════════════════════════════ */
function loseLife() {
  if (G.lives <= 0) return;
  G.lives--;
  const hearts = ['❤❤❤', '❤❤', '❤', '💀'];
  document.getElementById('hud-lives').textContent = hearts[3 - G.lives];
}

/* ═══════════════════════════════════════
   NOTIFICATIONS
   ═══════════════════════════════════════ */
function notify(title, message, type) {
  const wrapper = document.getElementById('game-notif');
  const card = document.createElement('div');
  card.className = 'notif ' + (type || '');
  card.innerHTML = '<div class="nt">' + title + '</div>' + message;
  wrapper.appendChild(card);
  setTimeout(function () { card.remove(); }, 3200);
}

/* ═══════════════════════════════════════
   COLLECTIBLES
   ═══════════════════════════════════════ */
function collect(key, itemId, icon, name, message, xp) {
  if (G.items[key]) return;
  G.items[key] = true;
  document.getElementById('cl-' + key).classList.add('done');
  document.getElementById(itemId).classList.add('got');
  addXP(xp);
  notify(icon + ' ' + name + ' +' + xp + ' XP', message, 'good');
}

/* ═══════════════════════════════════════
   OBSTACLE CHALLENGES
   ═══════════════════════════════════════ */
function obstacle(btn, id, correct) {
  if (G.obstacles[id]) return;
  const box = document.getElementById(id);

  if (correct) {
    G.obstacles[id] = true;
    btn.classList.add('right');
    box.querySelectorAll('.obs-btn').forEach(function (b) { b.disabled = true; });
    addXP(20);
    notify('✓ Correct! +20 XP', 'You avoided the obstacle and passed through safely.', 'good');
  } else {
    btn.classList.add('wrong');
    loseLife();
    notify('✗ Wrong Path! -1 Life', 'You hit an obstacle! Lives remaining: ' + G.lives, 'danger');
    setTimeout(function () { btn.classList.remove('wrong'); }, 600);
  }
}

/* ═══════════════════════════════════════
   PUZZLE CHALLENGES
   ═══════════════════════════════════════ */
function puzzle(id, btn, correct) {
  const box = document.getElementById(id);
  if (box.classList.contains('cracked')) return;

  if (correct) {
    box.classList.add('cracked');
    btn.classList.add('right');
    box.querySelectorAll('.puz-opt').forEach(function (b) { b.disabled = true; });
    G.puzzles[id] = true;
    var xp = id === 'puz1' ? 40 : 50;
    addXP(xp);
    notify('🧩 Vault Cracked! +' + xp + ' XP', 'Puzzle solved. Area unlocked!', 'good');
  } else {
    btn.classList.add('wrong');
    loseLife();
    notify('✗ Wrong Answer! -1 Life', 'Incorrect. Lives remaining: ' + G.lives, 'danger');
    setTimeout(function () { btn.classList.remove('wrong'); }, 600);
  }
}

/* ═══════════════════════════════════════
   FINAL BOSS
   ═══════════════════════════════════════ */
function checkBoss() {
  if (G.bossDown) return;

  var ans = document.getElementById('boss-ans').value.trim();
  var fb  = document.getElementById('boss-fb');

  if (ans.length === 0) {
    fb.textContent = 'Say something — anything. There is no wrong answer.';
    fb.className = 'err';
    return;
  }

  G.bossDown = true;
  fb.textContent = '✓ "' + ans + '" — A worthy answer. Final boss defeated!';
  fb.className = 'ok';
  document.getElementById('boss-sub').disabled = true;
  addXP(50);
  notify('⚡ Boss Defeated! +50 XP', 'Your truth was heard. Generating victory screen…', 'good');
  setTimeout(showVictory, 1000);
}

/* Enter key support for boss input */
document.getElementById('boss-ans').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') checkBoss();
});

/* ═══════════════════════════════════════
   VICTORY SCREEN
   ═══════════════════════════════════════ */
function showVictory() {
  var v = document.getElementById('victory');
  v.classList.add('show');

  document.getElementById('vic-score').textContent =
    'Final Score: ' + G.xp + ' / ' + MAX_XP + ' XP';

  var badgeWrap = document.getElementById('vic-badges');
  var earned = [];

  if (G.items.key)              earned.push('🗝 Key Holder');
  if (G.items.map)              earned.push('🗺 Navigator');
  if (G.items.chip)             earned.push('💾 Code Extractor');
  if (G.items.badge)            earned.push('🏅 Badge Hunter');
  if (G.puzzles.puz1)           earned.push('🧩 Puzzle Cracker');
  if (G.puzzles.puz2)           earned.push('🔓 Vault Breaker');
  if (G.obstacles.obs1 && G.obstacles.obs2) earned.push('🛡 Obstacle Dodger');
  if (G.lives === 3)            earned.push('⚡ Flawless Run');
  if (G.lives > 0)              earned.push('❤ Survivor');
  if (G.xp >= MAX_XP)          earned.push('💯 Max XP');

  earned.forEach(function (badge) {
    var el = document.createElement('div');
    el.className = 'vic-badge';
    el.textContent = badge;
    badgeWrap.appendChild(el);
  });

  v.scrollIntoView({ behavior: 'smooth' });
}

/* ═══════════════════════════════════════
   SCROLL PROGRESS BAR
   ═══════════════════════════════════════ */
window.addEventListener('scroll', function () {
  var scrollTop = document.documentElement.scrollTop;
  var docHeight = document.documentElement.scrollHeight - window.innerHeight;
  var percent   = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  document.getElementById('scroll-progress').style.width = percent + '%';
});

/* ═══════════════════════════════════════
   SKILL BARS — ANIMATE ON SCROLL
   ═══════════════════════════════════════ */
var barObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.style.width = entry.target.dataset.w + '%';
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.bar-fill').forEach(function (bar) {
  barObserver.observe(bar);
});

/* ═══════════════════════════════════════
   HERO BLINKING CURSOR
   ═══════════════════════════════════════ */
var cursor = document.querySelector('.hero-pre span');
if (cursor) {
  setInterval(function () {
    cursor.style.opacity = cursor.style.opacity === '0' ? '1' : '0';
  }, 600);
}
