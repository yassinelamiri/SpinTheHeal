const screens = document.querySelectorAll('.screen');
let current = 'home';
let forcedCoin = null;
let forcedWheel = null;
let forcedDice = null;
let forcedCard = null;
let forcedName = null;
let spinning = false;
let flipping = false;
let rotation = 0;
let names = ['', '', '', '', '', '', '', '', ''];
const colors = ['#dfc5a7', '#eee0ca', '#d0ad8c', '#ead8c2', '#cdb69f', '#d9bda1', '#f1e6d6', '#c6a181', '#e5cfb5'];
function showScreen(id) {
  current = id;
  screens.forEach(screen => screen.classList.toggle('active', screen.id === id));
  window.scrollTo(0, 0);
}
document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => showScreen(button.dataset.open)));
document.querySelectorAll('[data-back]').forEach(button => button.addEventListener('click', () => showScreen('home')));
document.querySelector('.brand').addEventListener('click', event => { event.preventDefault(); showScreen('home'); });

document.addEventListener('keydown', event => {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
  const editing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
  if (current === 'coin' && !editing) {
    if (event.key === 'Tab') { event.preventDefault(); forcedCoin = 'PILE'; }
    else if (event.key === '²' || event.code === 'Backquote' && event.key === '²') { event.preventDefault(); forcedCoin = 'FACE'; }
  } else if (current === 'wheel' && !editing && /^Numpad[1-9]$/.test(event.code)) {
    const number = Number(event.code.slice(-1));
    if (number <= getCount()) { event.preventDefault(); forcedWheel = number - 1; }
  } else if (!editing && /^Numpad[1-9]$/.test(event.code)) {
    const number = Number(event.code.slice(-1));
    if (current === 'dice' && number <= 6) { event.preventDefault(); forcedDice = number; }
    else if (current === 'cards') { event.preventDefault(); forcedCard = number; }
    else if (current === 'draw') { event.preventDefault(); forcedName = number - 1; }
  }
});
const flipButton = document.querySelector('#flipButton');
flipButton.addEventListener('click', () => {
  if (flipping) return;
  flipping = true;
  const outcome = forcedCoin || (Math.random() < .5 ? 'PILE' : 'FACE');
  forcedCoin = null;
  const coin = document.querySelector('#coinVisual');
  flipButton.disabled = true;
  coin.classList.add('flipping');
  document.querySelector('#coinResult').textContent = 'La pièce est lancée…';
  setTimeout(() => {
    coin.classList.remove('flipping');
    document.querySelector('#coinLabel').textContent = outcome;
    document.querySelector('#coinResult').textContent = `C’est ${outcome.toLowerCase()} !`;
    flipButton.disabled = false;
    flipping = false;
  }, 1400);
});
const countInput = document.querySelector('#count');
const list = document.querySelector('#optionList');
const canvas = document.querySelector('#wheelCanvas');
const ctx = canvas.getContext('2d');
function getCount() { return Math.max(1, Math.min(9, Number(countInput.value) || 1)); }
function drawWheel() {
  const count = getCount(), size = canvas.width, center = size / 2, radius = center - 8;
  ctx.clearRect(0, 0, size, size);
  for (let i = 0; i < count; i++) {
    const start = -Math.PI / 2 + i * 2 * Math.PI / count;
    const end = -Math.PI / 2 + (i + 1) * 2 * Math.PI / count;
    ctx.beginPath(); ctx.moveTo(center, center); ctx.arc(center, center, radius, start, end); ctx.closePath();
    ctx.fillStyle = colors[i]; ctx.fill(); ctx.strokeStyle = '#faf7f2'; ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); ctx.translate(center, center); ctx.rotate((start + end) / 2); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#71543e'; ctx.font = '600 23px "DM Sans", sans-serif';
    const label = `${i + 1}. ${names[i] || 'Choix ' + (i + 1)}`;
    ctx.fillText(label.length > 22 ? label.slice(0, 19) + '…' : label, radius * .64, 0, radius * .58);
    ctx.restore();
  }
}
function renderOptions() {
  countInput.value = getCount();
  if (forcedWheel !== null && forcedWheel >= getCount()) forcedWheel = null;
  list.innerHTML = '';
  for (let i = 0; i < getCount(); i++) {
    const row = document.createElement('div'); row.className = 'option-row';
    const number = document.createElement('span'); number.className = 'option-number'; number.style.background = colors[i]; number.textContent = i + 1;
    const input = document.createElement('input'); input.type = 'text'; input.placeholder = `Choix ${i + 1}`; input.value = names[i]; input.maxLength = 50; input.setAttribute('aria-label', `Nom de la case ${i + 1}`);
    input.addEventListener('input', () => { names[i] = input.value; drawWheel(); });
    row.append(number, input); list.append(row);
  }
  drawWheel();
}
function changeCount(delta) { if (spinning) return; countInput.value = Math.max(1, Math.min(9, getCount() + delta)); renderOptions(); }
document.querySelector('#minus').addEventListener('click', () => changeCount(-1));
document.querySelector('#plus').addEventListener('click', () => changeCount(1));
countInput.addEventListener('change', renderOptions);
const spinButton = document.querySelector('#spinButton');
spinButton.addEventListener('click', () => {
  if (spinning) return;
  spinning = true;
  const count = getCount();
  const selected = forcedWheel !== null && forcedWheel < count ? forcedWheel : Math.floor(Math.random() * count);
  forcedWheel = null;
  const arc = 360 / count;
  // Land inside the selected sector, with a little variation away from its edges.
  const target = (360 - (selected + .3 + Math.random() * .4) * arc) % 360;
  const currentAngle = ((rotation % 360) + 360) % 360;
  rotation += 360 * 5 + ((target - currentAngle + 360) % 360);
  canvas.style.transform = `rotate(${rotation}deg)`;
  spinButton.disabled = true; countInput.disabled = true;
  document.querySelectorAll('.option-row input, #minus, #plus').forEach(el => el.disabled = true);
  document.querySelector('#wheelResult').textContent = 'La roue tourne…';
  setTimeout(() => {
    document.querySelector('#wheelResult').textContent = `Résultat : ${selected + 1}. ${names[selected] || 'Choix ' + (selected + 1)} !`;
    spinButton.disabled = false; countInput.disabled = false;
    document.querySelectorAll('.option-row input, #minus, #plus').forEach(el => el.disabled = false);
    spinning = false;
  }, 4100);
});
renderOptions();

const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const diceButton = document.querySelector('#diceButton');
diceButton.addEventListener('click', () => {
  const result = forcedDice ?? (Math.floor(Math.random() * 6) + 1);
  forcedDice = null;
  const visual = document.querySelector('#diceVisual');
  diceButton.disabled = true; visual.classList.add('rolling');
  document.querySelector('#diceResult').textContent = 'Le dé roule…';
  const animation = setInterval(() => { visual.textContent = diceFaces[Math.floor(Math.random() * 6)]; }, 100);
  setTimeout(() => { clearInterval(animation); visual.classList.remove('rolling'); visual.textContent = diceFaces[result - 1]; visual.setAttribute('aria-label', `Dé : ${result}`); document.querySelector('#diceResult').textContent = `Résultat : ${result} !`; diceButton.disabled = false; }, 1200);
});
const cardButton = document.querySelector('#cardButton');
cardButton.addEventListener('click', () => {
  const suits = [{symbol:'♠', name:'pique'}, {symbol:'♥', name:'cœur'}, {symbol:'♦', name:'carreau'}, {symbol:'♣', name:'trèfle'}];
  const ranks = [{symbol:'A', name:'As'}, ...Array.from({length:9}, (_, i) => ({symbol:String(i + 2), name:String(i + 2)})), {symbol:'V', name:'Valet'}, {symbol:'D', name:'Dame'}, {symbol:'R', name:'Roi'}];
  const suit = suits[Math.floor(Math.random() * suits.length)];
  const rank = forcedCard !== null ? ranks[forcedCard - 1] : ranks[Math.floor(Math.random() * ranks.length)];
  forcedCard = null;
  const visual = document.querySelector('#cardVisual');
  visual.className = 'playing-card card-back rolling'; visual.textContent = '✳'; cardButton.disabled = true;
  document.querySelector('#cardResult').textContent = 'La carte est tirée…';
  setTimeout(() => { visual.className = 'playing-card' + (suit.symbol === '♥' || suit.symbol === '♦' ? ' red' : ''); visual.replaceChildren(); const r = document.createElement('span'); r.className = 'card-rank'; r.textContent = rank.symbol; const symbol = document.createElement('span'); symbol.textContent = suit.symbol; visual.append(r, symbol); visual.setAttribute('aria-label', `${rank.name} de ${suit.name}`); document.querySelector('#cardResult').textContent = `${rank.name} de ${suit.name} !`; cardButton.disabled = false; }, 900);
});
const drawButton = document.querySelector('#drawButton');
drawButton.addEventListener('click', () => {
  const input = document.querySelector('#participants');
  const participants = input.value.split('\n').map(name => name.trim()).filter(Boolean);
  const result = document.querySelector('#drawResult');
  if (!participants.length) { result.textContent = 'Ajoutez au moins un participant.'; return; }
  const selected = forcedName !== null && forcedName < participants.length ? forcedName : Math.floor(Math.random() * participants.length);
  forcedName = null; drawButton.disabled = true; input.disabled = true; result.textContent = 'Le tirage est en cours…';
  setTimeout(() => { result.textContent = `Le nom tiré : ${participants[selected]} !`; input.disabled = false; drawButton.disabled = false; }, 1000);
});

const settingsButton = document.querySelector('#settingsButton');
const settingsPanel = document.querySelector('#settingsPanel');
const themeSelect = document.querySelector('#themeSelect');
const languageSelect = document.querySelector('#languageSelect');
const otherLanguages = document.querySelector('#otherLanguages');
const translationStatus = document.querySelector('#translationStatus');
settingsButton.addEventListener('click', () => {
  settingsPanel.hidden = !settingsPanel.hidden;
  settingsButton.setAttribute('aria-expanded', String(!settingsPanel.hidden));
});
document.addEventListener('click', event => {
  if (!event.target.closest('.settings-wrap')) { settingsPanel.hidden = true; settingsButton.setAttribute('aria-expanded', 'false'); }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !settingsPanel.hidden) { settingsPanel.hidden = true; settingsButton.setAttribute('aria-expanded', 'false'); settingsButton.focus(); }
});
function setTheme(theme) { document.body.classList.toggle('dark', theme === 'dark'); themeSelect.value = theme; }
try { setTheme(localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'); } catch (_) { setTheme('light'); }
themeSelect.addEventListener('change', () => { setTheme(themeSelect.value); try { localStorage.setItem('theme', themeSelect.value); } catch (_) {} });
function applyLanguage(language) {
  if (language === 'other') { otherLanguages.hidden = false; translationStatus.textContent = ''; return; }
  otherLanguages.hidden = true;
  if (language === 'fr') {
    document.cookie = 'googtrans=; Max-Age=0; path=/';
    document.cookie = `googtrans=; Max-Age=0; path=/; domain=${location.hostname}`;
    location.reload();
    return;
  }
  const select = document.querySelector('.goog-te-combo');
  if (!select) { translationStatus.textContent = 'La traduction est indisponible. Vérifiez votre connexion et réessayez.'; return; }
  select.value = language;
  if (select.value !== language) { translationStatus.textContent = 'Cette langue n’est pas disponible actuellement.'; return; }
  translationStatus.textContent = '';
  select.dispatchEvent(new Event('change', { bubbles: true }));
}
languageSelect.addEventListener('change', () => applyLanguage(languageSelect.value));
const savedLanguage = document.cookie.match(/(?:^|;\s*)googtrans=\/fr\/([^;]+)/);
if (savedLanguage) {
  const selectedLanguage = decodeURIComponent(savedLanguage[1]);
  languageSelect.value = Array.from(languageSelect.options).some(option => option.value === selectedLanguage) ? selectedLanguage : 'other';
  otherLanguages.hidden = languageSelect.value !== 'other';
}
