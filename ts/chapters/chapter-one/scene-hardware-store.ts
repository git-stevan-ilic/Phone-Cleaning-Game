/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, itemImages, supplyTray, hardwareStoreLayout } from "./chapter-one-assets.js";
import { isInsideElement, waitForTaps, tapHotspot } from "../../scene-helpers.js";
import { hardwareStoreScript } from "./chapter-one-script.js";
import { hintElement } from "../../ui/hint-system.js";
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
    {productID:"ipa",           image:itemImages.ipa,           position:hardwareStoreLayout.ipa,           script:hardwareStoreScript.ipa,           isNeeded:true},
    {productID:"toothpicks",    image:itemImages.toothpicks,    position:hardwareStoreLayout.toothpicks,    script:hardwareStoreScript.toothpicks,    isNeeded:true},
    {productID:"windowCleaner", image:itemImages.windowCleaner, position:hardwareStoreLayout.windowCleaner, script:hardwareStoreScript.windowCleaner, isNeeded:false},
    {productID:"bleach",        image:itemImages.bleach,        position:hardwareStoreLayout.bleach,        script:hardwareStoreScript.bleach,        isNeeded:false}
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
        context.collectTrayItem(product.productID);
        context.updateObjective("find-items", found.size);
        await context.playDialogue(product.script);
        return found.size === total;
    });
    context.setHint(null);
    items.forEach((item)=>item.remove());
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runHardwareStore(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"go-store",   text:"Go to Ray's Hardware",           total:null},
        {objectiveID:"find-items", text:"Find the alcohol and toothpicks", total:2},
        {objectiveID:"checkout",   text:"Check out at the counter",        total:null}
    ]);
    context.showTray(supplyTray, ["gloves", "cloth", "brush", "swabs"]);
    await context.playDialogue(hardwareStoreScript.street);
    await tapHotspot(context, "store-door", "Ray's Hardware", hardwareStoreLayout.storeDoor);
    context.completeObjective("go-store");

    await context.setBackground(backgrounds.hardwareStore);
    const ray = context.addCharacter("ray", "happy", hardwareStoreLayout.rayX);
    await context.playDialogue(hardwareStoreScript.greeting);
    ray.remove();

    await context.setBackground(backgrounds.storeShelf);
    await searchShelf(context);

    await context.setBackground(backgrounds.hardwareStore);
    context.addCharacter("ray", "neutral", hardwareStoreLayout.rayX);
    await tapHotspot(context, "checkout-counter", "Checkout Counter", hardwareStoreLayout.counter);
    await context.playDialogue(hardwareStoreScript.checkout);
    context.completeObjective("checkout");
    await context.wait(800);
};
export const sceneHardwareStore:Scene = {
    sceneID:    "hardware-store",
    title:      "Ray's Hardware",
    background: backgrounds.mainStreet,
    run:        runHardwareStore
};