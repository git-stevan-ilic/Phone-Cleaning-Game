/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { isInsideElement, waitForTaps, tapHotspot } from "../../scene-helpers.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { backgrounds, phoneGuyLayout } from "./chapter-two-assets.js";
import { phoneGuyScript } from "./chapter-two-script.js";
import { hintElement } from "../../ui/hint-system.js";
import type { Scene, SceneContext, ScenePosition } from "../../types/scene-types.js";
import type { ReputationMeter } from "../../mechanics/reputation-meter.js";
import type { DialogueSequence } from "../../types/dialogue-types.js";

interface Stall{
    stallID:  string;
    label:    string;
    position: ScenePosition;
    script:   DialogueSequence;
}

const stallPoints = 10;
const stalls:Stall[] = [
    {stallID:"flower-stall",  label:"Flower Stall",  position:phoneGuyLayout.flowerStall,  script:phoneGuyScript.flowerStall},
    {stallID:"produce-stall", label:"Produce Stall", position:phoneGuyLayout.produceStall, script:phoneGuyScript.produceStall},
    {stallID:"honey-stall",   label:"Honey Stall",   position:phoneGuyLayout.honeyStall,   script:phoneGuyScript.honeyStall}
];

/*--Flyers------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function handOutFlyers(context:SceneContext, reputation:ReputationMeter):Promise<void>{
    const hotspots = stalls.map((stall)=>context.addHotspot(stall.stallID, stall.label, stall.position));
    const visited  = new Set<string>();

    context.setHint(()=>{
        const hotspot = hotspots[stalls.findIndex((stall)=>!visited.has(stall.stallID))];
        if(hotspot) hintElement(hotspot);
    });
    await waitForTaps(context.sceneLayer, context.signal, async(point)=>{
        const index   = stalls.findIndex((stall, stallIndex)=>!visited.has(stall.stallID) && isInsideElement(point, hotspots[stallIndex] as HTMLElement));
        const stall   = stalls[index];
        const hotspot = hotspots[index];
        if(!stall || !hotspot) return false;
        visited.add(stall.stallID);
        hotspot.classList.add("is-found");
        context.updateObjective("hand-flyers", visited.size);
        await context.playDialogue(stall.script);
        reputation.add(stallPoints);
        return visited.size === stalls.length;
    });
    context.setHint(null);
    hotspots.forEach((hotspot)=>hotspot.remove());
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runPhoneGuy(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"find-truck",  text:"Find Tasha's food truck",      total:null},
        {objectiveID:"hand-flyers", text:"Hand out flyers at the stalls", total:stalls.length}
    ]);
    const reputation = showReputationMeter(context);
    await context.playDialogue(phoneGuyScript.arrival);
    await tapHotspot(context, "food-truck", "Tasha's Food Truck", phoneGuyLayout.foodTruck);
    context.completeObjective("find-truck");

    const tasha  = context.addCharacter("tasha", "happy", phoneGuyLayout.tashaX);
    const denise = context.addCharacter("denise", "happy", phoneGuyLayout.deniseX);
    await context.playDialogue(phoneGuyScript.truck);
    tasha.remove();
    denise.remove();

    await handOutFlyers(context, reputation);

    context.addCharacter("denise", "happy", phoneGuyLayout.deniseX);
    await context.playDialogue(phoneGuyScript.outro);
    await context.wait(1000);
};

export const scenePhoneGuy:Scene = {
    sceneID:    "phone-guy",
    title:      "You're the Phone Guy!",
    background: backgrounds.farmersMarket,
    run:        runPhoneGuy
};