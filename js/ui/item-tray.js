import { getElement } from "../screen-manager.js";
import { playSfx } from "../audio-manager.js";
const slots = new Map();
const collectedIDs = new Set();
const handlers = new Set();
function createSlot(item, isCollected) {
    const slot = document.createElement("button");
    const image = document.createElement("img");
    slot.type = "button";
    slot.className = isCollected ? "tray-slot" : "tray-slot is-empty";
    slot.dataset.itemId = item.itemID;
    slot.title = item.label;
    slot.setAttribute("aria-label", item.label);
    image.src = item.image;
    image.alt = "";
    slot.appendChild(image);
    slot.addEventListener("click", () => {
        if (!collectedIDs.has(item.itemID))
            return;
        handlers.forEach((handler) => handler(item.itemID));
    });
    return slot;
}
;
export function showTray(items, collected) {
    const tray = getElement("item-tray");
    tray.replaceChildren();
    slots.clear();
    collectedIDs.clear();
    handlers.clear();
    collected.forEach((itemID) => collectedIDs.add(itemID));
    items.forEach((item) => {
        const slot = createSlot(item, collectedIDs.has(item.itemID));
        slots.set(item.itemID, slot);
        tray.appendChild(slot);
    });
    tray.hidden = false;
}
;
export function hideTray() {
    const tray = getElement("item-tray");
    tray.hidden = true;
    tray.replaceChildren();
    slots.clear();
    collectedIDs.clear();
    handlers.clear();
}
;
export function collectTrayItem(itemID) {
    const slot = slots.get(itemID);
    if (!slot || collectedIDs.has(itemID))
        return;
    collectedIDs.add(itemID);
    slot.classList.remove("is-empty");
    slot.classList.add("is-new");
    slot.addEventListener("animationend", () => slot.classList.remove("is-new"), { once: true });
    playSfx("item-pickup");
}
;
export function selectTrayItem(itemID) {
    slots.forEach((slot, slotID) => slot.classList.toggle("is-selected", slotID === itemID));
}
;
export function onTraySelect(handler) {
    handlers.add(handler);
}
;
export function isTrayItemCollected(itemID) {
    return collectedIDs.has(itemID);
}
;
//# sourceMappingURL=item-tray.js.map