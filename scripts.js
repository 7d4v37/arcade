const COLOR_VARS = {
  coral:     { fill: 'var(--coral)',     shadow: 'var(--coral-dark)' },
  sun:       { fill: 'var(--sun)',       shadow: 'var(--sun-dark)' },
  mint:      { fill: 'var(--mint)',      shadow: 'var(--mint-dark)' },
  sky:       { fill: 'var(--sky)',       shadow: 'var(--sky-dark)' },
  grape:     { fill: 'var(--grape)',     shadow: 'var(--grape-dark)' },
  tangerine: { fill: 'var(--tangerine)', shadow: 'var(--tangerine-dark)' },
  lime:      { fill: 'var(--lime)',      shadow: 'var(--lime-dark)' },
};

const homeBtn = document.getElementById('home-btn');
const screenEl = document.getElementById('screen');
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1600);
}

/* =========================================================
   GLOBAL MESSAGE BOX
   Shared across any game. Unlike showToast(), this puts up a
   full-screen overlay that blocks interaction with everything
   behind it and stays on screen until the player clicks one
   of the supplied buttons.

   Usage:
     const choice = await showMessageBox('Play again?', ['Yes', 'No']);
     // choice is the index into the buttonLabels array that was clicked

   message: string to display.
   buttonLabels: array of strings, one per button, left to right.
                 Defaults to ['OK'] if omitted/empty.
   Returns: a Promise that resolves with the index of the clicked button.
   ========================================================= */
function showMessageBox(message, buttonLabels) {
  return new Promise(resolve => {
    const labels = buttonLabels && buttonLabels.length ? buttonLabels : ['OK'];

    const overlay = document.createElement('div');
    overlay.className = 'msgbox-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    const box = document.createElement('div');
    box.className = 'msgbox-box';

    const msgEl = document.createElement('div');
    msgEl.className = 'msgbox-message';
    msgEl.textContent = message;
    box.appendChild(msgEl);

    const btnRow = document.createElement('div');
    btnRow.className = 'msgbox-btn-row';
    const buttonEls = [];
    labels.forEach((label, idx) => {
      const btn = document.createElement('button');
      btn.className = 'msgbox-btn';
      btn.textContent = label;
      btn.addEventListener('click', () => close(idx));
      btnRow.appendChild(btn);
      buttonEls.push(btn);
    });
    box.appendChild(btnRow);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    document.body.classList.add('msgbox-open');
    if (buttonEls[0]) buttonEls[0].focus();

    function close(idx) {
      document.body.classList.remove('msgbox-open');
      overlay.remove();
      resolve(idx);
    }
  });
}

function renderHub() {
  screenEl.innerHTML = '';
  homeBtn.hidden = false;
  const grid = document.createElement('div');
  grid.className = 'tile-grid';

  GAMES.forEach(game => {
    const tile = document.createElement('button');
    tile.className = 'tile' + (game.ready ? '' : ' locked');
    const c = COLOR_VARS[game.color];
    tile.style.setProperty('--tile-color', c.fill);
    tile.style.setProperty('--tile-shadow', c.shadow);
    tile.innerHTML = `<span class="icon">${game.icon}</span><span class="label">${game.name}</span>`;
    tile.addEventListener('click', () => {
      if (game.ready) {
        openGame(game);
      } else {
        showToast(`${game.name} is coming soon!`);
      }
    });
    grid.appendChild(tile);
  });

  screenEl.appendChild(grid);
}

let activeCleanup = null;

function openGame(game) {
  screenEl.innerHTML = '';

  const header = document.createElement('div');
  header.className = 'game-header';
  const backBtn = document.createElement('button');
  backBtn.className = 'back-btn';
  backBtn.textContent = '← Back';
  backBtn.addEventListener('click', () => {
    if (activeCleanup) { activeCleanup(); activeCleanup = null; }
    renderHub();
  });
  const title = document.createElement('div');
  title.className = 'game-title';
  title.textContent = game.name;
  homeBtn.hidden = true;
  header.appendChild(backBtn);
  header.appendChild(title);
  screenEl.appendChild(header);

  const container = document.createElement('div');
  screenEl.appendChild(container);

  activeCleanup = game.init(container) || null;
}
