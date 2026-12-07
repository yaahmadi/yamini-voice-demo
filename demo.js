/* SPDX-License-Identifier: MIT */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const [text, voice, sample, rate, speed, play, pause, stop, status] =
    ['text','voice','sample','rate','speed','play','pause','stop','status'].map(byId);
  const synth = globalThis.speechSynthesis;
  if (!synth || typeof globalThis.SpeechSynthesisUtterance !== 'function') {
    status.textContent = 'This browser does not support speech playback.';
    return;
  }
  const texts = {
    en: 'Welcome to the Yamini Voice demo. This is an English sample.',
    fr: 'Bienvenue dans la démo Yamini Voice. Voici un exemple de lecture en français.',
    fa: 'به نمونهٔ یمینی ویس خوش آمدید. این یک نمونهٔ خوانش به زبان دری است.',
    ps: 'د یمینې غږ بېلګې ته ښه راغلاست. دا په پښتو ژبه د لوستلو یوه بېلګه ده.'
  };
  let voices = [], active = null, paused = false;
  function refreshControls() {
    voice.disabled = !voices.length || Boolean(active);
    play.disabled = !voices.length || !text.value.trim() || Boolean(active);
    pause.disabled = stop.disabled = !active;
    pause.textContent = paused ? 'Resume' : 'Pause';
  }
  function loadVoices() {
    const previous = voices[Number(voice.value)]?.voiceURI;
    voices = synth.getVoices().filter(v => v.localService === true);
    voice.replaceChildren();
    for (const [i, v] of voices.entries()) {
      const o = document.createElement('option');
      o.value = String(i);
      o.textContent = v.name + ' (' + v.lang + ')';
      voice.append(o);
    }
    const selected = voices.findIndex(v => v.voiceURI === previous);
    if (voices.length) voice.value = String(selected >= 0 ? selected : 0);
    if (!active) status.textContent = voices.length ? 'Ready to play.' : 'No local voices found. Install a speech voice on your device or try another browser.';
    refreshControls();
  }
  function finish(message) {
    active = null;
    paused = false;
    status.textContent = message;
    refreshControls();
  }
  sample.addEventListener('change', () => {
    const lang = sample.value;
    if (!Object.hasOwn(texts, lang)) return;
    text.value = texts[lang];
    const match = voices.findIndex(v => v.lang.toLowerCase().split('-')[0] === lang);
    if (match >= 0 && !active) voice.value = String(match);
    if (!active && voices.length) status.textContent = match < 0
      ? 'No matching local voice. Choose a compatible voice before playing this sample.'
      : 'Sample loaded.';
    refreshControls();
  });
  rate.addEventListener('input', () => { speed.textContent = Number(rate.value).toFixed(1) + '×'; });
  text.addEventListener('input', refreshControls);
  play.addEventListener('click', () => {
    const selected = voices[Number(voice.value)];
    if (active || !selected || !text.value.trim()) return;
    const speech = new SpeechSynthesisUtterance(text.value.trim().slice(0, 1500));
    speech.voice = selected;
    speech.lang = selected.lang;
    speech.rate = Number(rate.value);
    speech.onend = () => { if (active === speech) finish('Finished.'); };
    speech.onerror = () => { if (active === speech) finish('Playback failed. Try another local voice.'); };
    active = speech;
    status.textContent = 'Playing…';
    refreshControls();
    try { synth.speak(speech); } catch { finish('Playback failed. Try another local voice.'); }
  });
  pause.addEventListener('click', () => {
    if (!active) return;
    if (paused) synth.resume(); else synth.pause();
    paused = !paused;
    status.textContent = paused ? 'Paused.' : 'Playing…';
    refreshControls();
  });
  stop.addEventListener('click', () => {
    if (!active) return;
    finish('Stopped.');
    synth.cancel();
  });
  synth.addEventListener('voiceschanged', loadVoices);
  loadVoices();
})();
