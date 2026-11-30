/* Gemeinsame Helfer für alle Spiele */
(function () {
    'use strict';

    const SETTINGS_KEY = 'drunkgame-settings';
    const PLAYERS_KEY = 'trink-roulette-v1'; // Spieler werden mit dem Roulette geteilt

    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    function shuffle(a) {
        a = a.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
    }

    function readJSON(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } }
    function writeJSON(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* egal */ } }

    /* Einstellungen (Ohne-Alkohol, Sound) – geteilt mit dem Roulette */
    const settings = { noAlc: false, sfx: true };
    (function loadSettings() {
        // Roulette-Speicher zuletzt, damit Änderungen im Roulette gewinnen
        const s = readJSON(SETTINGS_KEY);
        if (s) { settings.noAlc = !!s.noAlc; settings.sfx = s.sfx !== false; }
        const r = readJSON(PLAYERS_KEY);
        if (r && 'noAlc' in r) { settings.noAlc = !!r.noAlc; settings.sfx = r.sfx !== false; }
    })();
    function saveSettings() {
        writeJSON(SETTINGS_KEY, settings);
        const r = readJSON(PLAYERS_KEY);
        if (r) { r.noAlc = settings.noAlc; r.sfx = settings.sfx; writeJSON(PLAYERS_KEY, r); }
    }

    function words() {
        return settings.noAlc
            ? { one: 'Strafpunkt', many: 'Strafpunkte', T: 'kassiert', TP: 'kassieren', icon: '⭐' }
            : { one: 'Schluck', many: 'Schlucke', T: 'trinkt', TP: 'trinken', icon: '🍺' };
    }
    function amount(n) {
        const w = words();
        return `<span class="amount">${n} ${n === 1 ? w.one : w.many}</span>`;
    }
    /* Ersetzt {T} {TP} {NS:3} in Texten */
    function fill(text) {
        const w = words();
        return text
            .replace(/\{NS:(\d+)\}/g, (_, n) => amount(Number(n)))
            .replace(/\{TP\}/g, w.TP)
            .replace(/\{T\}/g, w.T);
    }

    /* Spieler (geteilt mit dem Roulette) */
    function loadPlayers() {
        const r = readJSON(PLAYERS_KEY);
        return r && Array.isArray(r.players) ? r.players.filter(p => p && typeof p.name === 'string').map(p => p.name) : [];
    }
    function savePlayers(names) {
        const r = readJSON(PLAYERS_KEY) || { players: [], level: 2, noAlc: settings.noAlc, sfx: settings.sfx };
        const old = Array.isArray(r.players) ? r.players : [];
        r.players = names.map((name, i) => old.find(p => p.name === name) || { id: Date.now() + i, name, sips: 0 });
        writeJSON(PLAYERS_KEY, r);
    }

    /* Spielerverwaltung als kleines Widget: container bekommt Eingabe + Chips */
    function playerWidget(container, onChange) {
        let names = loadPlayers();
        container.innerHTML = `
            <form class="input-group">
                <input type="text" placeholder="Name..." maxlength="20" autocomplete="off" enterkeyhint="done">
                <button type="submit" aria-label="Spieler hinzufügen">+</button>
            </form>
            <div class="chips"></div>`;
        const form = container.querySelector('form');
        const input = container.querySelector('input');
        const chips = container.querySelector('.chips');
        function render() {
            chips.innerHTML = names.length
                ? names.map((n, i) => `<span class="chip"><span>${esc(n)}</span><button type="button" data-i="${i}" aria-label="${esc(n)} entfernen">✕</button></span>`).join('')
                : '<span class="muted small">Noch keine Spieler</span>';
        }
        form.addEventListener('submit', e => {
            e.preventDefault();
            const n = input.value.trim().replace(/\s+/g, ' ').slice(0, 20);
            if (!n || names.some(x => x.toLowerCase() === n.toLowerCase())) { input.select(); return; }
            names.push(n); input.value = '';
            savePlayers(names); render(); onChange && onChange(names);
        });
        chips.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            names.splice(Number(b.dataset.i), 1);
            savePlayers(names); render(); onChange && onChange(names);
        });
        render();
        return { get names() { return names.slice(); } };
    }

    /* Stapel ohne direkte Wiederholung */
    function deck(itemsFn) {
        let pile = [], last = null;
        return {
            draw() {
                if (!pile.length) {
                    pile = shuffle(itemsFn());
                    if (pile.length > 1 && pile[pile.length - 1] === last) pile.unshift(pile.pop());
                }
                last = pile.pop();
                return last;
            },
            reset() { pile = []; },
        };
    }

    /* Sound per Web Audio */
    let actx = null;
    function audio() {
        if (!actx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            actx = new AC();
        }
        if (actx.state === 'suspended') actx.resume();
        return actx;
    }
    function tone(freq, dur, type = 'square', vol = 0.08, when = 0) {
        if (!settings.sfx) return;
        const ctx = audio(); if (!ctx) return;
        const t = ctx.currentTime + when;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(ctx.destination);
        o.start(t); o.stop(t + dur + 0.02);
    }
    function boom() {
        if (!settings.sfx) return;
        const ctx = audio(); if (!ctx) return;
        const t = ctx.currentTime, len = 1.2;
        const buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        src.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(1200, t); f.frequency.exponentialRampToValueAtTime(80, t + len);
        g.gain.setValueAtTime(1, t);
        src.connect(f).connect(g).connect(ctx.destination); src.start(t);
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.6);
        og.gain.setValueAtTime(0.9, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
        o.connect(og).connect(ctx.destination); o.start(t); o.stop(t + 0.75);
    }
    const sfx = {
        flip() { tone(660, 0.06, 'triangle', 0.08); tone(990, 0.06, 'triangle', 0.06, 0.05); },
        tick() { tone(1400, 0.03, 'square', 0.05); },
        win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, i * 0.09)); },
        fail() { tone(160, 0.22, 'sawtooth', 0.06); },
        boom,
    };
    const vibrate = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* egal */ } };

    /* Kopfzeile mit Zurück-Link, Titel und Schaltern */
    function topbar(title, onSettingsChange) {
        const bar = document.createElement('header');
        bar.className = 'topbar';
        bar.innerHTML = `
            <a class="back" href="index.html" aria-label="Zurück zur Spieleauswahl">←</a>
            <h1>${esc(title)}</h1>
            <span style="display:flex;gap:6px">
                <button class="pill-btn" type="button" data-k="noAlc"></button>
                <button class="pill-btn" type="button" data-k="sfx"></button>
            </span>`;
        const [alcBtn, sfxBtn] = bar.querySelectorAll('button');
        function render() {
            alcBtn.textContent = settings.noAlc ? '🥤' : '🍺';
            alcBtn.title = settings.noAlc ? 'Ohne Alkohol (an)' : 'Mit Alkohol – tippen für ohne';
            alcBtn.setAttribute('aria-label', alcBtn.title);
            alcBtn.classList.toggle('on', settings.noAlc);
            sfxBtn.textContent = settings.sfx ? '🔊' : '🔇';
            sfxBtn.setAttribute('aria-label', settings.sfx ? 'Sound aus' : 'Sound an');
        }
        alcBtn.addEventListener('click', () => { settings.noAlc = !settings.noAlc; saveSettings(); render(); onSettingsChange && onSettingsChange(); });
        sfxBtn.addEventListener('click', () => { settings.sfx = !settings.sfx; saveSettings(); render(); if (settings.sfx) sfx.flip(); });
        render();
        document.body.prepend(bar);
    }

    /* Eigene Karten */
    const CUSTOM_KEY = 'drunkgame-custom';
    function customAll() { const c = readJSON(CUSTOM_KEY); return c && typeof c === 'object' ? c : {}; }
    function custom(key) { const l = customAll()[key]; return Array.isArray(l) ? l.filter(t => typeof t === 'string' && t.trim()) : []; }
    function setCustom(key, list) { const c = customAll(); c[key] = list; writeJSON(CUSTOM_KEY, c); }

    /* Statistik für die Awards */
    const STATS_KEY = 'drunkgame-stats';
    function stats() { const s = readJSON(STATS_KEY); return s && typeof s === 'object' && s.players ? s : { players: {}, games: {} }; }
    function track(name, field, n = 1) {
        if (!name) return;
        const s = stats();
        const p = s.players[name] || (s.players[name] = {});
        p[field] = (p[field] || 0) + n;
        writeJSON(STATS_KEY, s);
    }
    function countGame(game) {
        const s = stats();
        s.games[game] = (s.games[game] || 0) + 1;
        writeJSON(STATS_KEY, s);
    }
    function resetStats() { writeJSON(STATS_KEY, { players: {}, games: {} }); }

    /* Bildschirm bleibt an, solange gespielt wird */
    let wakeLock = null;
    async function keepAwake() {
        try {
            if ('wakeLock' in navigator && !wakeLock && document.visibilityState === 'visible') {
                wakeLock = await navigator.wakeLock.request('screen');
                wakeLock.addEventListener('release', () => { wakeLock = null; });
            }
        } catch (e) { /* nicht unterstützt oder abgelehnt */ }
    }
    document.addEventListener('pointerdown', keepAwake, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(); });

    /* Offline-App (Service Worker) */
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
        window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    }

    window.DG = { custom, setCustom, customAll, stats, track, countGame, resetStats, esc, rand, pick, shuffle, settings, saveSettings, words, amount, fill, loadPlayers, savePlayers, playerWidget, deck, sfx, audio, vibrate, topbar };
})();
