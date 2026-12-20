'use strict';

const byId = (id) => document.getElementById(id);
const panel = byId('plates');
const gallery = byId('gallery');
const filters = byId('filters');
const apply = byId('apply');
const artwork = new Image(256, 128);
artwork.alt = '';
artwork.hidden = true;
byId('sample').prepend(artwork);
const registration = byId('registration');
const statusLine = byId('state');
const errorBox = byId('error');
let active = null;

function localizeMenu(locale, strings) {
    document.documentElement.lang = locale;
    document.title = strings.title;
    byId('title').textContent = strings.title;
    byId('cancelLabel').textContent = strings.cancel;
    apply.textContent = strings.apply;
    for (const id of ['close', 'previous', 'next', 'filters', 'gallery']) {
        byId(id).setAttribute('aria-label', strings[id]);
    }
}

async function post(state, action, index) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
        const resource = window.GetParentResourceName();
        const response = await fetch(`https://${resource}/plate${action}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify({ session: state.session, index }),
            signal: controller.signal
        });
        if (!response.ok) throw new Error('No response');
        return await response.json();
    } catch {
        return { ok: false, offline: true, error: state.strings.offline };
    } finally {
        clearTimeout(timer);
    }
}

function hide(state) {
    if (state !== active) return;
    clearInterval(state.heartbeat);
    active = null;
    panel.close();
    gallery.replaceChildren();
    filters.replaceChildren();
    registration.replaceChildren();
    artwork.hidden = true;
    artwork.removeAttribute('src');
}

function showError(message = '') {
    errorBox.textContent = message;
    errorBox.hidden = !message;
    byId('original').hidden = Boolean(message);
}

// Original single-stroke lettering for the menu. Each character is drawn
// around x = 10, with 51 units between the top and bottom stroke centers.
const plateGlyphs = {
    '0': 'M1.5 9 A8.5 9 0 0 1 18.5 9 V42 A8.5 9 0 0 1 1.5 42 Z',
    '1': 'M4 3.5 L10 0 V51 M5 4 H10 M0 51 H20',
    '2': 'M2 4 Q5 0 10 0 C16 0 19 5 18.5 12 C18 20 13 24 9 31 L2 44 Q1 46 1 48 V51 H19',
    '3': 'M2 4 Q5 0 10 0 Q18.5 0 18.5 10 V15 Q18.5 24 9 24 H7 M9 24 Q19 24 19 34 V41 Q19 51 10 51 Q3 51 1 43',
    '4': 'M12 0 L2 37 Q1 41 1 45 H19 M16 36 V51',
    '5': 'M18 0 H2 V23 Q5 20 10 20 Q19 20 19 30 V41 Q19 51 10 51 Q3 51 1 43',
    '6': 'M17 0 C9 10 1.5 24 1.5 34 V42 A8.5 9 0 0 0 18.5 42 V34 A8.5 9 0 0 0 1.5 34',
    '7': 'M1 0 H19 C19 9 13 18 11 28 Q9 36 9 51',
    '8': 'M10 24 Q2 24 2 14 V9 A8 9 0 0 1 18 9 V14 Q18 24 10 24 Q1 24 1 35 V41 A9 10 0 0 0 19 41 V35 Q19 24 10 24 Z',
    '9': 'M3 51 C11 41 18.5 28 18.5 17 V9 A8.5 9 0 0 0 1.5 9 V17 A8.5 9 0 0 0 18.5 17',
    A: 'M1 51 L8.5 0 H11.5 L19 51 M3.3 36 H16.7',
    B: 'M1.5 51 V0 H9 Q18 0 18 10 V15 Q18 24 9 24 H1.5 M9 24 Q19 24 19 35 V41 Q19 51 9 51 H1.5',
    C: 'M19 9 Q17.5 0 10 0 Q1.5 0 1.5 11 V40 Q1.5 51 10 51 Q17.5 51 19 42',
    D: 'M1.5 0 H8 Q18.5 0 18.5 13 V38 Q18.5 51 8 51 H1.5 Z',
    E: 'M19 0 H2 V51 H19 M2 24 H15',
    F: 'M2 51 V0 H19 M2 24 H15',
    G: 'M19 9 Q17.5 0 10 0 Q1.5 0 1.5 11 V40 Q1.5 51 10 51 Q19 51 19 41 V27 H11',
    H: 'M1.5 0 V51 M18.5 0 V51 M1.5 25 H18.5',
    I: 'M2 0 H18 M10 0 V51 M2 51 H18',
    J: 'M18 0 V40 C18 54 3 55 1 42',
    K: 'M1.5 0 V51 M19 0 L1.5 29 M8 18 L19 51',
    L: 'M2 0 V51 H19',
    M: 'M1 51 V0 L10 27 L19 0 V51',
    N: 'M1.5 51 V0 L18.5 51 V0',
    O: 'M1 13 Q1 0 10 0 Q19 0 19 13 V38 Q19 51 10 51 Q1 51 1 38 Z',
    P: 'M1.5 51 V0 H10 Q19 0 19 11 V14 Q19 24 10 24 H1.5',
    Q: 'M1.5 11 Q1.5 0 10 0 Q18.5 0 18.5 11 V39 Q18.5 49 10 49 Q1.5 49 1.5 39 Z M11 40 L20 51',
    R: 'M1.5 51 V0 H10 Q19 0 19 11 V14 Q19 24 10 24 H1.5 M9 24 L19 51',
    S: 'M17 6 Q16 0 10 0 C3 0 1.5 6 5 14 L17 38 C23 52 3 57 1.5 42',
    T: 'M1 0 H19 M10 0 V51',
    U: 'M1.5 0 V41 Q1.5 51 10 51 Q18.5 51 18.5 41 V0',
    V: 'M1 0 L10 51 L19 0',
    W: 'M1 0 V51 L10 23 L19 51 V0',
    X: 'M1 0 L19 51 M19 0 L1 51',
    Y: 'M1 0 L10 26 L19 0 M10 26 V51',
    Z: 'M1 0 H19 L1 51 H19',
    '-': 'M3 26 H17'
};

function drawRegistration(value) {
    registration.replaceChildren();
    const letters = Array.from(value.trim()).slice(0, 8);
    letters.forEach((letter, i) => {
        if (letter === ' ') return;
        // Keep internal spaces and center short registrations on the 256×128 plate.
        const x = 128 + (i - (letters.length - 1) / 2) * 27;
        const path = plateGlyphs[letter.toUpperCase()];
        const glyph = document.createElementNS(registration.namespaceURI, path ? 'path' : 'text');
        if (path) {
            glyph.setAttribute('d', path);
            glyph.setAttribute('transform', `translate(${x - 10} 49.5)`);
        } else {
            // Keep custom characters visible even when they have no drawn glyph.
            glyph.setAttribute('x', x);
            glyph.setAttribute('y', 102);
            glyph.setAttribute('lengthAdjust', 'spacingAndGlyphs');
            glyph.setAttribute('textLength', 21);
            glyph.textContent = letter;
        }
        registration.append(glyph);
    });
}

function updatePreview(state) {
    const strings = state.strings;
    const choice = state.styles.find(style => style.index === state.selected);
    const original = state.selected === state.current;
    const position = state.visible.findIndex(style => style.index === state.selected);
    const count = state.visible.length;
    byId('position').textContent = position < 0
        ? strings.total.replace('{count}', count)
        : strings.position.replace('{current}', position + 1).replace('{count}', count);
    byId('design').textContent = choice?.label ?? strings.original;
    statusLine.textContent = state.busy ? strings.previewing : original ? strings.current : strings.preview;
    statusLine.classList.toggle('previewing', !original);
    byId('original').textContent = original ? strings.choose
        : strings.restore.replace('{name}', () => state.originalName);
    byId('original').hidden = !count || !errorBox.hidden;
    byId('previous').disabled = byId('next').disabled = !count || (count === 1 && position === 0);
    artwork.hidden = !choice;
    registration.toggleAttribute('hidden', !choice);
    if (choice) {
        const source = '../' + choice.file;
        if (artwork.getAttribute('src') !== source) artwork.src = source;
        artwork.alt = choice.label + ' ' + state.registration.trim();
        registration.style.color = choice.ink;
    }
    for (const button of gallery.children) {
        const pressed = Number(button.dataset.index) === state.selected;
        button.setAttribute('aria-pressed', String(pressed));
    }
    apply.disabled = original || !choice || state.busy || state.closing;
}

// Keep one preview request in flight. Fast arrow presses only queue the last
// selection, so an older response cannot override the final choice.
async function select(index) {
    const state = active;
    if (!state || state.closing) return;
    state.wanted = index;
    if (state.busy || index === state.selected) return;
    state.busy = true;
    apply.disabled = true;
    showError();
    statusLine.textContent = state.strings.previewing;
    while (state.wanted !== state.selected) {
        const target = state.wanted;
        const result = await post(state, 'Preview', target);
        if (state !== active || state.closing) return;
        if (result.closed) return hide(state);
        if (!result.ok) {
            state.wanted = state.selected;
            showError(result.error);
            break;
        }
        state.selected = target;
    }
    state.busy = false;
    updatePreview(state);
}

function filter(category) {
    const state = active;
    if (!state || state.closing) return;
    state.visible = state.styles.filter(style => category === 'All' || style.category === category);
    for (const button of filters.children) {
        button.setAttribute('aria-pressed', String(button.dataset.category === category));
    }
    gallery.replaceChildren();
    for (const style of state.visible) {
        const tile = byId('option').content.firstElementChild.cloneNode(true);
        tile.dataset.index = style.index;
        const image = new Image(256, 128);
        image.alt = '';
        tile.prepend(image);
        image.addEventListener('error', () => {
            image.hidden = true;
            tile.title = state.strings.thumbnail;
        });
        image.src = '../' + style.file;
        tile.querySelector('span').textContent = style.shortLabel || style.label;
        if (style.shortLabel) {
            tile.setAttribute('aria-label', style.shortLabel + ', ' + style.label);
            tile.title = style.label;
        }
        tile.addEventListener('click', () => {
            tile.scrollIntoView({ block: 'nearest' });
            select(style.index);
        });
        gallery.append(tile);
    }
    gallery.scrollTop = 0;
    gallery.classList.toggle('short-list', state.visible.length <= 2);
    updatePreview(state);
    if (panel.open) {
        gallery.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
    }
}

function step(direction, vertical = false) {
    const state = active;
    if (!state || state.closing || !state.visible.length) return;
    const items = state.visible;
    const origin = gallery.contains(document.activeElement)
        ? Number(document.activeElement.dataset.index) : state.wanted;
    const start = items.findIndex(style => style.index === origin);
    let next = start < 0 ? (direction > 0 ? 0 : items.length - 1)
        : (start + direction + items.length) % items.length;
    if (vertical && start >= 0) {
        const columns = getComputedStyle(gallery).gridTemplateColumns.split(' ').length;
        // Stay in the same column and land on the closest tile of a short row.
        // For a single row, either pair of arrows cycles through the choices.
        const rows = Math.ceil(items.length / columns);
        if (rows > 1) {
            const row = (Math.floor(start / columns) + direction + rows) % rows;
            next = Math.min(row * columns + start % columns, items.length - 1);
        }
    }
    const tile = gallery.children[next];
    if (gallery.contains(document.activeElement)) tile.focus({ preventScroll: true });
    tile.scrollIntoView({ block: 'nearest' });
    select(items[next].index);
}

async function finish(keep) {
    const state = active;
    if (!state || state.closing || (keep && apply.disabled)) return;
    state.closing = true;
    apply.disabled = true;
    statusLine.textContent = keep ? state.strings.applying : state.strings.restoring;
    const reply = await post(state, keep ? 'Apply' : 'Cancel', state.selected);
    if (active !== state) return;
    if (reply.ok || reply.closed) return hide(state);
    if (reply.offline) {
        // Stop pings as well. The client timeout releases focus if NUI is lost.
        if (keep) await post(state, 'Cancel');
        return hide(state);
    }
    state.closing = false;
    showError(reply.error);
    updatePreview(state);
}

async function openMenu(data) {
    if (active) hide(active);
    localizeMenu(data.locale, data.strings);
    const state = {
        session: data.session, registration: data.registration || '',
        strings: data.strings,
        styles: Array.isArray(data.styles) ? data.styles : [],
        selected: data.current, wanted: data.current, current: data.current,
        closing: false, busy: false
    };
    state.originalName = state.styles.find(style => style.index === state.current)?.label
        ?? state.strings.original;
    active = state;
    showError();
    drawRegistration(state.registration);
    const categories = ['All', 'Classic', 'Regional', 'Government'];
    for (const name of categories) {
        if (name !== 'All' && !state.styles.some(style => style.category === name)) continue;
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.category = name;
        button.textContent = state.strings[name];
        button.addEventListener('click', () => filter(name));
        filters.append(button);
    }
    filter('All');
    if (!state.styles.length) showError(state.strings.empty);
    const reply = await post(state, 'Ready');
    if (active !== state) return;
    if (!reply.ok) {
        if (reply.offline) void post(state, 'Cancel');
        return hide(state);
    }
    panel.showModal();
    const tile = gallery.querySelector('[aria-pressed="true"]') || gallery.firstElementChild;
    if (tile) {
        tile.focus({ preventScroll: true });
        tile.scrollIntoView({ block: 'nearest' });
    }
    state.heartbeat = setInterval(async () => {
        const response = await post(state, 'Ping');
        if (response.closed) hide(state);
    }, 5000);
}

window.addEventListener('message', ({ data }) => {
    if (!data || !Number.isInteger(data.session)) return;
    if (data.action === 'open') openMenu(data);
    if (data.action === 'close' && data.session === active?.session) hide(active);
});

artwork.addEventListener('error', () => {
    if (active && artwork.hasAttribute('src')) {
        artwork.hidden = true;
        registration.setAttribute('hidden', '');
        showError(active.strings.image);
    }
});
byId('next').addEventListener('click', () => step(1));
byId('previous').addEventListener('click', () => step(-1));
byId('close').addEventListener('click', () => finish(false));
byId('cancel').addEventListener('click', () => finish(false));
apply.addEventListener('click', () => finish(true));
panel.addEventListener('cancel', event => {
    event.preventDefault();
    finish(false);
});
panel.addEventListener('click', event => {
    if (event.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) finish(false);
});
panel.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const inFilters = filters.contains(event.target);
    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    if (inFilters && horizontal) {
        const tabs = Array.from(filters.children);
        const offset = event.key === 'ArrowLeft' ? -1 : 1;
        const tab = tabs[(tabs.indexOf(event.target) + offset + tabs.length) % tabs.length];
        tab.focus();
        tab.click();
    } else if (horizontal) {
        step(event.key === 'ArrowLeft' ? -1 : 1);
    } else if (gallery.contains(event.target) && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
        step(event.key === 'ArrowUp' ? -1 : 1, true);
    } else if (event.key === 'Enter' && gallery.contains(event.target)) {
        if (Number(event.target.dataset.index) !== active.selected) event.target.click();
        else if (!apply.disabled) finish(true);
    } else {
        return;
    }
    event.preventDefault();
});
