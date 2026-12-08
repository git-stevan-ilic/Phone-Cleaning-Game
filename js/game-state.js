import { defaultSongID } from "./song-data.js";
const storageKey = "phone-cleaning-game-save";
const saveVersion = 1;
const defaultVolume = 70;
const listeners = new Set();
let state = loadSave();
function createDefaultSave() {
    return {
        saveVersion: saveVersion,
        money: 0,
        chapters: [],
        music: { songID: defaultSongID, volume: defaultVolume, isPaused: false }
    };
}
;
function isValidSave(value) {
    if (typeof value !== "object" || value === null)
        return false;
    const save = value;
    if (save.saveVersion !== saveVersion)
        return false;
    if (typeof save.money !== "number")
        return false;
    if (!Array.isArray(save.chapters))
        return false;
    if (typeof save.music !== "object" || save.music === null)
        return false;
    return true;
}
;
function loadSave() {
    try {
        const raw = localStorage.getItem(storageKey);
        if (!raw)
            return createDefaultSave();
        const parsed = JSON.parse(raw);
        if (!isValidSave(parsed))
            return createDefaultSave();
        return parsed;
    }
    catch {
        return createDefaultSave();
    }
}
;
function persist() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(state));
    }
    catch {
        console.warn(`Save failed for ${storageKey}`);
    }
    listeners.forEach((handler) => handler(state));
}
;
export function onStateChange(handler) {
    listeners.add(handler);
    return () => listeners.delete(handler);
}
;
export function getMoney() {
    return state.money;
}
;
export function getStars() {
    return state.chapters.filter((chapter) => chapter.isComplete).length;
}
;
export function formatMoney(amount) {
    return `$${amount.toLocaleString("en-US")}`;
}
;
function getOrCreateProgress(chapterID) {
    const existing = state.chapters.find((chapter) => chapter.chapterID === chapterID);
    if (existing)
        return existing;
    const progress = { chapterID: chapterID, isComplete: false, resumeSceneIndex: null };
    state.chapters.push(progress);
    return progress;
}
;
export function isChapterComplete(chapterID) {
    const progress = state.chapters.find((chapter) => chapter.chapterID === chapterID);
    if (!progress)
        return false;
    return progress.isComplete;
}
;
export function getResumeSceneIndex(chapterID) {
    const progress = state.chapters.find((chapter) => chapter.chapterID === chapterID);
    if (!progress)
        return null;
    return progress.resumeSceneIndex;
}
;
export function setResumeSceneIndex(chapterID, sceneIndex) {
    const progress = getOrCreateProgress(chapterID);
    progress.resumeSceneIndex = sceneIndex;
    persist();
}
;
export function completeChapter(chapterID, rewardMoney) {
    const progress = getOrCreateProgress(chapterID);
    const isFirstCompletion = !progress.isComplete;
    progress.isComplete = true;
    progress.resumeSceneIndex = null;
    if (isFirstCompletion)
        state.money += rewardMoney;
    persist();
    return isFirstCompletion;
}
;
export function getMusicSettings() {
    return { ...state.music };
}
;
export function updateMusicSettings(changes) {
    state.music = { ...state.music, ...changes };
    persist();
}
;
//# sourceMappingURL=game-state.js.map