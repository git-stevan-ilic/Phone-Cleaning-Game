import { createHud } from "../scene-helpers.js";
const storageKey = "phone-cleaning-game-reputation";
const maxPoints = 100;
const pulseTime = 900;
const gainTime = 1200;
export function getReputation() {
    try {
        const value = Number(localStorage.getItem(storageKey) ?? 0);
        if (!Number.isFinite(value))
            return 0;
        return Math.min(maxPoints, Math.max(0, value));
    }
    catch {
        return 0;
    }
}
;
function saveReputation(points) {
    try {
        localStorage.setItem(storageKey, String(points));
    }
    catch {
        console.warn(`Reputation save failed`);
    }
}
;
export function resetReputation() {
    saveReputation(0);
}
;
function createNode(tag, className, text = null) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== null)
        node.textContent = text;
    return node;
}
;
export function showReputationMeter(context) {
    const hud = createHud(context);
    const meter = createNode("div", "reputation-meter");
    const body = createNode("div", "reputation-body");
    const bar = createNode("div", "reputation-bar");
    const fill = createNode("div", "reputation-fill");
    const value = createNode("span", "reputation-value");
    bar.appendChild(fill);
    body.append(createNode("span", "reputation-label", "Reputation"), bar);
    meter.append(body, value);
    hud.appendChild(meter);
    const render = () => {
        const points = getReputation();
        fill.style.width = `${points}%`;
        value.textContent = `${points}%`;
    };
    const showGain = (points) => {
        const gain = createNode("span", "reputation-gain", `+${points}`);
        meter.appendChild(gain);
        meter.classList.remove("is-pulse");
        void meter.offsetWidth;
        meter.classList.add("is-pulse");
        window.setTimeout(() => meter.classList.remove("is-pulse"), pulseTime);
        window.setTimeout(() => gain.remove(), gainTime);
    };
    const add = (points) => {
        const gained = Math.round(Math.max(0, points));
        saveReputation(Math.min(maxPoints, getReputation() + gained));
        render();
        if (gained > 0)
            showGain(gained);
    };
    const destroy = () => {
        hud.remove();
    };
    render();
    return {
        add: add,
        destroy: destroy
    };
}
;
//# sourceMappingURL=reputation-meter.js.map