/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, itemImages, bigOrderLayout, toolPrices } from "./chapter-three-assets.js";
import { showBudgetCounter, addPriceTag } from "../../mechanics/budget-counter.js";
import { isInsideElement, waitForTaps, tapHotspot } from "../../scene-helpers.js";
import { bigOrderScript } from "./chapter-three-script.js";
import { hintElement } from "../../ui/hint-system.js";
import { playSfx } from "../../audio-manager.js";
import type { Scene, SceneContext, ScenePosition } from "../../types/scene-types.js";
import type { BudgetCounter } from "../../mechanics/budget-counter.js";
import type { DialogueSequence } from "../../types/dialogue-types.js";

interface ShopTool{
    toolID:   string;
    image:    string;
    position: ScenePosition;
    price:    number;
    script:   DialogueSequence;
    isUseful: boolean;
}

const collectTime = 500;
const tools:ShopTool[] = [
    {toolID:"magnifierLamp", image:itemImages.magnifierLamp, position:bigOrderLayout.magnifierLamp, price:toolPrices.magnifierLamp, script:bigOrderScript.magnifierLamp, isUseful:true},
    {toolID:"workMat",       image:itemImages.workMat,       position:bigOrderLayout.workMat,       price:toolPrices.workMat,       script:bigOrderScript.workMat,       isUseful:true},
    {toolID:"airCompressor", image:itemImages.airCompressor, position:bigOrderLayout.airCompressor, price:toolPrices.airCompressor, script:bigOrderScript.airCompressor, isUseful:false},
    {toolID:"brushKit",      image:itemImages.brushKit,      position:bigOrderLayout.brushKit,      price:toolPrices.brushKit,      script:bigOrderScript.brushKit,      isUseful:true},
    {toolID:"heatGun",       image:itemImages.heatGun,       position:bigOrderLayout.heatGun,       price:toolPrices.heatGun,       script:bigOrderScript.heatGun,       isUseful:false},
    {toolID:"uvBox",         image:itemImages.uvBox,         position:bigOrderLayout.uvBox,         price:toolPrices.uvBox,         script:bigOrderScript.uvBox,         isUseful:true}
];

/*--Shopping----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function buyTools(context:SceneContext, budget:BudgetCounter):Promise<void>{
    const items  = tools.map((tool)=>context.addItem(tool.toolID, tool.image, tool.position));
    const tags   = tools.map((tool)=>addPriceTag(context, tool.position, tool.price));
    const bought = new Set<string>();
    const total  = tools.filter((tool)=>tool.isUseful).length;

    context.setHint(()=>{
        const item = items[tools.findIndex((tool)=>tool.isUseful && !bought.has(tool.toolID))];
        if(item) hintElement(item);
    });
    await waitForTaps(context.sceneLayer, context.signal, async(point)=>{
        const index = tools.findIndex((tool, toolIndex)=>!bought.has(tool.toolID) && isInsideElement(point, items[toolIndex] as HTMLElement));
        const tool  = tools[index];
        const item  = items[index];
        const tag   = tags[index];
        if(!tool || !item || !tag) return false;
        if(!tool.isUseful || !budget.spend(tool.price)){
            await context.playDialogue(tool.script);
            return false;
        }
        bought.add(tool.toolID);
        tag.classList.add("is-sold");
        item.classList.add("is-collected");
        window.setTimeout(()=>item.remove(), collectTime);
        playSfx("item-pickup");
        context.updateObjective("buy-tools", bought.size);
        await context.playDialogue(tool.script);
        return bought.size === total;
    });
    context.setHint(null);
    items.forEach((item)=>item.remove());
    tags.forEach((tag)=>tag.remove());
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runBigOrder(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"buy-tools", text:"Buy the right tools on budget", total:tools.filter((tool)=>tool.isUseful).length},
        {objectiveID:"checkout",  text:"Check out at the counter",      total:null}
    ]);
    const ray = context.addCharacter("ray", "happy", bigOrderLayout.rayX);
    ray.style.pointerEvents = "none";
    await context.playDialogue(bigOrderScript.greeting);
    ray.remove();

    await context.setBackground(backgrounds.storeShelf);
    const budget = showBudgetCounter(context, bigOrderLayout.budget);
    await buyTools(context, budget);
    budget.destroy();

    await context.setBackground(backgrounds.hardwareStore);
    context.addCharacter("ray", "happy", bigOrderLayout.rayX).style.pointerEvents = "none";
    await tapHotspot(context, "checkout-counter", "Checkout Counter", bigOrderLayout.counter);
    playSfx("cash-register");
    await context.playDialogue(bigOrderScript.checkout);
    context.completeObjective("checkout");
    await context.wait(800);
};

export const sceneBigOrder:Scene = {
    sceneID:    "big-order",
    title:      "Ray's Big Order",
    background: backgrounds.hardwareStore,
    run:        runBigOrder
};