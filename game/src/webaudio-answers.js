// webaudio-answers.js — synthesized WebAudio answers, no audio files.
// Every action answers at once: keypad blips, the signal flash chirp, the
// crank ratchet, alarm buzz, dome groan, and the two-key clunk at dawn.

let audioCtx = null;
let muted = false;

function setMuted(value) { muted = value; }
function isMuted() { return muted; }

function audio() {
  if (muted) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = audio(); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}

function playAnswer(kind) {
  switch (kind) {
    case 'digit': tone(880, 0.07, 'square', 0.05); break;
    case 'dial': tone(520, 0.06, 'triangle', 0.07, 640); break;
    case 'signal': tone(1240, 0.16, 'sine', 0.12, 1860); tone(620, 0.2, 'sine', 0.05); break;
    case 'crank': tone(220, 0.09, 'sawtooth', 0.06, 330); setTimeout(() => tone(260, 0.09, 'sawtooth', 0.06, 390), 110); break;
    case 'open': tone(392, 0.18, 'triangle', 0.12); setTimeout(() => tone(587, 0.24, 'triangle', 0.12), 130); break;
    case 'dome': tone(98, 0.7, 'sawtooth', 0.08, 73); tone(196, 0.7, 'triangle', 0.06, 147); break;
    case 'alarm': tone(185, 0.32, 'square', 0.1, 165); setTimeout(() => tone(185, 0.32, 'square', 0.1, 165), 200); break;
    case 'refuse': tone(300, 0.12, 'triangle', 0.07, 240); break;
    case 'win':
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.13), i * 150));
      tone(131, 0.5, 'sine', 0.14, 98);
      break;
    case 'lose': tone(330, 0.9, 'sine', 0.12, 110); break;
    default: tone(660, 0.08, 'sine', 0.06);
  }
}
