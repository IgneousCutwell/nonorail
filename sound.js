// ----- Sound -----
// All sounds are made by the browser's Web Audio synthesiser, so there are
// no sound files. Browsers only allow sound after the player has clicked
// or tapped something, so unlockSound() is called on the first click.

const SOUND_KEY = "nonorail-sound"; // where the on/off choice is saved

let audio = null; // the browser's audio engine, made on the first click
let master = null; // one volume knob that every sound goes through
let noise = null; // one second of hiss, reused for steam and chugs
let soundOn = loadSoundSetting();

function unlockSound() {
  if (audio === null) {
    try {
      audio = new AudioContext();
    } catch (error) {
      return; // this browser has no Web Audio: the game stays silent
    }
    master = audio.createGain();
    master.gain.value = soundOn ? 1 : 0;
    master.connect(audio.destination);

    // white noise: random values between -1 and 1
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  if (audio.state === "suspended") {
    audio.resume();
  }
}

function setSound(on) {
  soundOn = on;
  if (master !== null) {
    master.gain.value = on ? 1 : 0;
  }
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch (error) {
    // saving isn't available here
  }
}

function loadSoundSetting() {
  try {
    return localStorage.getItem(SOUND_KEY) !== "off";
  } catch (error) {
    return true;
  }
}

// A short wooden tick when a cell changes. Laying track ticks higher.
function playClick(laidTrack) {
  if (audio === null) {
    return;
  }
  const now = audio.currentTime;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = "triangle";
  tone.frequency.value = laidTrack ? 1100 : 650;
  volume.gain.setValueAtTime(0.12, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
  tone.connect(volume);
  volume.connect(master);
  tone.start(now);
  tone.stop(now + 0.07);
}

// A burst of hiss, shaped by a filter: used for chugs and steam.
function playHiss(start, length, loudness, filterType, pitch) {
  const source = audio.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const filter = audio.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = pitch;
  const volume = audio.createGain();
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(loudness, start + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(filter);
  filter.connect(volume);
  volume.connect(master);
  source.start(start);
  source.stop(start + length + 0.05);
}

// One "chuff" of the steam engine. Every other one is a bit stronger.
function playChug(strong) {
  if (audio === null) {
    return;
  }
  playHiss(audio.currentTime, 0.14, strong ? 0.35 : 0.18, "bandpass", 500);
}

// The steam whistle: two notes sounding together, plus a breath of steam.
// It plays twice: a short toot and then a long one.
function playWhistle() {
  if (audio === null) {
    return;
  }
  const now = audio.currentTime;
  blowWhistle(now, 0.25);
  blowWhistle(now + 0.4, 0.9);
}

function blowWhistle(start, length) {
  for (const pitch of [587, 740]) {
    const tone = audio.createOscillator();
    tone.type = "sawtooth";
    tone.frequency.setValueAtTime(pitch * 0.97, start);
    tone.frequency.linearRampToValueAtTime(pitch, start + 0.08);
    const soften = audio.createBiquadFilter();
    soften.type = "lowpass";
    soften.frequency.value = 1800;
    const volume = audio.createGain();
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.exponentialRampToValueAtTime(0.06, start + 0.06);
    volume.gain.setValueAtTime(0.06, start + length);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + length + 0.25);
    tone.connect(soften);
    soften.connect(volume);
    volume.connect(master);
    tone.start(start);
    tone.stop(start + length + 0.3);
  }
  playHiss(start, length + 0.2, 0.04, "bandpass", 2200);
}

// The locomotive pulls into station B: a squeal of brakes and a big hiss
// of steam.
function playArrival() {
  if (audio === null) {
    return;
  }
  const now = audio.currentTime;
  playBrakes(now);
  playHiss(now + 0.1, 1.6, 0.25, "highpass", 2500);
}

// The whole train is in the station: the station bell rings twice.
function playStationBell() {
  if (audio === null) {
    return;
  }
  const now = audio.currentTime;
  playBell(now);
  playBell(now + 0.35);
}

function playBrakes(start) {
  const tone = audio.createOscillator();
  tone.type = "sine";
  tone.frequency.setValueAtTime(2300, start);
  tone.frequency.linearRampToValueAtTime(1900, start + 0.45);
  const volume = audio.createGain();
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(0.05, start + 0.05);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
  tone.connect(volume);
  volume.connect(master);
  tone.start(start);
  tone.stop(start + 0.55);
}

// A bell is a mix of tones at odd ratios that all ring out and fade slowly.
function playBell(start) {
  const parts = [
    { ratio: 1, loudness: 0.18 },
    { ratio: 2.76, loudness: 0.08 },
    { ratio: 5.4, loudness: 0.04 },
  ];
  for (const part of parts) {
    const tone = audio.createOscillator();
    tone.type = "sine";
    tone.frequency.value = 880 * part.ratio;
    const volume = audio.createGain();
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.exponentialRampToValueAtTime(part.loudness, start + 0.005);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 1.6 / part.ratio);
    tone.connect(volume);
    volume.connect(master);
    tone.start(start);
    tone.stop(start + 1.7);
  }
}