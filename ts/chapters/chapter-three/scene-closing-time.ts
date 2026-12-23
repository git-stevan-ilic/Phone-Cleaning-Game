/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { createHud, isInsideElement, waitForTaps } from "../../scene-helpers.js";
import { backgrounds, itemImages, shopLayout } from "./chapter-three-assets.js";
import { closingScript, earningsRows } from "./chapter-three-script.js";
import { hintElement } from "../../ui/hint-system.js";
import { formatMoney } from "../../game-state.js";
import { playSfx } from "../../audio-manager.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

const rayX         = 28;
const arrivalPause = 400;

/*--Earnings----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createNode<K extends keyof HTMLElementTagNameMap>(tag:K, className:string, text:string | null = null):HTMLElementTagNameMap[K]{
    const node     = document.createElement(tag);
    node.className = className;
    if(text !== null) node.textContent = text;
    return node;
};
async function countEarnings(context:SceneContext):Promise<void>{
    const hud    = createHud(context);
    const panel  = createNode("div", "tally-panel");
    const list   = createNode("ul", "tally-list");
    const footer = createNode("div", "tally-total");
    const total  = createNode("span", "tally-total-value", formatMoney(0));
    const rows   = earningsRows.map((row)=>{
        const item   = createNode("li", "");
        const button = createNode("button", "tally-row");
        button.type  = "button";
        button.append(createNode("span", "", `${row.customer} \u00B7 ${row.job}`), createNode("span", "tally-amount", formatMoney(row.amount)));
        item.appendChild(button);
        list.appendChild(item);
        return button;
    });
    const counted = new Set<number>();
    let sum       = 0;

    footer.append(createNode("span", "", "Total"), total);
    panel.append(createNode("h3", "tally-title", "Opening Day"), list, footer);
    hud.appendChild(panel);
    context.setHint(()=>{
        const row = rows.find((_row, index)=>!counted.has(index));
        if(row) hintElement(row);
    });
    await waitForTaps(panel, context.signal, (point)=>{
        const index = rows.findIndex((row, rowIndex)=>!counted.has(rowIndex) && isInsideElement(point, row));
        const row   = rows[index];
        const entry = earningsRows[index];
        if(!row || !entry) return false;
        counted.add(index);
        sum              += entry.amount;
        total.textContent = formatMoney(sum);
        row.classList.add("is-counted");
        playSfx("cash-register");
        context.updateObjective("count-earnings", counted.size);
        return counted.size === rows.length;
    });
    context.setHint(null);
    hud.remove();
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runClosingTime(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"count-earnings", text:"Count opening day's earnings", total:earningsRows.length}
    ]);
    const andre = context.addCharacter("andre", "happy", shopLayout.andreX);
    andre.style.pointerEvents = "none";
    context.addItem("cash", itemImages.cash, shopLayout.cash).style.pointerEvents = "none";
    await context.playDialogue(closingScript.intro);
    await countEarnings(context);
    await context.playDialogue(closingScript.total);
    andre.remove();

    playSfx("shop-bell");
    context.addCharacter("ray", "happy", rayX).style.pointerEvents = "none";
    await context.playDialogue(closingScript.ray);
    await context.wait(arrivalPause);
    context.addCharacter("earl", "happy", shopLayout.customerX).style.pointerEvents = "none";
    await context.playDialogue(closingScript.earl);
    await context.wait(arrivalPause);
    context.addCharacter("loretta", "happy", shopLayout.andreX).style.pointerEvents = "none";
    await context.playDialogue(closingScript.loretta);

    await context.playDialogue(closingScript.finale);
    await context.wait(1200);
};

export const sceneClosingTime:Scene = {
    sceneID:    "closing-time",
    title:      "Closing Time",
    background: backgrounds.shopFinished,
    run:        runClosingTime
};