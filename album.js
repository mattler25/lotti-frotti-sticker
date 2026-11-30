'use strict';

const total = 24;
// The bonus stickers were shuffled once so each door has the same extra on every device.
const everydayStickers = [
  ['19', 'Ich bin stolz auf dich!'],
  ['20', 'Ich vermiss dich.'],
  ['12', 'Oh nein …'],
  ['07', 'Einen Moment!'],
  ['10', 'Erzähl weiter!'],
  ['11', 'Wie bitte?!'],
  ['06', 'Bin dabei!'],
  ['21', 'Ich bin für dich da.'],
  ['04', 'Kein Ding!'],
  ['09', 'Bis später!'],
  ['02', 'Danke!'],
  ['01', 'Alles klar!'],
  ['16', 'Heute ist mir alles zu viel.'],
  ['14', 'Wie peinlich.'],
  ['05', 'Nein, danke.'],
  ['13', 'Na klar …'],
  ['17', 'Geschafft!'],
  ['15', 'Ich kann nicht mehr 😂'],
  ['18', 'Ich drück dir die Daumen!'],
  ['22', 'Alles Gute!'],
  ['08', 'Gut angekommen!'],
  ['03', 'Sorry!'],
  ['23', 'Schick mir das!'],
];
const openingTimes = Array.from({ length: total }, (_, index) =>
  Date.parse('2026-12-' + String(index + 1).padStart(2, '0') + 'T00:00:00+01:00')
);
const simulation = new URLSearchParams(location.search).get('vorschau') === '24';
const now = () => simulation ? openingTimes[23] : Date.now();
const storageKey = 'frotti-lotti-opened-2026';
const first23 = () => new Set(Array.from({ length: 23 }, (_, index) => index + 1));

function readOpened() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return new Set(Array.isArray(saved) ? saved.filter((day) =>
      Number.isInteger(day) && day >= 1 && day <= total) : []);
  } catch {
    return new Set();
  }
}

let opened = simulation ? first23() : readOpened();
function remember(day) {
  if (!simulation) readOpened().forEach((previous) => opened.add(previous));
  opened.add(day);
  if (!simulation) {
    try {
      localStorage.setItem(storageKey, JSON.stringify([...opened]));
    } catch {
      // Opening remains available when browser storage is disabled.
    }
  }
}

const grid = document.querySelector('#grid');
const status = document.querySelector('#status');
const progress = document.querySelector('#progress');
const countdown = document.querySelector('#countdown');
const preview = document.querySelector('#preview');
const title = document.querySelector('#sticker-title');
const cardList = document.querySelector('#sticker-cards');
const gift = document.querySelector('#gift-opening');
const replay = document.querySelector('#reset-preview');
const sleigh = document.querySelector('#sleigh');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const secretMail = document.querySelector('#secret-mail');
const secretLetters = Array.from(secretMail.querySelectorAll('[data-after]'));
const mailLocked = document.querySelector('#mail-locked');
const mailToggle = document.querySelector('#mail-toggle');
const christmasTree = document.querySelector('#christmas-tree');
const christmasLetter = document.querySelector('#christmas-letter');
const christmasLetterTitle = document.querySelector('#christmas-letter-title');
const tileStates = [];
const tiles = openingTimes.map((_, index) => {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'tile';
  tile.addEventListener('click', () => showDoor(index + 1));
  grid.append(tile);
  return tile;
});

function stickerPath(id) {
  return 'stickers/' + String(id).padStart(2, '0') + '.png';
}

function makeCard(id, label) {
  const card = document.createElement('article');
  card.className = 'sticker-card';
  const picture = document.createElement('img');
  picture.src = stickerPath(id);
  picture.alt = label;
  picture.width = picture.height = 512;
  picture.loading = 'lazy';
  const name = document.createElement('p');
  name.textContent = label;
  const actions = document.createElement('div');
  actions.className = 'actions';
  const download = document.createElement('a');
  download.className = 'action';
  download.href = picture.src;
  download.download = 'frotti-lotti-' + String(id).padStart(2, '0') + '.png';
  download.textContent = 'PNG herunterladen';
  download.setAttribute('aria-label', label + ' als PNG herunterladen');
  actions.append(download);

  if (typeof navigator.canShare === 'function' && typeof navigator.share === 'function') {
    const share = document.createElement('button');
    share.type = 'button';
    share.className = 'action';
    share.textContent = 'Teilen / in Fotos sichern';
    share.hidden = true;
    let preparing = false;
    share.addEventListener('pointerenter', prepareShare, { once: true });
    picture.addEventListener('load', prepareShare, { once: true });
    if (picture.complete && picture.naturalWidth) prepareShare();
    async function prepareShare() {
      if (preparing) return;
      preparing = true;
      try {
        const response = await fetch(download.href);
        if (!response.ok) return;
        const file = new File([await response.blob()], download.download, { type: 'image/png' });
        if (!navigator.canShare({ files: [file] })) return;
        share.addEventListener('click', async () => {
          try {
            await navigator.share({ files: [file] });
          } catch (error) {
            if (error.name !== 'AbortError') {
              name.textContent = label + ' · Das Teilen-Menü war nicht verfügbar.';
            }
          }
        });
        share.hidden = false;
      } catch {
        // Download remains available.
      }
    }
    actions.append(share);
  }

  card.append(picture, name, actions);
  return card;
}

function holidayGreeting(day) {
  const greeting = document.createElement('div');
  greeting.className = 'holiday-greeting';
  const headline = document.createElement('strong');
  const message = document.createElement('p');
  if (day === 6) {
    headline.textContent = 'Fröhlichen Nikolaus, Maus!';
    message.textContent = 'Frotti und Lotti schicken dir liebe Nikolausgrüße. Schau mal, was sie dir in die Stiefel gesteckt haben!';
  } else {
    headline.textContent = 'Ho, ho, ho! Frohe Weihnachten, Maus!';
    message.textContent = 'Frotti und Lotti wünschen dir einen richtig schönen Heiligabend. Danke, dass du jeden Tag mit uns ein Türchen geöffnet hast. Zum Schluss haben wir noch acht Bonussticker für dich!';
  }
  greeting.append(headline, message);
  return greeting;
}

function makeBonusGallery() {
  const gallery = document.createElement('section');
  gallery.setAttribute('aria-labelledby', 'bonus-title');
  const heading = document.createElement('h3');
  heading.id = 'bonus-title';
  heading.textContent = '8 Bonus-Sticker';
  const thumbnails = document.createElement('div');
  thumbnails.className = 'bonus-grid';
  const detail = document.createElement('div');
  detail.id = 'bonus-detail';
  detail.className = 'bonus-detail';
  detail.hidden = true;
  let selected;

  for (let bonus = 1; bonus <= 8; bonus++) {
    const id = '24.' + bonus;
    const label = 'Bonus ' + bonus;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'bonus-tile';
    tile.setAttribute('aria-controls', detail.id);
    tile.setAttribute('aria-expanded', 'false');
    const thumbnail = document.createElement('img');
    thumbnail.src = stickerPath(id);
    thumbnail.alt = '';
    thumbnail.width = thumbnail.height = 128;
    thumbnail.loading = 'lazy';
    const name = document.createElement('span');
    name.textContent = label;
    tile.append(thumbnail, name);
    tile.addEventListener('click', () => {
      if (selected === tile) {
        detail.hidden = true;
        detail.replaceChildren();
        tile.setAttribute('aria-expanded', 'false');
        selected = undefined;
        return;
      }
      if (selected) selected.setAttribute('aria-expanded', 'false');
      selected = tile;
      tile.setAttribute('aria-expanded', 'true');
      detail.replaceChildren(makeCard(id, label));
      detail.hidden = false;
      detail.scrollIntoView({ block: 'nearest' });
    });
    thumbnails.append(tile);
  }
  gallery.append(heading, thumbnails, detail);
  return gallery;
}

let animationTimer;
function setMailExpanded(expanded) {
  secretMail.dataset.expanded = String(expanded);
  mailToggle.setAttribute('aria-expanded', String(expanded));
}

mailToggle.addEventListener('click', () => setMailExpanded(secretMail.dataset.expanded !== 'true'));

function jumpToLetter(label, summary, celebrate = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'action';
  button.textContent = label;
  button.addEventListener('click', () => {
    preview.close();
    if (summary !== christmasLetterTitle) setMailExpanded(true);
    summary.focus();
    if (celebrate) christmasTree.classList.add('is-celebrating');
  });
  return button;
}

function showDoor(day) {
  if (now() < openingTimes[day - 1] || preview.open) return;
  const firstOpen = !opened.has(day);
  remember(day);
  render();
  title.textContent = day === 24 ? 'Frohe Weihnachten!' : 'Türchen ' + day;
  const cards = [makeCard(day, day === 24 ? 'Weihnachtssticker' : 'Sticker ' + day)];
  if (day === 6 || day === 24) cards.unshift(holidayGreeting(day));
  if (day === 24) {
    cards.splice(1, 0, jumpToLetter('Zum Weihnachtsbrief am Baum', christmasLetterTitle, firstOpen));
    cards.push(makeBonusGallery());
  } else {
    const [id, label] = everydayStickers[day - 1];
    cards.push(makeCard('alltag-' + id, 'Extra-Sticker · ' + label));
    if (firstOpen) {
      const newLetter = secretLetters.find((letter) => Number(letter.dataset.after) === progress.value);
      if (newLetter) cards.unshift(jumpToLetter('Lotti hat dir einen Brief geschrieben!', newLetter.querySelector('summary')));
    }
  }
  const animate = firstOpen && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  cardList.replaceChildren(...cards);
  cardList.hidden = animate;
  gift.hidden = !animate;
  preview.showModal();
  preview.scrollTop = 0;
  if (animate) {
    animationTimer = setTimeout(() => {
      gift.hidden = true;
      cardList.hidden = false;
    }, 950);
  }
}

preview.addEventListener('close', () => {
  clearTimeout(animationTimer);
  gift.hidden = true;
});

function formatCountdown(milliseconds) {
  const seconds = Math.ceil(milliseconds / 1000);
  const days = Math.floor(seconds / 86400);
  const parts = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return (days ? days + (days === 1 ? ' Tag · ' : ' Tage · ') : '') +
    parts.map((value) => String(value).padStart(2, '0')).join(':');
}

function render() {
  const time = now();
  const next = openingTimes.findIndex((opening) => opening > time);
  const available = next === -1 ? total : next;
  const today = time < openingTimes[total - 1] + 86400000 ? available : 0;
  const unwrapped = [...opened].filter((day) => day <= available).length;
  const message = unwrapped + ' von 24 ausgepackt · ' + (available < total
    ? 'Türchen ' + (available + 1) + ' öffnet am ' + (available + 1) + '. Dezember um 00:00 Uhr deutscher Zeit.'
    : unwrapped === total ? 'Dein Album ist komplett!' : 'Alle Türchen sind freigeschaltet.');
  progress.value = unwrapped;
  if (status.textContent !== message) status.textContent = message;
  countdown.hidden = available === total;
  if (available < total) countdown.textContent = formatCountdown(openingTimes[available] - time);
  secretMail.hidden = unwrapped < 4;
  mailToggle.hidden = secretMail.hidden;
  mailLocked.hidden = !secretMail.hidden;
  secretLetters.forEach((letter) => { letter.hidden = unwrapped < Number(letter.dataset.after); });
  const christmas = available === total && opened.has(total);
  christmasLetter.hidden = !christmas;
  if (christmas && !('lit' in christmasTree.dataset)) christmasTree.dataset.lit = '';
  if (!christmas && 'lit' in christmasTree.dataset) {
    delete christmasTree.dataset.lit;
    christmasTree.classList.remove('is-celebrating');
    christmasLetter.open = false;
  }

  tiles.forEach((tile, index) => {
    const day = index + 1;
    const state = day > available ? 'locked' : opened.has(day) ? 'opened' : 'ready';
    const highlighted = day === today && state === 'ready';
    if ((tile.dataset.today === 'true') !== highlighted) tile.dataset.today = String(highlighted);
    if (tileStates[index] === state) return;
    tileStates[index] = state;
    tile.dataset.state = state;
    tile.disabled = state === 'locked';
    const symbol = document.createElement(state === 'opened' ? 'img' : 'span');
    symbol.className = 'symbol';
    symbol.setAttribute('aria-hidden', 'true');
    if (state === 'opened') {
      symbol.src = stickerPath(day);
      symbol.alt = '';
      symbol.loading = 'lazy';
    } else {
      symbol.textContent = state === 'ready' ? '🎁' : '🔒';
    }
    const number = document.createElement('b');
    number.textContent = day;
    const label = document.createElement('small');
    label.textContent = state === 'opened' ? 'Geöffnet' : state === 'ready' ? 'Auspacken' : 'Geschlossen';
    tile.replaceChildren(symbol, number, label);
    tile.setAttribute('aria-label', 'Türchen ' + day + ' · ' + label.textContent);
  });
}

if (simulation) {
  document.querySelector('#preview-notice').hidden = false;
  replay.addEventListener('click', () => {
    opened = first23();
    render();
    tiles[23].focus();
  });
} else {
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) {
      opened = readOpened();
      render();
    }
  });
}
render();
window.addEventListener('pageshow', render);
document.addEventListener('visibilitychange', render);
setInterval(render, 250);

const flightPaths = [
  ['right', 12, 14, 10],
  ['left', 24, 20, 23],
  ['right', 55, 35, 12],
  ['left', 11, 30, 50],
  ['right', 14, 37, 55],
  ['left', 55, 36, 13],
];
let lastFlight = -1;

function flySleigh() {
  if (document.hidden || preview.open || reducedMotion.matches || !sleigh.hidden) return;
  const options = flightPaths.filter((_, index) => index !== lastFlight);
  const path = options[Math.floor(Math.random() * options.length)];
  lastFlight = flightPaths.indexOf(path);
  const [direction, start, middle, end] = path;
  sleigh.dataset.direction = direction;
  sleigh.style.setProperty('--start-y', start + 'vh');
  sleigh.style.setProperty('--mid-y', middle + 'vh');
  sleigh.style.setProperty('--end-y', end + 'vh');
  const duration = 6 + Math.random() * 2;
  sleigh.style.setProperty('--flight-duration', duration + 's');
  sleigh.hidden = false;
  if (Math.random() < .48) setTimeout(dropSnowball, duration * 560);
}

function scheduleFlight(minimum, variation) {
  setTimeout(() => {
    flySleigh();
    scheduleFlight(17000, 19000);
  }, minimum + Math.random() * variation);
}

function finishFlight(event) {
  if (event.target === sleigh && event.animationName === 'fly-sleigh') {
    sleigh.hidden = true;
  }
}

sleigh.addEventListener('animationend', finishFlight);
sleigh.addEventListener('animationcancel', finishFlight);

const mascots = document.querySelector('#mascots');
mascots.addEventListener('click', () => mascots.classList.add('is-hopping'));
mascots.addEventListener('animationend', (event) => {
  if (event.animationName === 'mascot-spark') mascots.classList.remove('is-hopping');
});

const snowballScene = document.querySelector('#snowball-scene');
const snowball = document.querySelector('#snowball');
const snowballMessage = document.querySelector('#snowball-message');
let snowballTimer;
let returnFocus;

function dismissSnowball() {
  if (document.activeElement === snowball) returnFocus?.focus();
  snowballScene.hidden = true;
  snowballScene.classList.remove('is-bursting');
  snowball.hidden = false;
}

function waitForSnowballExpiry() {
  if (document.activeElement === snowball) {
    snowballTimer = setTimeout(waitForSnowballExpiry, 3000);
  } else {
    dismissSnowball();
  }
}

function dropSnowball() {
  if (sleigh.hidden || document.hidden || preview.open || reducedMotion.matches || !snowballScene.hidden) return;
  const bounds = sleigh.getBoundingClientRect();
  const leftward = sleigh.dataset.direction === 'left';
  const sourceX = bounds.left + bounds.width * (leftward ? .72 : .28);
  const sourceY = bounds.top + bounds.height * .54;
  const left = Math.max(10, Math.min(innerWidth - 70, sourceX + (leftward ? 10 : -65)));
  const top = Math.max(12, Math.min(innerHeight - 72, sourceY + 112));
  snowballScene.style.setProperty('--landing-x', left + 'px');
  snowballScene.style.setProperty('--landing-y', top + 'px');
  snowballScene.style.setProperty('--drop-x', sourceX - left - 28 + 'px');
  snowballScene.style.setProperty('--drop-y', sourceY - top - 28 + 'px');
  returnFocus = document.activeElement;
  snowballMessage.textContent = 'Lotti hat einen Schneeball fallen lassen.';
  snowballScene.hidden = false;
  snowballTimer = setTimeout(waitForSnowballExpiry, 9500);
}

snowball.addEventListener('click', () => {
  clearTimeout(snowballTimer);
  if (document.activeElement === snowball) returnFocus?.focus();
  snowball.hidden = true;
  snowballScene.classList.add('is-bursting');
  snowballMessage.textContent = 'Platsch! Frotti guckt erschrocken aus dem Schnee.';
  snowballTimer = setTimeout(dismissSnowball, 1450);
});
scheduleFlight(5000, 6500);
