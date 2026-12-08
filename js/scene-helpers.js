import { hintElement } from "./ui/hint-system.js";
import { getImage } from "./asset-loader.js";
const markerTime = 1600;
const warningTime = 2600;
const holdStep = 50;
export function createAbortError() {
    return new DOMException("Scene aborted", "AbortError");
}
;
export function requireImage(path) {
    const image = getImage(path);
    if (!image)
        throw new Error(`Missing image ${path}`);
    return image;
}
;
export function isInsideElement(point, element) {
    const bounds = element.getBoundingClientRect();
    return point.x >= bounds.left && point.x <= bounds.right && point.y >= bounds.top && point.y <= bounds.bottom;
}
;
export function flashPoint(context, point) {
    const marker = document.createElement("div");
    marker.className = "spot-marker";
    marker.style.left = `${point.x}px`;
    marker.style.top = `${point.y}px`;
    context.sceneRoot.appendChild(marker);
    window.setTimeout(() => marker.remove(), markerTime);
}
;
export function showWarning(context, text) {
    context.sceneRoot.querySelectorAll(".minigame-warning").forEach((warning) => warning.remove());
    const warning = document.createElement("div");
    warning.className = "minigame-warning";
    warning.textContent = text;
    context.sceneRoot.appendChild(warning);
    window.setTimeout(() => warning.remove(), warningTime);
}
;
export function createHud(context) {
    const hud = document.createElement("div");
    hud.className = "minigame-hud";
    context.sceneRoot.appendChild(hud);
    return hud;
}
;
export function setInstruction(hud, text) {
    let instruction = hud.querySelector(".minigame-instruction");
    if (text === null) {
        instruction?.remove();
        return;
    }
    if (!instruction) {
        instruction = document.createElement("p");
        instruction.className = "minigame-instruction";
        hud.prepend(instruction);
    }
    instruction.textContent = text;
}
;
export function hintTraySlot(itemID) {
    const slot = document.querySelector(`.tray-slot[data-item-id="${itemID}"]`);
    if (slot)
        hintElement(slot);
}
;
export function waitForTaps(target, signal, onTap) {
    return new Promise((resolve, reject) => {
        if (signal.aborted) {
            reject(createAbortError());
            return;
        }
        let isBusy = false;
        const cleanup = () => {
            target.removeEventListener("pointerdown", handleTap);
            signal.removeEventListener("abort", handleAbort);
        };
        const handleAbort = () => {
            cleanup();
            reject(createAbortError());
        };
        const handleTap = (event) => {
            if (isBusy)
                return;
            isBusy = true;
            Promise.resolve(onTap({ x: event.clientX, y: event.clientY })).then((isDone) => {
                isBusy = false;
                if (!isDone)
                    return;
                cleanup();
                resolve();
            }).catch((error) => {
                cleanup();
                reject(error);
            });
        };
        target.addEventListener("pointerdown", handleTap);
        signal.addEventListener("abort", handleAbort, { once: true });
    });
}
;
export function waitForHold(element, duration, signal, onProgress) {
    return new Promise((resolve, reject) => {
        if (signal.aborted) {
            reject(createAbortError());
            return;
        }
        let held = 0;
        let timer = 0;
        const stopHold = () => {
            window.clearInterval(timer);
            held = 0;
            onProgress(0);
        };
        const cleanup = () => {
            window.clearInterval(timer);
            element.removeEventListener("pointerdown", startHold);
            ["pointerup", "pointerleave", "pointercancel"].forEach((name) => element.removeEventListener(name, stopHold));
            signal.removeEventListener("abort", handleAbort);
        };
        const handleAbort = () => {
            cleanup();
            reject(createAbortError());
        };
        const startHold = (event) => {
            event.preventDefault();
            window.clearInterval(timer);
            timer = window.setInterval(() => {
                held += holdStep;
                onProgress(Math.min(1, held / duration));
                if (held < duration)
                    return;
                cleanup();
                resolve();
            }, holdStep);
        };
        element.addEventListener("pointerdown", startHold);
        ["pointerup", "pointerleave", "pointercancel"].forEach((name) => element.addEventListener(name, stopHold));
        signal.addEventListener("abort", handleAbort, { once: true });
    });
}
;
export async function tapHotspot(context, hotspotID, label, position) {
    const hotspot = context.addHotspot(hotspotID, label, position);
    context.setHint(() => hintElement(hotspot));
    await context.waitForClick(hotspot);
    context.setHint(null);
    hotspot.remove();
}
;
//# sourceMappingURL=scene-helpers.js.map