import { getSong, getNextSong, defaultSongID } from "./song-data.js";
import { getMusicSettings, updateMusicSettings } from "./game-state.js";
const sfxVolume = 0.7;
const voiceVolume = 1;
const duckLevel = 0.35;
const fadeTime = 0.15;
const musicPlayer = new Audio();
const listeners = new Set();
const voiceCache = new Map();
const numberOnes = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const numberTens = ["", "", "twenty", "thirty"];
let audioContext = null;
let musicGain = null;
let currentVoice = null;
let isUnlocked = false;
let isDucked = false;
let currentSong = getSong(getMusicSettings().songID) ?? getSong(defaultSongID);
function getTargetVolume() {
    const level = getMusicSettings().volume / 100;
    if (isDucked)
        return level * duckLevel;
    return level;
}
;
function applyVolume() {
    const target = getTargetVolume();
    if (audioContext && musicGain)
        musicGain.gain.setTargetAtTime(target, audioContext.currentTime, fadeTime);
    else
        musicPlayer.volume = target;
}
;
function notify() {
    const isPaused = getMusicSettings().isPaused;
    listeners.forEach((handler) => handler(currentSong, isPaused));
}
;
function loadSong(song) {
    currentSong = song;
    musicPlayer.src = song.file;
}
;
async function startPlayback() {
    if (!isUnlocked)
        return;
    if (getMusicSettings().isPaused)
        return;
    if (audioContext && audioContext.state === "suspended")
        await audioContext.resume();
    try {
        await musicPlayer.play();
    }
    catch {
        console.warn(`Music blocked for ${currentSong.title}`);
    }
}
;
function connectAudioGraph() {
    try {
        audioContext = new AudioContext();
        musicGain = audioContext.createGain();
        const source = audioContext.createMediaElementSource(musicPlayer);
        source.connect(musicGain).connect(audioContext.destination);
    }
    catch {
        audioContext = null;
        musicGain = null;
        console.warn(`Web Audio unavailable, using basic playback`);
    }
}
;
export function initAudio() {
    musicPlayer.preload = "auto";
    loadSong(currentSong);
    musicPlayer.addEventListener("ended", () => {
        playSong(getNextSong(currentSong.songID).songID);
    });
    musicPlayer.addEventListener("error", () => {
        console.warn(`Missing song ${currentSong.file}`);
    });
    document.addEventListener("visibilitychange", () => {
        if (document.hidden)
            musicPlayer.pause();
        else
            void startPlayback();
    });
}
;
export function unlockAudio() {
    if (isUnlocked)
        return;
    isUnlocked = true;
    connectAudioGraph();
    applyVolume();
    void startPlayback();
}
;
export function onMusicChange(handler) {
    listeners.add(handler);
    return () => listeners.delete(handler);
}
;
export function getCurrentSong() {
    return currentSong;
}
;
export function isMusicPaused() {
    return getMusicSettings().isPaused;
}
;
export function getMusicVolume() {
    return getMusicSettings().volume;
}
;
export function playSong(songID) {
    const song = getSong(songID);
    if (!song)
        return;
    updateMusicSettings({ songID: song.songID, isPaused: false });
    loadSong(song);
    void startPlayback();
    notify();
}
;
export function toggleMusic() {
    const isPaused = !getMusicSettings().isPaused;
    updateMusicSettings({ isPaused: isPaused });
    if (isPaused)
        musicPlayer.pause();
    else
        void startPlayback();
    notify();
    return isPaused;
}
;
export function setMusicVolume(volume) {
    const clamped = Math.min(100, Math.max(0, Math.round(volume)));
    updateMusicSettings({ volume: clamped });
    applyVolume();
}
;
export function setMusicDucked(value) {
    isDucked = value;
    applyVolume();
}
;
export function playSfx(name) {
    if (!isUnlocked)
        return null;
    const sound = new Audio(`assets/audio/sfx/${name}.mp3`);
    sound.volume = sfxVolume;
    sound.play().catch(() => undefined);
    return sound;
}
;
function numberWord(value) {
    if (value < 20)
        return numberOnes[value];
    const tens = numberTens[Math.floor(value / 10)];
    const rest = value % 10;
    if (rest === 0)
        return tens;
    return `${tens}-${numberOnes[rest]}`;
}
;
function getVoicePath(lineID) {
    const chapterID = Number(lineID.slice(2, lineID.indexOf("-")));
    return `assets/audio/voice/chapter-${numberWord(chapterID)}/${lineID}.mp3`;
}
;
function getVoice(lineID) {
    const cached = voiceCache.get(lineID);
    if (cached)
        return cached;
    const voice = new Audio(getVoicePath(lineID));
    voice.preload = "auto";
    voice.volume = voiceVolume;
    voice.addEventListener("error", () => console.warn(`Missing voice ${lineID}`), { once: true });
    voiceCache.set(lineID, voice);
    return voice;
}
;
export function preloadVoices(lineIDs) {
    lineIDs.forEach((lineID) => getVoice(lineID).load());
}
;
export function releaseVoices(keepIDs) {
    const keep = new Set(keepIDs);
    voiceCache.forEach((voice, lineID) => {
        if (keep.has(lineID) || voice === currentVoice)
            return;
        voice.removeAttribute("src");
        voice.load();
        voiceCache.delete(lineID);
    });
}
;
export function playVoice(lineID) {
    stopVoice();
    if (!isUnlocked)
        return;
    currentVoice = getVoice(lineID);
    currentVoice.currentTime = 0;
    currentVoice.play().catch(() => undefined);
}
;
export function stopVoice() {
    if (!currentVoice)
        return;
    currentVoice.pause();
    currentVoice.currentTime = 0;
    currentVoice = null;
}
;
export function pauseVoice() {
    if (currentVoice)
        currentVoice.pause();
}
;
export function resumeVoice() {
    if (!isUnlocked || !currentVoice || currentVoice.ended)
        return;
    currentVoice.play().catch(() => undefined);
}
;
//# sourceMappingURL=audio-manager.js.map