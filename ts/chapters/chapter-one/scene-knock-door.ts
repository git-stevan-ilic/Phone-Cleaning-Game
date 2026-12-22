/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { requireImage, isInsideElement, flashPoint, waitForTaps } from "../../scene-helpers.js";
import { backgrounds, phoneImages, knockDoorLayout } from "./chapter-one-assets.js";
import { knockDoorScript } from "./chapter-one-script.js";
import { hintElement } from "../../ui/hint-system.js";
import { createDirtLayer } from "../../cleaning/dirt-layer.js";
import type { DirtLayer, NormalizedRect, Point } from "../../cleaning/dirt-layer.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

type ProblemID = "screen" | "port" | "speaker" | "case";
const problemOrder:ProblemID[] = ["screen", "port", "speaker", "case"];
const zones = knockDoorLayout.zones;

/*--Inspection--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function isInZone(point:Point, zone:NormalizedRect):boolean{
    return point.x >= zone.x && point.x <= zone.x + zone.width && point.y >= zone.y && point.y <= zone.y + zone.height;
};
function createInspectionLayer(context:SceneContext):DirtLayer{
    context.canvas.hidden       = false;
    context.canvas.style.cursor = "pointer";
    return createDirtLayer({
        canvas:         context.canvas,
        image:          requireImage(phoneImages.front),
        dirt:           [
            {type:"smudge", count:7,  area:zones.screen},
            {type:"grime",  count:5,  area:zones.screen},
            {type:"dust",   count:30, area:null},
            {type:"lint",   count:6,  area:zones.port},
            {type:"grime",  count:4,  area:zones.speaker}
        ],
        seed:           101,
        brushSize:      0.05,
        margin:         knockDoorLayout.phoneMargin,
        visibleOpacity: 1
    });
};
function getProblemAt(point:Point, layer:DirtLayer, caseItem:HTMLElement):ProblemID | null{
    if(isInsideElement(point, caseItem)) return "case";
    if(!layer.isOnPhone(point)) return null;
    const normalized = layer.toNormalized(point);
    if(isInZone(normalized, zones.port)) return "port";
    if(isInZone(normalized, zones.speaker)) return "speaker";
    if(isInZone(normalized, zones.screen)) return "screen";
    return null;
};
function hintProblem(context:SceneContext, layer:DirtLayer, caseItem:HTMLElement, found:Set<ProblemID>):void{
    const next = problemOrder.find((problem)=>!found.has(problem));
    if(!next) return;
    if(next === "case"){
        hintElement(caseItem);
        return;
    }
    const zone = zones[next];
    flashPoint(context, layer.toClient({x:zone.x + zone.width / 2, y:zone.y + zone.height / 2}));
};
async function inspectPhone(context:SceneContext, layer:DirtLayer, caseItem:HTMLElement):Promise<void>{
    const found = new Set<ProblemID>();
    context.setHint(()=>hintProblem(context, layer, caseItem, found));
    await waitForTaps(context.canvas, context.signal, async(point)=>{
        const problem = getProblemAt(point, layer, caseItem);
        if(!problem || found.has(problem)) return false;
        found.add(problem);
        context.updateObjective("inspect-phone", found.size);
        flashPoint(context, point);
        await context.playDialogue(knockDoorScript[problem]);
        return found.size === problemOrder.length;
    });
    context.setHint(null);
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runKnockDoor(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"answer-door",   text:"Answer the door",             total:null},
        {objectiveID:"inspect-phone", text:"Inspect Ms. Loretta's phone", total:4},
        {objectiveID:"take-phone",    text:"Take the phone",              total:null}
    ]);
    await context.playDialogue(knockDoorScript.morning);

    const door = context.addHotspot("front-door", "Front Door", knockDoorLayout.door);
    context.setHint(()=>hintElement(door));
    await context.waitForClick(door);
    door.remove();
    context.completeObjective("answer-door");
    context.setHint(null);

    const loretta = context.addCharacter("loretta", "worried", knockDoorLayout.lorettaX);
    await context.playDialogue(knockDoorScript.arrival);

    const layer          = createInspectionLayer(context);
    const caseItem       = context.addItem("loretta-case", phoneImages.case, knockDoorLayout.caseItem);
    caseItem.style.filter = "sepia(0.7) brightness(0.75) saturate(1.4)";
    try{
        await inspectPhone(context, layer, caseItem);
        loretta.src = "assets/images/portraits/loretta-happy.webp";
        await context.playDialogue(knockDoorScript.accept);
        context.setHint(()=>flashPoint(context, layer.toClient({x:0.5, y:0.5})));
        await waitForTaps(context.canvas, context.signal, (point)=>layer.isOnPhone(point));
        context.completeObjective("take-phone");
        context.showToast("Got the phone!");
        await context.wait(1200);
    }finally{
        layer.destroy();
        caseItem.remove();
        context.canvas.hidden       = true;
        context.canvas.style.cursor = "";
    }
};
export const sceneKnockDoor:Scene = {
    sceneID:    "knock-door",
    title:      "A Knock at the Door",
    background: backgrounds.kitchenMorning,
    run:        runKnockDoor
};