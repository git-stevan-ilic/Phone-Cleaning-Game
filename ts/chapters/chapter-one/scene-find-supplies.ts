/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, supplyTray, findSuppliesLayout } from "./chapter-one-assets.js";
import { isInsideElement, waitForTaps, tapHotspot } from "../../scene-helpers.js";
import { findSuppliesScript } from "./chapter-one-script.js";
import { hintElement } from "../../ui/hint-system.js";
import type { Scene, SceneContext, ScenePosition } from "../../types/scene-types.js";
import type { DialogueSequence } from "../../types/dialogue-types.js";

interface SupplySpot{
    itemID:   string;
    label:    string;
    position: ScenePosition;
    script:   DialogueSequence;
}

const kitchenSpots:SupplySpot[] = [
    {itemID:"gloves", label:"Under the Sink",  position:findSuppliesLayout.sinkCabinet, script:findSuppliesScript.gloves},
    {itemID:"cloth",  label:"Kitchen Drawer",  position:findSuppliesLayout.clothDrawer, script:findSuppliesScript.cloth}
];
const bathroomSpots:SupplySpot[] = [
    {itemID:"brush",  label:"Toothbrush Cup",  position:findSuppliesLayout.brushCup,    script:findSuppliesScript.brush},
    {itemID:"swabs",  label:"Bathroom Drawer", position:findSuppliesLayout.swabDrawer,  script:findSuppliesScript.swabs}
];

/*--Interactions------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function collectSpots(context:SceneContext, spots:SupplySpot[], onFound:()=>void):Promise<void>{
    const hotspots = spots.map((spot)=>context.addHotspot(spot.itemID, spot.label, spot.position));
    const found    = new Set<string>();

    context.setHint(()=>{
        const hotspot = hotspots[spots.findIndex((spot)=>!found.has(spot.itemID))];
        if(hotspot) hintElement(hotspot);
    });
    await waitForTaps(context.sceneLayer, context.signal, async(point)=>{
        const index   = spots.findIndex((spot, spotIndex)=>!found.has(spot.itemID) && isInsideElement(point, hotspots[spotIndex] as HTMLElement));
        const spot    = spots[index];
        const hotspot = hotspots[index];
        if(!spot || !hotspot) return false;
        found.add(spot.itemID);
        hotspot.classList.add("is-found");
        context.collectTrayItem(spot.itemID);
        onFound();
        await context.playDialogue(spot.script);
        return found.size === spots.length;
    });
    context.setHint(null);
    hotspots.forEach((hotspot)=>hotspot.remove());
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runFindSupplies(context:SceneContext):Promise<void>{
    let foundCount = 0;

    const onFound = ():void=>{
        foundCount++;
        context.updateObjective("find-supplies", foundCount);
    };
    context.setObjectives([
        {objectiveID:"find-supplies", text:"Find the cleaning supplies", total:4},
        {objectiveID:"check-cabinet", text:"Check the medicine cabinet", total:null}
    ]);
    context.showTray(supplyTray, []);
    await context.playDialogue(findSuppliesScript.intro);

    await collectSpots(context, kitchenSpots, onFound);
    await tapHotspot(context, "bathroom-door", "Bathroom", findSuppliesLayout.bathroomDoor);
    await context.setBackground(backgrounds.bathroom);
    await collectSpots(context, bathroomSpots, onFound);

    await tapHotspot(context, "medicine-cabinet", "Medicine Cabinet", findSuppliesLayout.medicineCab);
    await context.playDialogue(findSuppliesScript.cabinet);
    context.completeObjective("check-cabinet");
    await context.wait(800);
};
export const sceneFindSupplies:Scene = {
    sceneID:    "find-supplies",
    title:      "What Do I Need?",
    background: backgrounds.kitchenMorning,
    run:        runFindSupplies
};