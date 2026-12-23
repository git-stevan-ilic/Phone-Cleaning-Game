import { createHud, waitForTaps, isInsideElement } from "../scene-helpers.js";
import { hintElement } from "../ui/hint-system.js";
const openLabel = "Open";
const wrongTime = 300;
const defaultOptions = {
    title: "Today's Schedule",
    idleText: "Waiting for calls...",
    allowRepeat: false
};
function createNode(tag, className, text = null) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== null)
        node.textContent = text;
    return node;
}
;
function createCallerCard() {
    const card = createNode("div", "schedule-caller");
    const portrait = createNode("img", "schedule-caller-portrait");
    const details = createNode("div", "");
    portrait.alt = "";
    details.append(createNode("span", "schedule-caller-name"), createNode("span", "schedule-caller-request"));
    card.append(portrait, details);
    return card;
}
;
function createSlotButton(slot) {
    const button = createNode("button", "schedule-slot");
    button.type = "button";
    button.dataset.slot = slot.slotID;
    button.append(createNode("span", "schedule-time", slot.time), createNode("span", "schedule-name", openLabel));
    return button;
}
;
export function createScheduleBoard(context, slots, options = {}) {
    const settings = { ...defaultOptions, ...options };
    const hud = createHud(context);
    const board = createNode("div", "schedule-board");
    const list = createNode("ul", "schedule-slots");
    const caller = createCallerCard();
    const buttons = new Map();
    const assigned = new Map();
    slots.forEach((slot) => {
        const item = createNode("li", "");
        const button = createSlotButton(slot);
        buttons.set(slot.slotID, button);
        item.appendChild(button);
        list.appendChild(item);
    });
    board.append(createNode("h3", "schedule-title", settings.title), caller, list);
    hud.appendChild(board);
    const setCaller = (next) => {
        const portrait = caller.querySelector(".schedule-caller-portrait");
        const name = caller.querySelector(".schedule-caller-name");
        const request = caller.querySelector(".schedule-caller-request");
        caller.classList.toggle("is-active", next !== null);
        if (portrait)
            portrait.src = next ? next.portrait : "";
        if (name)
            name.textContent = next ? next.name : settings.idleText;
        if (request)
            request.textContent = next ? next.request : "";
    };
    const shake = (button) => {
        button.classList.remove("is-wrong");
        void button.offsetWidth;
        button.classList.add("is-wrong");
        window.setTimeout(() => button.classList.remove("is-wrong"), wrongTime);
    };
    const waitForBooking = async (slotID, customerName) => {
        const target = buttons.get(slotID);
        let mistakes = 0;
        if (!target)
            return mistakes;
        context.setHint(() => hintElement(target));
        await waitForTaps(board, context.signal, (point) => {
            const entry = [...buttons.entries()].find(([, button]) => isInsideElement(point, button));
            if (!entry)
                return false;
            const [entryID, button] = entry;
            if (assigned.has(entryID) && !settings.allowRepeat)
                return false;
            if (entryID !== slotID) {
                mistakes++;
                shake(button);
                return false;
            }
            const names = [...(assigned.get(entryID) ?? []), customerName];
            const name = button.querySelector(".schedule-name");
            assigned.set(entryID, names);
            button.classList.add("is-filled");
            if (name)
                name.textContent = names.join(", ");
            return true;
        });
        context.setHint(null);
        return mistakes;
    };
    const destroy = () => {
        hud.remove();
    };
    setCaller(null);
    return {
        setCaller: setCaller,
        waitForBooking: waitForBooking,
        destroy: destroy
    };
}
;
//# sourceMappingURL=schedule-board.js.map