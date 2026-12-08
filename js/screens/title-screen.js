import { coreAssets, preloadAssets } from "../asset-loader.js";
import { getElement, showScreen } from "../screen-manager.js";
import { unlockAudio, playSfx } from "../audio-manager.js";
import { lockLandscape } from "./rotate-screen.js";
function updateProgress(loaded, total) {
    const percent = total === 0 ? 100 : Math.round((loaded / total) * 100);
    getElement("loading-bar-fill").style.width = `${percent}%`;
    getElement("loading-text").textContent = `Loading ${percent}%`;
}
;
function finishLoading() {
    getElement("title-screen").classList.add("is-loaded");
    getElement("title-start-button").disabled = false;
}
;
async function enterFullscreen() {
    const root = document.documentElement;
    if (document.fullscreenElement || !root.requestFullscreen)
        return;
    try {
        await root.requestFullscreen({ navigationUI: "hide" });
        await lockLandscape();
    }
    catch {
        console.warn(`Fullscreen unavailable`);
    }
}
;
function handleStart() {
    unlockAudio();
    playSfx("button-click");
    void enterFullscreen();
    showScreen("chapter-select");
}
;
export async function initTitleScreen() {
    getElement("title-start-button").addEventListener("click", handleStart, { once: true });
    await preloadAssets(coreAssets, updateProgress);
    finishLoading();
}
;
//# sourceMappingURL=title-screen.js.map