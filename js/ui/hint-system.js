import { getElement, isAnyOverlayOpen } from "../screen-manager.js";
const defaultIdleDelay = 10;
const highlightDuration = 6000;
let hintAction = null;
let idleDelay = defaultIdleDelay;
let idleSeconds = 0;
let ticker = 0;
function getHintButton() {
    return getElement("hint-button");
}
;
function resetIdle() {
    idleSeconds = 0;
    getHintButton().classList.remove("is-ready");
}
;
function isDialogueOpen() {
    return !getElement("dialogue-bubble").hidden;
}
;
function tick() {
    if (!hintAction)
        return;
    if (isAnyOverlayOpen() || isDialogueOpen())
        return;
    idleSeconds++;
    if (idleSeconds >= idleDelay)
        getHintButton().classList.add("is-ready");
}
;
function runHint() {
    if (!hintAction)
        return;
    resetIdle();
    hintAction();
}
;
export function initHints() {
    getElement("chapter-scene").addEventListener("pointerdown", (event) => {
        const target = event.target;
        if (target.closest("#hint-button"))
            return;
        resetIdle();
    });
    getHintButton().addEventListener("click", runHint);
    getHintButton().disabled = true;
}
;
export function startHints(delay = defaultIdleDelay) {
    stopHints();
    idleDelay = Math.max(1, delay);
    resetIdle();
    ticker = window.setInterval(tick, 1000);
}
;
export function stopHints() {
    window.clearInterval(ticker);
    hintAction = null;
    getHintButton().disabled = true;
    resetIdle();
}
;
export function setHint(action) {
    hintAction = action;
    getHintButton().disabled = action === null;
    resetIdle();
}
;
export function hintElement(element) {
    const clear = () => element.classList.remove("is-hinted");
    element.classList.add("is-hinted");
    element.addEventListener("pointerdown", clear, { once: true });
    window.setTimeout(clear, highlightDuration);
}
;
//# sourceMappingURL=hint-system.js.map