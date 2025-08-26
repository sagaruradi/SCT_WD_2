const display = document.getElementById('display');
const startStopBtn = document.getElementById('startStop');
const lapBtn = document.getElementById('lapBtn');
const resetBtn = document.getElementById('resetBtn');
const lapsList = document.getElementById('lapsList');

let startTime = 0;
let elapsedBefore = 0;
let rafId = null;
let running = false;
let lastLapTotal = 0;
let lapCounter = 0;

function formatTime(ms) {
  const totalMs = Math.floor(ms);
  const hours = Math.floor(totalMs / 3600000);
  const minutes = Math.floor((totalMs % 3600000) / 60000);
  const seconds = Math.floor((totalMs % 60000) / 1000);
  const milliseconds = totalMs % 1000;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  const mmm = String(milliseconds).padStart(3, '0');

  return hours > 0 ? `${hh}:${mm}:${ss}.${mmm}` : `${mm}:${ss}.${mmm}`;
}

function update() {
  const now = performance.now();
  const elapsed = elapsedBefore + (now - startTime);
  display.textContent = formatTime(elapsed);
  rafId = requestAnimationFrame(update);
}

function start() {
  startTime = performance.now();
  rafId = requestAnimationFrame(update);
  running = true;
  startStopBtn.textContent = 'Pause';
  startStopBtn.classList.add('running');
  startStopBtn.setAttribute('aria-pressed', 'true');
  lapBtn.disabled = false;
  resetBtn.disabled = false;
}

function pause() {
  if (rafId) cancelAnimationFrame(rafId);
  const now = performance.now();
  elapsedBefore += now - startTime;
  running = false;
  startStopBtn.textContent = 'Start';
  startStopBtn.classList.remove('running');
  startStopBtn.setAttribute('aria-pressed', 'false');
  lapBtn.disabled = true;
}

function reset() {
  if (rafId) cancelAnimationFrame(rafId);
  running = false;
  startTime = 0;
  elapsedBefore = 0;
  lastLapTotal = 0;
  lapCounter = 0;
  display.textContent = formatTime(0);
  startStopBtn.textContent = 'Start';
  startStopBtn.classList.remove('running');
  startStopBtn.setAttribute('aria-pressed', 'false');
  lapBtn.disabled = true;
  resetBtn.disabled = true;
  lapsList.innerHTML = '';
}

function recordLap() {
  if (!running) return;
  const now = performance.now();
  const total = elapsedBefore + (now - startTime);
  const lapTime = total - lastLapTotal;
  lapCounter += 1;
  lastLapTotal = total;

  const li = document.createElement('li');
  li.innerHTML = `
    <span class="lap-num">Lap ${lapCounter}</span>
    <span class="lap-time">${formatTime(lapTime)}</span>
    <span class="total-time">${formatTime(total)}</span>
  `;

  if (lapsList.firstChild) lapsList.insertBefore(li, lapsList.firstChild);
  else lapsList.appendChild(li);
}

startStopBtn.addEventListener('click', () => {
  if (!running) start();
  else pause();
});

lapBtn.addEventListener('click', recordLap);
resetBtn.addEventListener('click', reset);

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    startStopBtn.click();
  }
  if (e.key.toLowerCase() === 'l') {
    lapBtn.click();
  }
  if (e.key.toLowerCase() === 'r') {
    resetBtn.click();
  }
});

reset();
