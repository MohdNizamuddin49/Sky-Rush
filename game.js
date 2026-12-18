const frame = document.querySelector('.game-frame');
const bird = document.getElementById('bird');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const overlay = document.getElementById('overlay');
const titleEl = document.getElementById('overlay-title');
const textEl = document.getElementById('overlay-text');
const playButton = document.getElementById('play-button');
const flash = document.getElementById('flash');

let state = 'ready';
let birdY = 0, velocity = 0, score = 0, pipes = [], lastPipe = 0;
const gravity = 0.42, flapPower = -7.2, pipeSpeed = 2.7, gapSize = 155;
let best = 0;
const frameHeight = () => frame.clientHeight;
const birdX = () => frame.clientWidth * 0.30;
const birdSize = { w: 42, h: 34 };

function reset() {
  pipes.forEach(p => { p.top.remove(); p.bottom.remove(); });
  pipes = [];
  birdY = frameHeight() * 0.46;
  velocity = 0; score = 0; lastPipe = 0;
  scoreEl.textContent = score;
  bird.style.top = birdY + 'px';
  bird.style.left = birdX() + 'px';
  bird.style.transform = 'rotate(-4deg)';
  state = 'playing';
  overlay.classList.add('hidden');
  flash.style.opacity = 0;
  spawnPipe(frame.clientWidth + 40);
}
function spawnPipe(x) {
  const h = frameHeight(), ground = 58;
  const gapCenter = 145 + Math.random() * (h - ground - 290);
  const topHeight = gapCenter - gapSize / 2;
  const bottomY = gapCenter + gapSize / 2;
  const top = document.createElement('div');
  const bottom = document.createElement('div');
  top.className = 'pipe top'; bottom.className = 'pipe bottom';
  top.style.left = bottom.style.left = x + 'px';
  top.style.top = '0px'; top.style.height = topHeight + 'px';
  bottom.style.top = bottomY + 'px'; bottom.style.height = (h - ground - bottomY) + 'px';
  frame.append(top, bottom);
  pipes.push({ x, topHeight, bottomY, top, bottom, passed: false });
}
function flap() {
  if (state === 'ready') reset();
  if (state === 'playing') {
    velocity = flapPower;
    bird.style.transform = 'rotate(-18deg)';
  } else if (state === 'over') reset();
}
function gameOver() {
  if (state !== 'playing') return;
  state = 'over';
  flash.style.opacity = '.16';
  setTimeout(() => flash.style.opacity = '0', 100);
  titleEl.textContent = 'FLIGHT OVER';
  textEl.innerHTML = `You scored <strong>${score}</strong> point${score === 1 ? '' : 's'}.<br />Ready for another try?`;
  playButton.innerHTML = 'TRY AGAIN <b>↻</b>';
  overlay.classList.remove('hidden');
}
function update() {
  if (state !== 'playing') return;
  const h = frameHeight(), w = frame.clientWidth;
  velocity += gravity;
  birdY += velocity;
  bird.style.top = birdY + 'px';
  bird.style.transform = `rotate(${Math.min(65, velocity * 5)}deg)`;
  if (birdY < 0 || birdY + birdSize.h > h - 58) return gameOver();

  pipes.forEach(p => {
    p.x -= pipeSpeed;
    p.top.style.left = p.bottom.style.left = p.x + 'px';
    if (!p.passed && p.x + 64 < birdX()) {
      p.passed = true; score++; scoreEl.textContent = score;
    }
    const bx1 = birdX() + 5, bx2 = birdX() + birdSize.w - 5;
    const py1 = birdY + 4, py2 = birdY + birdSize.h - 4;
    const pipeLeft = p.x, pipeRight = p.x + 64;
    const overlapX = bx2 > pipeLeft && bx1 < pipeRight;
    const outsideGap = py1 < p.topHeight || py2 > p.bottomY;
    if (overlapX && outsideGap) gameOver();
  });
  pipes = pipes.filter(p => {
    if (p.x < -90) { p.top.remove(); p.bottom.remove(); return false; }
    return true;
  });
  if (pipes.length && pipes[pipes.length - 1].x < w - 220) spawnPipe(w + 30);
}
function loop() { update(); requestAnimationFrame(loop); }
playButton.addEventListener('click', reset);
frame.addEventListener('pointerdown', e => { if (e.target === playButton) return; if (state !== 'ready' && state !== 'over') flap(); });
window.addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); flap(); }
  if (e.code === 'Enter' && state !== 'playing') reset();
});
bestEl.textContent = 'BEST 0';
birdY = frameHeight() * .46;
bird.style.top = birdY + 'px';
bird.style.left = birdX() + 'px';
loop();
