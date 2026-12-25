/* global hooks, view, current, go, state, esc, $, Logic, actions, toast, save, applySettings, cardsUI, showHelp, timer, timerToggle, render */
'use strict';
// The look of the app that CSS alone can't do: line icons, page titles, the phone's bottom bar, the Ctrl+K box,
// buttons in place of short drop-down lists, colour swatches and the full-screen timer.
(() => {
  // ---------- Line icons ----------
  // The emoji stays in the text (hidden), so searching, reading aloud and code that reads a button's words work as before.
  const P = {
    home: 'M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9', check: 'M5 12.5 10 17.5 19.5 7', circlecheck: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 12.5l2.7 2.7L16 9.5', circlex: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9 9l6 6M15 9l-6 6',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3.5 2', timer: 'M12 6a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15M9.5 2.5h5M12 10v3.5l2 1.5', cards: 'M8 7h11a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 19 20H8a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 8 7M3.5 16V5.5A1.5 1.5 0 0 1 5 4h11',
    pen: 'M4 20l1-4.5L16 4.5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.500 19 4 20M14 6.500l3.500 3.500', camera: 'M4 8h3.500L9 5.500h6L16.500 8H20a1 1 0 0 1 1 1v9.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1M12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7',
    note: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M9 3v18M12 8h4M12 12h4', chart: 'M4 4v16h16M8 15l3.500-4 3 2.500L20 8', plus: 'M12 5v14M5 12h14', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.7.600 1 1.300 1 2.100h5c0-.8.3-1.500 1-2.100A6 6 0 0 0 12 3',
    chat: 'M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1', radio: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7', target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9M12 11.900v.2',
    list: 'M9 6h11M9 12h11M9 18h11M4.500 6h.1M4.500 12h.1M4.500 18h.1', ruler: 'M3 15.500 15.500 3 21 8.500 8.500 21 3 15.500M7 11.500l2 2M10 8.500l2 2M13 5.500l2 2', map: 'M3 6l6-2.500 6 2.500 6-2.500V18l-6 2.500L9 18l-6 2.500V6M9 3.500V18M15 6v14.500', graph: 'M4 4v16h16M7 7c1 7 5 9.500 12 10',
    flask: 'M9 3h6M10 3v6L4.500 18.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 14.500h9', books: 'M4 4h4v16H4V4M8 6h4v14H8M13.500 6.500l3.800-1 3.700 13.500-3.800 1-3.700-13.500', sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M9 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5',
    mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21', sound: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500H4M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', book: 'M12 6.500C10 5 7 4.500 3.500 4.500v14c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2v-14c-3.500 0-6.500.5-8.500 2v14',
    file: 'M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M14 3v5h5M8.500 13h7M8.500 17h5', play: 'M8 5.500v13l10.500-6.500L8 5.500', back: 'M16 5.500v13L5.500 12 16 5.500', pause: 'M8.500 5v14M15.500 5v14', stop: 'M6.500 6.500h11v11h-11z', x: 'M6 6l12 12M18 6 6 18', spark: 'M12 3.500 14 10l6.500 2-6.500 2-2 6.500L10 14l-6.500-2L10 10l2-6.500',
    brain: 'M12 5.500A3 3 0 0 0 6.500 7 3.500 3.500 0 0 0 5 13.200 3.500 3.500 0 0 0 8 19a3 3 0 0 0 4-1.500v-12M12 5.500A3 3 0 0 1 17.500 7a3.500 3.500 0 0 1 1.500 6.200A3.500 3.500 0 0 1 16 19a3 3 0 0 1-4-1.500', phone: 'M8 2.500h8a1.500 1.500 0 0 1 1.500 1.500v16a1.500 1.500 0 0 1-1.500 1.500H8A1.500 1.500 0 0 1 6.500 20V4A1.500 1.500 0 0 1 8 2.500M11 18.500h2',
    warn: 'M12 4 2.500 20h19L12 4M12 10v4.500M12 17.200v.1', folder: 'M3 6.500a1 1 0 0 1 1-1h5l2 2.500h9a1 1 0 0 1 1 1v9.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-12', star: 'M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17.100 6.700 20l1.100-6L3.400 9.800l6-.8L12 3.500', divide: 'M5 12h14M12 6.500v.1M12 17.500v.1', search: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500 20.500 20.500',
    down: 'M12 4v11M7 10.500l5 5 5-5M4.500 20h15', up: 'M12 16V5M7 9.500l5-5 5 5M4.500 20h15', image: 'M4 4.500h16a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1M3 16l5-5 5 5 3-3 5 4.500M15.500 8.500v.1', cup: 'M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8M17 9.500h1.500a2.500 2.500 0 0 1 0 5H17M8 2.500V5M12.500 2.500V5', torch: 'M8 3h8v4l-2 3v11h-4V10L8 7V3M8 7h8M12 13v1.500',
    save: 'M5 4h11l4 4v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1M8 4v5h7V4M7.500 20v-6.500h9V20', calendar: 'M4.500 5.500h15a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V6.500a1 1 0 0 1 1-1M3.500 10h17M8 3v4M16 3v4', repeat: 'M4 11V9.500A3.500 3.500 0 0 1 7.500 6H20M17 3l3 3-3 3M20 13v1.500a3.500 3.500 0 0 1-3.500 3.500H4M7 21l-3-3 3-3',
    out: 'M9 5H5v14h14v-4M13 4h7v7M20 4l-9 9', headphones: 'M4 15v-2.500a8 8 0 0 1 16 0V15M4 14.500h2.500a1 1 0 0 1 1 1v3.500a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2v-3.500M20 14.500h-2.500a1 1 0 0 0-1 1v3.500a1 1 0 0 0 1 1h.5a2 2 0 0 0 2-2v-3.500', cloud: 'M7 18.500a4.500 4.500 0 0 1-.5-9 6 6 0 0 1 11.500 1.500 3.800 3.800 0 0 1-.5 7.500H7', hourglass: 'M6.500 3h11M6.500 21h11M8 3v4l4 5-4 5v4M16 3v4l-4 5 4 5v4',
    scissors: 'M6.500 4a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M6.500 15a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M8.500 8 20 18.500M8.500 16 20 5.500', cap: 'M2.500 9.500 12 5l9.500 4.500L12 14 2.500 9.500M6.500 11.500V16c1.500 1.500 3.500 2.300 5.500 2.300s4-.8 5.500-2.300v-4.500M21.500 9.500V15', sunrise: 'M3 18.500h18M6.500 15a5.500 5.500 0 0 1 11 0M12 3.500v3M4 8.500l2 1.500M20 8.500 18 10', award: 'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12M8.500 14 7 21l5-2.500L17 21l-1.500-7',
    cube: 'M12 3l8 4.500v9L12 21l-8-4.500v-9L12 3M4 7.500l8 4.500 8-4.500M12 12v9', users: 'M9 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M2.500 20a6.500 6.500 0 0 1 13 0M16 5.300a3.500 3.500 0 0 1 0 6.400M18 14.500a6.500 6.500 0 0 1 3.500 5.500', moon: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500', leaf: 'M5 19C4 10 9 4.500 20 4.500c0 11-5.500 16-14 14.500M4 21c2-5 5.500-8.500 10-10.500',
    flame: 'M12 3c.5 3.500 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2.200 1-3.700 2.200-4.800.3 1.500 1 2.300 1.800 2.800C10.300 8.500 10.500 5.500 12 3', puzzle: 'M4 8h4.200a2.300 2.300 0 1 1 4.600 0H17v4.200a2.300 2.300 0 1 1 0 4.600V21H4V8', keyboard: 'M3.500 6.500h17a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1M6.500 10h.1M10 10h.1M14 10h.1M17.500 10h.1M8 14h8',
    screen: 'M3.500 4.500h17a1 1 0 0 1 1 1V15a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1V5.500a1 1 0 0 1 1-1M8.500 20h7M12 16v4', temple: 'M3.500 9 12 4l8.500 5H3.500M5.500 9v8.500M10 9v8.500M14 9v8.500M18.500 9v8.500M3.500 20.500h17', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9S9 6 12 3', bin: 'M4.500 6.500h15M9 6.500V4h6v2.500M6.500 6.500 7.500 20h9l1-13.500M10 10.500v5.500M14 10.500v5.500',
    thermo: 'M12 3a2 2 0 0 0-2 2v9a4 4 0 1 0 4 0V5a2 2 0 0 0-2-2M12 9v8', lock: 'M6 10.500h12a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8.500a1 1 0 0 1 1-1M8 10.500V7.500a4 4 0 0 1 8 0v3', shuffle: 'M3.500 7H7c5 0 5 10 10 10h3.500M3.500 17H7c1.800 0 3-1.200 4-3M13 10c1-1.800 2.200-3 4-3h3.500M18 4.500 20.500 7 18 9.500M18 14.500l2.500 2.500-2.500 2.500', help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.500 9.500a2.500 2.500 0 1 1 3.700 2.200c-.8.5-1.200 1-1.200 2M12 16.700v.1',
    person: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.500 20.500a7.500 7.500 0 0 1 15 0', tool: 'M14.500 6.500a4 4 0 0 1 5-1.500l-2.700 2.700 1.500 1.500L21 6.500a4.300 4.300 0 0 1-5.700 5.300L8 19.500a2.200 2.200 0 0 1-3.500-3L12 9a4 4 0 0 1 2.500-2.500', drop: 'M12 3.500c3.500 4 6 7 6 10.500a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-10.500', calm: 'M3 9c3-3 6-3 9 0s6 3 9 0M3 15c3-3 6-3 9 0s6 3 9 0', bell: 'M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15l1.500-2M10 21h4',
    print: 'M7 9V3.500h10V9M7 17H4.500a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h15a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H17M7 14h10v6.500H7V14', scale: 'M12 4v16M7 20h10M5 7h14M5 7l-2.500 6.500a2.800 2.800 0 0 0 5 0L5 7M19 7l-2.500 6.500a2.800 2.800 0 0 0 5 0L19 7', key: 'M8 11a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9M11.500 12.500 20 4M16.500 7.500l3 3', link: 'M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-6-6l-1.200 1.200M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 6 6l1.200-1.200',
    dot: 'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7', undo: 'M8.500 5 4.500 9l4 4M4.500 9H14a5.500 5.500 0 0 1 0 11h-3', grip: 'M9 6v.1M15 6v.1M9 12v.1M15 12v.1M9 18v.1M15 18v.1', right: 'M9.500 5.500 16 12l-6.500 6.500', left: 'M14.500 5.500 8 12l6.500 6.500', chevdown: 'M5.500 9.500 12 16l6.500-6.500', menu: 'M4 7h16M4 12h16M4 17h10', expand: 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5', box: 'M4 8l8-4 8 4v8.500L12 21l-8-4.500V8M4 8l8 4.500L20 8M12 12.500V21', eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  };
  const MAP = {
    '🏠': 'home', '✅': 'circlecheck', '✔': 'check', '✓': 'check', '❌': 'circlex', '⏱': 'timer', '⏰': 'clock', '🕐': 'clock', '🕒': 'clock', '⌛': 'hourglass', '⏳': 'hourglass', '🃏': 'cards', '🗂': 'cards', '📝': 'pen', '✍': 'pen', '✏': 'pen', '📷': 'camera', '📸': 'camera',
    '📒': 'note', '📓': 'note', '📘': 'book', '📖': 'book', '📚': 'books', '📈': 'chart', '📊': 'chart', '📉': 'graph', '➕': 'plus', '💡': 'bulb', '🗣': 'chat', '💬': 'chat', '🔘': 'radio', '🎯': 'target', '🧾': 'list', '📋': 'list', '📐': 'ruler', '📏': 'ruler', '🗺': 'map', '🧭': 'map', '🔬': 'flask', '🧪': 'flask', '🥼': 'flask', '⚙': 'sliders',
    '🎤': 'mic', '🎙': 'mic', '🔊': 'sound', '📄': 'file', '📎': 'link', '⏸': 'pause', '⏹': 'stop', '✨': 'spark', '🎉': 'spark', '🎁': 'spark', '🆕': 'spark', '🧠': 'brain', '🤔': 'brain', '📱': 'phone', '⚠': 'warn', '📁': 'folder', '⭐': 'star', '👑': 'star', '➗': 'divide', '🟰': 'divide', '🧮': 'divide', '🔍': 'search', '🔎': 'search', '⬇': 'down', '📥': 'down', '⬆': 'up', '📤': 'up',
    '🖼': 'image', '☕': 'cup', '🔦': 'torch', '💾': 'save', '📅': 'calendar', '🔁': 'repeat', '🔄': 'repeat', '↗': 'out', '🎧': 'headphones', '☁': 'cloud', '✂': 'scissors', '🎓': 'cap', '🌅': 'sunrise', '🏅': 'award', '🏆': 'award', '🧊': 'cube', '😎': 'eye', '👀': 'eye', '👥': 'users', '🙋': 'person', '🧑‍💻': 'person', '🧑': 'person', '🙂': 'person', '👋': 'person', '🤖': 'screen',
    '🌙': 'moon', '😴': 'moon', '✖': 'x', '🫧': 'calm', '🧘': 'calm', '🔥': 'flame', '🧩': 'puzzle', '🎮': 'puzzle', '🎲': 'puzzle', '⌨': 'keyboard', '🪶': 'pen', '💻': 'screen', '🏛': 'temple', '🌍': 'globe', '🌐': 'globe', '🗑': 'bin', '🌡': 'thermo', '🔒': 'lock', '🔀': 'shuffle', '❓': 'help', '♿': 'person', '🛠': 'tool', '🔧': 'tool', '💧': 'drop', '🖨': 'print', '🌱': 'leaf', '🐝': 'star', '⚖': 'scale', '🔔': 'bell',
    '↩': 'undo', '🖥': 'expand', '📦': 'box', '🔑': 'key', '🐞': 'warn', '🔗': 'link', '🤏': 'target', '➡': 'right', '🟢': 'dot', '🟡': 'dot', '🔴': 'dot', '▶': 'play',
  };
  const IN_BUTTON = { '✕': 'x', '✎': 'pen', '▸': 'right', '▾': 'chevdown', '‹': 'left', '⠿': 'grip', '↺': 'repeat', '↶': 'undo', '◀': 'back', '＋': 'plus', '☰': 'menu' }; // plain signs: only a picture when on a button
  const TINT = { '✅': 'good', '❌': 'bad', '⚠': 'warnc', '🟢': 'good', '🟡': 'warnc', '🔴': 'bad' };
  const sign = Object.keys({ ...MAP, ...IN_BUTTON }).sort((a, b) => b.length - a.length).join('|'), RE = new RegExp(`(?:${sign})\\uFE0F?`, 'gu'), ANY = new RegExp(sign, 'u');
  const css = document.createElement('style');
  css.textContent = Object.entries(P).map(([k, d]) => `.ic-${k}{--i:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`)}")}`).join('');
  document.head.append(css);
  const icon = (name, text = '', more = '') => { const i = document.createElement('i'); i.className = `ic ic-${name} ${more}`.trim(); i.setAttribute('aria-hidden', 'true'); i.textContent = text; return i; };
  // The student's own words keep their emoji: notes, cards and typed text are never touched.
  const KEEP = 'script, style, textarea, select, svg, .ic, .katex, .flash, .q-text, .case, .mcq-data, .dl-name, #karaoke, [contenteditable]:not([contenteditable=false])';
  function swap(t) {
    if (!ANY.test(t.data) || !t.parentElement || t.parentElement.closest(KEEP)) return;
    const btn = t.parentElement.closest('button, summary, .drag-handle'), out = []; let at = 0;
    for (const m of t.data.matchAll(RE)) {
      const c = m[0].replace('\uFE0F', ''), name = MAP[c] || (btn && IN_BUTTON[c]);
      if (!name) continue;
      out.push(t.data.slice(at, m.index), icon(name, m[0], TINT[c])); at = m.index + m[0].length;
    }
    if (out.length) t.replaceWith(...out, t.data.slice(at));
  }
  function icons(root) {
    if (root.nodeType === 3) { swap(root); return; }
    if (root.nodeType !== 1 || !ANY.test(root.textContent)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), all = [];
    while (w.nextNode()) all.push(w.currentNode);
    all.forEach(swap);
  }
  icons(document.body);
  new MutationObserver(list => list.forEach(m => (m.type === 'characterData' ? icons(m.target) : m.addedNodes.forEach(icons)))).observe(document.body, { childList: true, subtree: true, characterData: true });

  // ---------- Page title: the page's icon in a quiet tile ----------
  hooks.render.push(() => {
    const h = view.querySelector(':scope > h1'); if (!h || h.querySelector('.tile')) return;
    icons(h);
    let i = h.firstElementChild; if (!i?.classList.contains('ic') || h.firstChild !== i && h.firstChild.textContent.trim()) i = document.querySelector(`.nav[data-view="${CSS.escape(current)}"] > .ic`)?.cloneNode();
    if (!i || current === 'home') return;
    const t = document.createElement('span'); t.className = 'tile'; t.setAttribute('aria-hidden', 'true'); t.append(i); h.prepend(t);
    while (t.nextSibling?.nodeType === 3 && !/[^\s\uFE0F]/.test(t.nextSibling.data)) t.nextSibling.remove();
    if (t.nextSibling?.nodeType === 3) t.nextSibling.data = t.nextSibling.data.replace(/^[\s\uFE0F]+/, '');
  });

  // The window's name says which page is open. An empty page shows its picture, so it doesn't look broken.
  hooks.render.push(() => {
    const h = view.querySelector('h1'), n = current === 'home' ? '' : [...(h?.childNodes || [])].filter(x => x.nodeType === 3).map(x => x.data).join('').trim(); document.title = n ? `${n.slice(0, 60)} · FocusRevise` : 'FocusRevise';
    const pic = document.querySelector(`.nav[data-view="${CSS.escape(current)}"] > .ic`);
    if (pic) view.querySelectorAll('.card.empty').forEach(e => { if (e.querySelector('.empty-pic')) return; const t = document.createElement('span'); t.className = 'empty-pic'; t.setAttribute('aria-hidden', 'true'); t.append(pic.cloneNode()); e.prepend(t); });
  });
  // The course button says what the two lists behind it say.
  view.addEventListener('change', e => { const r = e.target.closest?.('.ctx'); if (r) r.querySelector('.ctx-more > span').textContent = courseText(r.querySelector('[name=level]').value, r.querySelector('[name=board]').value); });

  // ---------- Menu: a slim strip of icons when it is folded; names show on hover ----------
  const names = () => document.querySelectorAll('.nav, .nav-sum').forEach(b => { const n = b.querySelector('span')?.textContent.trim(); if (n) b.title = n; });
  hooks.render.push(names);
  hooks.render.push(() => { view.className = view.className.replace(/\bpage-\w+/g, '').trim(); view.classList.add(`page-${current}`); });

  // ---------- Phone: main pages along the bottom ----------
  const bar = document.createElement('nav'); bar.className = 'tabbar'; bar.setAttribute('aria-label', 'Main pages');
  bar.innerHTML = [['home', 'home', 'Home'], ['cards', 'cards', 'Cards'], ['practice', 'pen', 'Practice'], ['focus', 'timer', 'Focus'], ['', 'menu', 'Menu']]
    .map(([v, i, n]) => `<button type="button" data-tab="${v}"><i class="ic ic-${i}" aria-hidden="true"></i><span>${n}</span></button>`).join('');
  document.body.append(bar);
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (!b.dataset.tab) { $('#nav-toggle').click(); return; }
    document.body.classList.remove('nav-open'); go(b.dataset.tab);
  });
  hooks.render.push(() => bar.querySelectorAll('button').forEach(b => {
    if (b.dataset.tab === current) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  }));
  // The keyboard needs the room: the bar steps aside while typing.
  const typing = e => document.body.classList.toggle('typing', e.type === 'focusin' && !!e.target.matches?.('input:not([type=checkbox], [type=radio], [type=range], [type=file]), textarea, [contenteditable=true]'));
  document.addEventListener('focusin', typing); document.addEventListener('focusout', typing);

  // ---------- Short lists as buttons ----------
  // The real list stays (hidden) and holds the answer, so forms, the keyboard and screen readers work as before.
  const SEG = 'select[name=difficulty], select[name=mode], select[name=work], select[name=brk], #practice-form select[name=count]';
  hooks.render.push(() => view.querySelectorAll(SEG).forEach(s => {
    if (s.closest('.seg')) return;
    const box = document.createElement('span'); box.className = 'seg'; s.before(box); box.append(s);
    [...s.options].forEach(o => {
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); b.title = o.text; b.dataset.v = o.value;
      b.textContent = o.text.split(/[,(:]/)[0].trim(); box.append(b);
    });
    const show = () => box.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === s.value));
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); if (s.value !== b.dataset.v) { s.value = b.dataset.v; s.dispatchEvent(new Event('change', { bubbles: true })); } show(); });
    s.addEventListener('change', show); show();
  }));

  // ---------- Settings: colours you can see ----------
  hooks.render.push(() => {
    view.classList.toggle('set-page', current === 'settings');
    const s = current === 'settings' && view.querySelector('select[name=tint]'); if (!s) return;
    const box = document.createElement('div'); box.className = 'swatches';
    box.innerHTML = [...s.options].map(o => `<button type="button" class="tint-${esc(o.value)} ${o.selected ? 'on' : ''}" data-tint="${esc(o.value)}" aria-pressed="${o.selected}" ${o.disabled ? 'disabled' : ''} title="${esc(o.text)}"><span class="sw"><b></b><u></u></span><span>${esc(o.text.replace(/\s*[(✨].*$/u, ''))}</span></button>`).join('');
    s.closest('.row').after(box);
    box.addEventListener('click', e => { const b = e.target.closest('[data-tint]'); if (b) { s.value = b.dataset.tint; s.dispatchEvent(new Event('change', { bubbles: true })); } });
  });

  // ---------- Focus timer: nothing else on the screen ----------
  actions.zen = () => {
    const on = document.body.classList.toggle('zen'), b = view.querySelector('[data-act=zen]');
    if (b) b.lastChild.textContent = on ? ' Leave full screen' : ' Full screen';
  };
  view.addEventListener('toggle', e => { if (e.target.classList?.contains('timer-opts')) localStorage.setItem('fr-timer-opts', e.target.open ? '1' : ''); }, true);
  hooks.render.push(() => { if (current !== 'focus') document.body.classList.remove('zen'); else if (document.body.classList.contains('zen')) { const b = view.querySelector('[data-act=zen]'); if (b) b.lastChild.textContent = ' Leave full screen'; } });

  // ---------- Ctrl+K: go anywhere, do anything ----------
  function palette() {
    if ($('#palette')) { $('#palette').remove(); return; }
    const from = document.activeElement, box = document.createElement('div'); box.id = 'palette'; box.className = 'overlay'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Go to');
    const all = [
      ...[...document.querySelectorAll('.nav')].map(b => ({ i: b.querySelector('.ic')?.className.match(/ic-\w+/)?.[0], t: b.querySelector('span')?.textContent.trim(), k: 'Page', f: () => go(b.dataset.view) })),
      { i: 'ic-play', t: 'Start a focus block', k: 'Do', f: () => { go('focus'); if (!timer.running) timerToggle(); } },
      { i: 'ic-plus', t: 'Create a flashcard deck', k: 'Do', f: () => { go('cards'); view.querySelector('[data-act=deck-new]')?.click(); } },
      { i: 'ic-shuffle', t: 'Mixed practice', k: 'Do', f: () => { go('practice'); view.querySelector('[data-act=mix-go]')?.click(); } },
      { i: 'ic-moon', t: 'Dark background', k: 'Look', f: () => { state.settings.tint = 'dark'; save(); applySettings(); if (current === 'settings') render(); } },
      { i: 'ic-sunrise', t: 'Cream background', k: 'Look', f: () => { state.settings.tint = 'cream'; save(); applySettings(); if (current === 'settings') render(); } },
      { i: 'ic-keyboard', t: 'Keyboard shortcuts', k: 'Help', f: showHelp },
      ...state.decks.map(d => ({ i: 'ic-cards', t: d.name, k: 'Deck', f: () => { cardsUI.studying = null; actions['card-find']({ dataset: { id: d.id } }); } })),
      ...Logic.weakTopics(state.results).slice(0, 40).map(r => ({ i: 'ic-bulb', t: r.topic, k: `Explain · ${r.subject}`, f: () => actions['weak-go']({ dataset: { to: 'explain', subject: r.subject, topic: r.topic } }) })),
    ].filter(x => x.t);
    let hits = all, at = 0;
    box.innerHTML = `<div class="card pal"><div class="pal-top"><i class="ic ic-search" aria-hidden="true"></i><input type="text" placeholder="Go to a page, deck or topic" aria-label="Go to a page, deck or topic" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="pal-list"><span class="key">Esc</span></div><div id="pal-list" role="listbox"></div></div>`;
    const input = box.querySelector('input'), out = box.querySelector('#pal-list'), end = back => { box.remove(); if (back) from?.focus?.(); };
    const draw = () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      hits = all.filter(x => words.every(w => `${x.t} ${x.k}`.toLowerCase().includes(w))).slice(0, 40); at = Math.min(at, Math.max(0, hits.length - 1));
      out.innerHTML = hits.map((x, i) => `<div id="pal-${i}" role="option" aria-selected="${i === at}" data-i="${i}"><i class="ic ${x.i || 'ic-right'}" aria-hidden="true"></i><span class="grow">${esc(x.t)}</span><span class="muted">${esc(x.k)}</span></div>`).join('') || '<p class="muted pal-none">Nothing matches. Try a shorter word.</p>';
      input.setAttribute('aria-activedescendant', hits.length ? `pal-${at}` : ''); out.children[at]?.scrollIntoView({ block: 'nearest' });
    };
    const run = i => { const x = hits[i]; if (x) { end(); x.f(); } };
    input.oninput = () => { at = 0; draw(); };
    box.onkeydown = e => {
      e.stopPropagation(); // keys typed here must not flip a card or start the timer
      if (e.key === 'Escape' || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); end(true); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) at = (at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(at); }
      else if (e.key === 'Tab') e.preventDefault();
    };
    box.onclick = e => { const o = e.target.closest('[data-i]'); if (o) run(Number(o.dataset.i)); else if (e.target === box) end(true); };
    document.body.append(box); draw(); input.focus();
  }
  hooks.key.push(e => {
    if (e.key.toLowerCase() !== 'k' || !(e.ctrlKey || e.metaKey) || e.altKey || document.querySelector('.overlay:not(#palette), #calm, #quick, #cw, #tour')) return false;
    e.preventDefault(); palette(); return true;
  });
  $('#pal-btn')?.addEventListener('click', palette);
  $('#skip')?.addEventListener('click', () => view.focus());
})();
