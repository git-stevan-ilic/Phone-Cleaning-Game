/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { createHud, waitForTaps, tapHotspot, isInsideElement } from "../../scene-helpers.js";
import { backgrounds, businessIdeaLayout } from "./chapter-one-assets.js";
import { businessIdeaScript } from "./chapter-one-script.js";
import { hintElement } from "../../ui/hint-system.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";
import type { DialogueSequence } from "../../types/dialogue-types.js";

interface PriceRow{
    label:   string;
    options: number[];
    correct: number;
    script:  DialogueSequence;
}
interface FlyerPiece{
    pieceID:   string;
    slotLabel: string;
    text:      string;
}

const businessName = "John Young's Deep Cell Phone Cleaning Company";
const priceRows:PriceRow[] = [
    {label:"Phone Deep Clean",  options:[20, 40, 60], correct:40, script:businessIdeaScript.prices.slice(0, 1)},
    {label:"Tablet Deep Clean", options:[10, 20, 30], correct:20, script:businessIdeaScript.prices.slice(1, 2)}
];
const flyerPieces:FlyerPiece[] = [
    {pieceID:"name",   slotLabel:"Business Name", text:businessName},
    {pieceID:"prices", slotLabel:"Prices",        text:"Phone Deep Clean $40 \u00B7 Tablet Deep Clean $20"},
    {pieceID:"phone",  slotLabel:"Phone Number",  text:"Call / Book: 864-757-2704"},
    {pieceID:"est",    slotLabel:"Established",   text:"Greer, SC \u00B7 Est. 2019"}
];

/*--Helpers-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createNode<K extends keyof HTMLElementTagNameMap>(tag:K, className:string, text:string | null = null):HTMLElementTagNameMap[K]{
    const node     = document.createElement(tag);
    node.className = className;
    if(text !== null) node.textContent = text;
    return node;
};
function createPanel(hud:HTMLElement, title:string):HTMLElement{
    hud.querySelectorAll(".idea-panel").forEach((panel)=>panel.remove());
    const panel = createNode("div", "idea-panel");
    panel.appendChild(createNode("h3", "idea-title", title));
    hud.appendChild(panel);
    return panel;
};
function shake(element:HTMLElement):void{
    element.classList.remove("is-wrong");
    void element.offsetWidth;
    element.classList.add("is-wrong");
    element.addEventListener("animationend", ()=>element.classList.remove("is-wrong"), {once:true});
};

/*--Steps-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function nameBusiness(context:SceneContext, hud:HTMLElement):Promise<void>{
    const panel = createPanel(hud, "Name your business");
    const sign  = createNode("button", "idea-sign", "Tap to write the name");
    panel.appendChild(sign);
    context.setHint(()=>hintElement(sign));
    await waitForTaps(panel, context.signal, (point)=>isInsideElement(point, sign));
    sign.textContent = businessName;
    sign.classList.add("is-written");
    context.completeObjective("name-business");
    context.setHint(null);
    await context.playDialogue(businessIdeaScript.name);
};
async function setPrices(context:SceneContext, hud:HTMLElement):Promise<void>{
    const panel = createPanel(hud, "Set your prices");
    const chips = new Map<HTMLButtonElement, {row:PriceRow; value:number}>();
    const done  = new Set<PriceRow>();

    priceRows.forEach((row)=>{
        const element = createNode("div", "price-row");
        const options = createNode("div", "price-options");
        row.options.forEach((value)=>{
            const chip = createNode("button", "price-chip", `$${value}`);
            chips.set(chip, {row:row, value:value});
            options.appendChild(chip);
        });
        element.append(createNode("span", "price-label", row.label), options);
        panel.appendChild(element);
    });
    context.setHint(()=>{
        const target = [...chips.entries()].find(([, choice])=>!done.has(choice.row) && choice.value === choice.row.correct);
        if(target) hintElement(target[0]);
    });
    await waitForTaps(panel, context.signal, async(point)=>{
        const entry = [...chips.entries()].find(([chip])=>isInsideElement(point, chip));
        if(!entry) return false;
        const [chip, choice] = entry;
        if(done.has(choice.row)) return false;
        if(choice.value !== choice.row.correct){
            shake(chip);
            return false;
        }
        chip.classList.add("is-selected");
        done.add(choice.row);
        context.updateObjective("set-prices", done.size);
        await context.playDialogue(choice.row.script);
        return done.size === priceRows.length;
    });
    context.setHint(null);
};
async function makeFlyer(context:SceneContext, hud:HTMLElement):Promise<void>{
    const panel   = createPanel(hud, "Make your flyer");
    const flyer   = createNode("div", "idea-flyer");
    const tray    = createNode("div", "flyer-pieces");
    const slots   = new Map<string, HTMLElement>();
    const buttons = new Map<string, HTMLButtonElement>();
    const placed  = new Set<string>();

    flyerPieces.forEach((piece)=>{
        const slot          = createNode("div", "flyer-slot", piece.slotLabel);
        const button        = createNode("button", "flyer-piece", piece.slotLabel);
        slot.dataset.pieceId = piece.pieceID;
        slots.set(piece.pieceID, slot);
        buttons.set(piece.pieceID, button);
        flyer.appendChild(slot);
        tray.appendChild(button);
    });
    panel.append(flyer, tray);
    context.setHint(()=>{
        const next   = flyerPieces.find((piece)=>!placed.has(piece.pieceID));
        const button = next ? buttons.get(next.pieceID) : undefined;
        if(button) hintElement(button);
    });
    await waitForTaps(panel, context.signal, async(point)=>{
        const piece  = flyerPieces.find((item)=>!placed.has(item.pieceID) && isInsideElement(point, buttons.get(item.pieceID) as HTMLElement));
        if(!piece) return false;
        const slot   = slots.get(piece.pieceID);
        const button = buttons.get(piece.pieceID);
        if(!slot || !button) return false;
        placed.add(piece.pieceID);
        slot.textContent = piece.text;
        slot.classList.add("is-filled");
        button.classList.add("is-placed");
        context.updateObjective("make-flyer", placed.size);
        if(piece.pieceID === "phone") await context.playDialogue(businessIdeaScript.flyerNumber);
        return placed.size === flyerPieces.length;
    });
    context.setHint(null);
    await context.playDialogue(businessIdeaScript.flyerDone);
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runBusinessIdea(context:SceneContext):Promise<void>{
    const hud = createHud(context);

    context.setObjectives([
        {objectiveID:"name-business", text:"Name the business", total:null},
        {objectiveID:"set-prices",    text:"Set the prices",    total:priceRows.length},
        {objectiveID:"make-flyer",    text:"Make a flyer",      total:flyerPieces.length},
        {objectiveID:"pin-flyer",     text:"Pin the flyer up",  total:null}
    ]);
    await context.playDialogue(businessIdeaScript.reflect);
    await nameBusiness(context, hud);
    await setPrices(context, hud);
    await makeFlyer(context, hud);

    hud.querySelectorAll(".idea-panel").forEach((panel)=>panel.remove());
    await tapHotspot(context, "fridge", "Pin Flyer on Fridge", businessIdeaLayout.fridge);
    context.completeObjective("pin-flyer");
    context.showToast("Flyer pinned!");
    await context.playDialogue(businessIdeaScript.finale);
    await context.wait(1000);
};
export const sceneBusinessIdea:Scene = {
    sceneID:    "business-idea",
    title:      "The Idea",
    background: backgrounds.kitchenEvening,
    run:        runBusinessIdea
};