const enterHandlers = new Map();
const leaveHandlers = new Map();
const overlayStack = [];
let activeScreen = "title-screen";
export function getElement(elementID) {
    const element = document.getElementById(elementID);
    if (!element)
        throw new Error(`Missing element #${elementID}`);
    return element;
}
;
function runHandlers(handlers, screenID) {
    const set = handlers.get(screenID);
    if (!set)
        return;
    set.forEach((handler) => handler());
}
;
function addHandler(handlers, screenID, handler) {
    const set = handlers.get(screenID) ?? new Set();
    set.add(handler);
    handlers.set(screenID, set);
    return () => set.delete(handler);
}
;
export function onScreenEnter(screenID, handler) {
    return addHandler(enterHandlers, screenID, handler);
}
;
export function onScreenLeave(screenID, handler) {
    return addHandler(leaveHandlers, screenID, handler);
}
;
export function getActiveScreen() {
    return activeScreen;
}
;
export function showScreen(screenID) {
    if (screenID === activeScreen)
        return;
    const previous = activeScreen;
    runHandlers(leaveHandlers, previous);
    getElement(previous).classList.remove("is-active");
    getElement(screenID).classList.add("is-active");
    activeScreen = screenID;
    runHandlers(enterHandlers, screenID);
}
;
export function isOverlayOpen(overlayID) {
    return overlayStack.includes(overlayID);
}
;
export function isAnyOverlayOpen() {
    return overlayStack.length > 0;
}
;
export function openOverlay(overlayID) {
    if (isOverlayOpen(overlayID))
        return;
    const overlay = getElement(overlayID);
    overlay.parentElement?.appendChild(overlay);
    overlay.hidden = false;
    overlayStack.push(overlayID);
}
;
export function closeOverlay(overlayID) {
    const index = overlayStack.indexOf(overlayID);
    if (index === -1)
        return;
    getElement(overlayID).hidden = true;
    overlayStack.splice(index, 1);
}
;
//# sourceMappingURL=screen-manager.js.map