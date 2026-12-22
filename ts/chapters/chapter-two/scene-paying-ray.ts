/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { isInsideElement, waitForTaps, tapHotspot } from "../../scene-helpers.js";
import { backgrounds, itemImages, payingRayLayout } from "./chapter-two-assets.js";
import { payingRayScript } from "./chapter-two-script.js";
import { hintElement } from "../../ui/hint-system.js";
import { playSfx } from "../../audio-manager.js";
import type { Scene, SceneContext, ScenePosition } from "../../types/scene-types.js";
import type { DialogueSequence } from "../../types/dialogue-types.js";

interface ShelfProduct{
    productID: string;
    image:     string;
    position:  ScenePosition;
    script:    DialogueSequence;
    isNeeded:  boolean;
}

const collectTime = 500;
const shelfProducts:ShelfProduct[] = [
    {productID:"glovesBox",   image:itemImages.glovesBox,         position:payingRayLayout.glovesBox,   script:payingRayScript.glovesBox,   isNeeded:true},
    {productID:"paperTowels", image:itemImages.paperTowels,       position:payingRayLayout.paperTowels, script:payingRayScript.paperTowels, isNeeded:false},
    {productID:"clothPack",   image:itemImages.clothPack,         position:payingRayLayout.clothPack,   script:payingRayScript.clothPack,   isNeeded:true},
    {productID:"nailPolish",  image:itemImages.nailPolishRemover, position:payingRayLayout.nailPolish,  script:payingRayScript.nailPolish,  isNeeded:false},
    {productID:"ipaLarge",    image:itemImages.ipaLarge,          position:payingRayLayout.ipaLarge,    script:payingRayScript.ipaLarge,    isNeeded:true},
    {productID:"steelWool",   image:itemImages.steelWool,         position:payingRayLayout.steelWool,   script:payingRayScript.steelWool,   isNeeded:false},
    {productID:"swabsBox",    image:itemImages.swabsBox,          position:payingRayLayout.swabsBox,    script:payingRayScript.swabsBox,    isNeeded:true}
];

/*--Shelf-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function searchShelf(context:SceneContext):Promise<void>{
    const items = shelfProducts.map((product)=>context.addItem(product.productID, product.image, product.position));
    const found = new Set<string>();
    const total = shelfProducts.filter((product)=>product.isNeeded).length;

    context.setHint(()=>{
        const item = items[shelfProducts.findIndex((product)=>product.isNeeded && !found.has(product.productID))];
        if(item) hintElement(item);
    });
    await waitForTaps(context.sceneLayer, context.signal, async(point)=>{
        const index   = shelfProducts.findIndex((product, productIndex)=>!found.has(product.productID) && isInsideElement(point, items[productIndex] as HTMLElement));
        const product = shelfProducts[index];
        const item    = items[index];
        if(!product || !item) return false;
        if(!product.isNeeded){
            await context.playDialogue(product.script);
            return false;
        }
        found.add(product.productID);
        item.classList.add("is-collected");
        window.setTimeout(()=>item.remove(), collectTime);
        playSfx("item-pickup");
        context.updateObjective("buy-supplies", found.size);
        await context.playDialogue(product.script);
        return found.size === total;
    });
    context.setHint(null);
    items.forEach((item)=>item.remove());
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runPayingRay(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"pay-ray",      text:"Pay Mr. Ray back",         total:null},
        {objectiveID:"buy-supplies", text:"Find the bulk supplies",   total:4},
        {objectiveID:"checkout",     text:"Check out at the counter", total:null}
    ]);
    const ray = context.addCharacter("ray", "happy", payingRayLayout.rayX);
    await context.playDialogue(payingRayScript.greeting);

    const cash = context.addItem("cash", itemImages.cash, payingRayLayout.cash);
    context.setHint(()=>hintElement(cash));
    await context.waitForClick(cash);
    context.setHint(null);
    cash.classList.add("is-collected");
    window.setTimeout(()=>cash.remove(), collectTime);
    playSfx("cash-register");
    context.completeObjective("pay-ray");
    await context.playDialogue(payingRayScript.paid);
    ray.remove();

    await context.setBackground(backgrounds.storeShelf);
    await searchShelf(context);

    await context.setBackground(backgrounds.hardwareStore);
    context.addCharacter("ray", "happy", payingRayLayout.rayX);
    await tapHotspot(context, "checkout-counter", "Checkout Counter", payingRayLayout.counter);
    playSfx("cash-register");
    await context.playDialogue(payingRayScript.checkout);
    context.completeObjective("checkout");
    await context.wait(800);
};

export const scenePayingRay:Scene = {
    sceneID:    "paying-ray",
    title:      "Paying Ray Back",
    background: backgrounds.hardwareStore,
    run:        runPayingRay
};