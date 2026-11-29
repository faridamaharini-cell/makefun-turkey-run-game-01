/* Gobble Dash — audio.js: one clear job: every sound, synthesized with WebAudio. No audio files. */
'use strict';

/** The shared AudioContext, created lazily on first user gesture. */
let gdAudioContext = null;
/** True when the player muted sound with M / the Sound button. */
let gdSoundOn = true;

/** Create (or reuse) the AudioContext; safe to call before any gesture. */
function ensureAudioContext() {
  if (!gdAudioContext) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    gdAudioContext = new AC();
  }
  if (gdAudioContext.state === 'suspended') gdAudioContext.resume();
  return gdAudioContext;
}

/** Play one short oscillator blip. */
function playTone(freq, duration, type, volume, slideTo) {
  if (!gdSoundOn) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
    gain.gain.setValueAtTime(volume || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (err) { /* audio must never break the game */ }
}

/** The turkey's signature gobble: three fast descending clucks. */
function playGobbleSound() {
  playTone(520, 0.07, 'square', 0.10, 300);
  setTimeout(function () { playTone(460, 0.07, 'square', 0.10, 280); }, 80);
  setTimeout(function () { playTone(620, 0.12, 'square', 0.12, 240); }, 160);
}

/** Happy pickup chirp when corn is grabbed. */
function playCornSound() {
  playTone(880, 0.09, 'triangle', 0.14, 1320);
}

/** Whoosh for a dash / dodge. */
function playDashSound() {
  playTone(300, 0.16, 'sawtooth', 0.07, 900);
}

/** Short hop boing for a jump. */
function playJumpSound() {
  playTone(280, 0.14, 'sine', 0.12, 560);
}

/** Rising alarm when the farmer spots the turkey. */
function playSpottedSound() {
  playTone(220, 0.12, 'square', 0.12, 440);
  setTimeout(function () { playTone(220, 0.12, 'square', 0.12, 440); }, 140);
}

/** Sad descending sting when a life is lost. */
function playCaughtSound() {
  playTone(392, 0.22, 'sawtooth', 0.14, 196);
  setTimeout(function () { playTone(311, 0.3, 'sawtooth', 0.14, 155); }, 200);
}

/** Cheerful win arpeggio for escaping. */
function playEscapeSound() {
  const notes = [523, 659, 784, 1047];
  notes.forEach(function (freq, i) {
    setTimeout(function () { playTone(freq, 0.18, 'triangle', 0.14); }, i * 130);
  });
}

/** Soft rustle when hiding in hay / a cupboard. */
function playHideSound() {
  playTone(180, 0.2, 'sine', 0.08, 90);
}

/** Toggle mute; returns the new state. */
function toggleSoundEnabled() {
  gdSoundOn = !gdSoundOn;
  return gdSoundOn;
}
