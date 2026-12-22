/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { createHud, isInsideElement, waitForTaps, tapHotspot } from "../../scene-helpers.js";
import { backgrounds, deviceImages, itemImages, countingDayLayout } from "./chapter-two-assets.js";
import { countingDayScript, earningsRows } from "./chapter-two-script.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { hintElement } from "../../ui/hint-system.js";
import { formatMoney } from "../../game-state.js";
import { playSfx } from "../../audio-manager.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

interface SortPhone{
    element: HTMLImageElement;
    isDirty: boolean;
    isDone:  boolean;
}

const dirtyFilter = "sepia(0.7) brightness(0.7) saturate(1.4)";
const cleanFilter = "brightness(1.1) drop-shadow(0 0 8px rgba(255, 255, 255, 0.7))";
const dirtyOrder  = [true, false, true, false];
const collectTime = 500;
const binHeight   = 21;

/*--Earnings----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createNode<K extends keyof HTMLElementTagNameMap>(tag:K, className:string, text:string | null = null):HTMLElementTagNameMap[K]{
    const node     = document.createElement(tag);
    node.className = className;
    if(text !== null) node.textContent = text;
    return node;
};
async function countEarnings(context:SceneContext):Promise<void>{
    const hud     = createHud(context);
    const panel   = createNode("div", "tally-panel");
    const list    = createNode("ul", "tally-list");
    const total   = createNode("span", "tally-total-value", formatMoney(0));
    const footer  = createNode("div", "tally-total");
    const rows    = earningsRows.map((row)=>{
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
    panel.append(createNode("h3", "tally-title", "Today's Earnings"), list, footer);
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
    await context.playDialogue(countingDayScript.total);
    hud.remove();
};

/*--Sorting-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function showBinLabel(bin:HTMLElement):void{
    const label = bin.querySelector<HTMLElement>(".hotspot-label");
    if(label) label.style.opacity = "1";
};
async function sortPhones(context:SceneContext):Promise<void>{
    context.addItem("dirty-bin", itemImages.dirtyBin, countingDayLayout.dirtyBin).style.pointerEvents = "none";
    context.addItem("clean-bin", itemImages.cleanBin, countingDayLayout.cleanBin).style.pointerEvents = "none";
    const dirtyBin = context.addHotspot("dirty-bin-drop", "Dirty Phones", {...countingDayLayout.dirtyBin, height:binHeight});
    const cleanBin = context.addHotspot("clean-bin-drop", "Clean & Ready", {...countingDayLayout.cleanBin, height:binHeight});
    const phones   = countingDayLayout.phones.map((position, index):SortPhone=>{
        const isDirty        = dirtyOrder[index] ?? false;
        const element        = context.addItem(`sort-phone-${index}`, deviceImages.phoneFront, position);
        element.style.filter = isDirty ? dirtyFilter : cleanFilter;
        return {element:element, isDirty:isDirty, isDone:false};
    });
    let selected:SortPhone | null = null;
    let sorted                    = 0;

    const select = (phone:SortPhone | null):void=>{
        selected = phone;
        phones.forEach((item)=>item.element.classList.toggle("is-selected", item === phone));
    };
    showBinLabel(dirtyBin);
    showBinLabel(cleanBin);
    context.setHint(()=>{
        if(selected){
            hintElement(selected.isDirty ? dirtyBin : cleanBin);
            return;
        }
        const next = phones.find((phone)=>!phone.isDone);
        if(next) hintElement(next.element);
    });
    await waitForTaps(context.sceneLayer, context.signal, (point)=>{
        const phone = phones.find((item)=>!item.isDone && isInsideElement(point, item.element));
        if(phone){
            select(phone);
            playSfx("button-click");
            return false;
        }
        if(!selected) return false;
        const target = isInsideElement(point, dirtyBin) ? "dirty" : isInsideElement(point, cleanBin) ? "clean" : null;
        if(!target) return false;
        if((target === "dirty") !== selected.isDirty){
            context.showToast(selected.isDirty ? "That one still needs cleaning!" : "That one's already clean!");
            return false;
        }
        const done  = selected;
        done.isDone = true;
        done.element.classList.remove("is-selected");
        done.element.classList.add("is-collected");
        window.setTimeout(()=>done.element.remove(), collectTime);
        playSfx("item-pickup");
        select(null);
        sorted++;
        context.updateObjective("sort-phones", sorted);
        return sorted === phones.length;
    });
    context.setHint(null);
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runCountingDay(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"count-earnings", text:"Count today's earnings",     total:earningsRows.length},
        {objectiveID:"sort-phones",    text:"Sort the phones into bins", total:countingDayLayout.phones.length},
        {objectiveID:"answer-door",    text:"Answer the door",            total:null}
    ]);
    showReputationMeter(context);
    context.addItem("cash", itemImages.cash, countingDayLayout.cash).style.pointerEvents = "none";
    await context.playDialogue(countingDayScript.intro);
    await countEarnings(context);

    await context.playDialogue(countingDayScript.system);
    await sortPhones(context);

    playSfx("doorbell");
    await tapHotspot(context, "front-door", "Front Door", countingDayLayout.door);
    context.completeObjective("answer-door");
    context.addCharacter("loretta", "happy", countingDayLayout.lorettaX);
    await context.playDialogue(countingDayScript.loretta);
    await context.wait(1200);
};

export const sceneCountingDay:Scene = {
    sceneID:    "counting-day",
    title:      "Counting the Day",
    background: backgrounds.kitchenEvening,
    run:        runCountingDay
};