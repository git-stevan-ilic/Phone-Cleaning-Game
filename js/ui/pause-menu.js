import { getElement, getActiveScreen, isOverlayOpen, openOverlay, closeOverlay } from "../screen-manager.js";
let exitHandler = null;
export function openPauseMenu() {
    if (getActiveScreen() !== "chapter-scene")
        return;
    if (isOverlayOpen("reward-popup") || isOverlayOpen("pause-menu"))
        return;
    openOverlay("pause-menu");
}
;
export function closePauseMenu() {
    closeOverlay("music-screen");
    closeOverlay("pause-menu");
}
;
export function setExitHandler(handler) {
    exitHandler = handler;
}
;
export function initPauseMenu() {
    getElement("pause-button").addEventListener("click", openPauseMenu);
    getElement("pause-resume-button").addEventListener("click", closePauseMenu);
    getElement("pause-music-button").addEventListener("click", () => openOverlay("music-screen"));
    getElement("pause-exit-button").addEventListener("click", () => {
        closePauseMenu();
        if (exitHandler)
            exitHandler();
    });
    document.addEventListener("visibilitychange", () => {
        if (document.hidden)
            openPauseMenu();
    });
}
;
//# sourceMappingURL=pause-menu.js.map