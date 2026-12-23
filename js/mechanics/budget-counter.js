import { formatMoney } from "../game-state.js";
import { createHud } from "../scene-helpers.js";
const spendTime = 600;
const stageAspect = 16 / 9;
const tagGap = 0.5;
function createNode(tag, className, text = null) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== null)
        node.textContent = text;
    return node;
}
;
export function addPriceTag(context, position, price) {
    const tag = createNode("span", "price-tag", formatMoney(price));
    tag.style.left = `${position.x + position.width / 2}%`;
    tag.style.top = `${position.y + position.width * stageAspect + tagGap}%`;
    context.sceneLayer.appendChild(tag);
    return tag;
}
;
export function showBudgetCounter(context, budget) {
    const hud = createHud(context);
    const counter = createNode("div", "budget-counter");
    const row = createNode("div", "budget-row");
    const value = createNode("span", "budget-value", formatMoney(budget));
    const bar = createNode("div", "budget-bar");
    const fill = createNode("div", "budget-fill");
    row.append(createNode("span", "budget-label", "Tool Budget"), value);
    bar.appendChild(fill);
    counter.append(row, bar);
    hud.appendChild(counter);
    let remaining = budget;
    let timer = 0;
    const spend = (amount) => {
        if (amount > remaining)
            return false;
        remaining -= amount;
        value.textContent = formatMoney(remaining);
        fill.style.width = `${Math.round((remaining / budget) * 100)}%`;
        counter.classList.add("is-spending");
        window.clearTimeout(timer);
        timer = window.setTimeout(() => counter.classList.remove("is-spending"), spendTime);
        return true;
    };
    const destroy = () => {
        window.clearTimeout(timer);
        hud.remove();
    };
    return {
        spend: spend,
        getRemaining: () => remaining,
        destroy: destroy
    };
}
;
//# sourceMappingURL=budget-counter.js.map