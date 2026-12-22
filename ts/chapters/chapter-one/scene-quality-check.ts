/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { createHud, setInstruction, flashPoint, requireImage, waitForTaps, tapHotspot, isInsideElement } from "../../scene-helpers.js";
import { backgrounds, itemImages, phoneImages, qualityCheckLayout } from "./chapter-one-assets.js";
import { qualityCheckScript } from "./chapter-one-script.js";
import { hintElement } from "../../ui/hint-system.js";
import { createDirtLayer } from "../../cleaning/dirt-layer.js";
import type { DirtLayer, DirtSpec, Point } from "../../cleaning/dirt-layer.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

const spotRadius    = 0.07;
const spotSize      = 0.02;
const faintOpacity  = 0.18;
const lensZoom      = 2.2;
const lensBorder    = 5;
const dryTime       = 8000;
const collectTime   = 500;
const coarseQuery   = window.matchMedia("(pointer: coarse)");
const tidyImages    = [itemImages.cloth, itemImages.brush, itemImages.swabs, itemImages.toothpicks, itemImages.ipa];

/*--Magnifier---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createSpotLayer(context:SceneContext):DirtLayer{
    const dirt:DirtSpec[] = qualityCheckLayout.spots.map((spot)=>({
        type:  "smudge" as const,
        count: 1,
        area:  {x:spot.x - spotSize / 2, y:spot.y - spotSize / 2, width:spotSize, height:spotSize}
    }));
    context.canvas.hidden       = false;
    context.canvas.style.cursor = "none";
    return createDirtLayer({
        canvas:         context.canvas,
        image:          requireImage(phoneImages.front),
        dirt:           dirt,
        seed:           301,
        brushSize:      0.12,
        margin:         qualityCheckLayout.margin,
        visibleOpacity: faintOpacity
    });
};
function getLensCenter(lens:HTMLElement, point:Point):Point{
    if(!coarseQuery.matches) return point;
    return {x:point.x, y:point.y - lens.offsetHeight * 0.7};
};
function createLens(context:SceneContext, layer:DirtLayer, hud:HTMLElement):()=>void{
    const lens     = document.createElement("div");
    const local    = new AbortController();
    lens.className = "magnifier-lens";
    lens.hidden    = true;
    hud.appendChild(lens);

    const update = (event:PointerEvent):void=>{
        const point     = {x:event.clientX, y:event.clientY};
        const center    = getLensCenter(lens, point);
        lens.hidden     = false;
        lens.style.left = `${point.x}px`;
        lens.style.top  = `${point.y}px`;
        layer.drawMagnifier(point, center, lens.offsetWidth / 2 - lensBorder, lensZoom);
    };
    const hide = ():void=>{
        lens.hidden = true;
        layer.render();
    };
    context.canvas.addEventListener("pointermove", update, {signal:local.signal});
    context.canvas.addEventListener("pointerdown", update, {signal:local.signal});
    context.canvas.addEventListener("pointerleave", hide, {signal:local.signal});
    if(coarseQuery.matches) context.canvas.addEventListener("pointerup", hide, {signal:local.signal});
    return ()=>{
        local.abort();
        lens.remove();
    };
};
function eraseSpot(layer:DirtLayer, spot:Point):void{
    const point = layer.toClient(spot);
    for(let pass = 0; pass < 4; pass++) layer.scrubTo(point, 1);
    layer.endStroke();
};
async function findSpots(context:SceneContext, hud:HTMLElement):Promise<void>{
    const layer       = createSpotLayer(context);
    const removeLens  = createLens(context, layer, hud);
    const spots       = qualityCheckLayout.spots;
    const found       = new Set<number>();

    setInstruction(hud, "Move the magnifier over the phone and tap any spots you missed");
    context.setHint(()=>{
        const spot = spots.find((_spot, index)=>!found.has(index));
        if(spot) flashPoint(context, layer.toClient(spot));
    });
    try{
        await waitForTaps(context.canvas, context.signal, (point)=>{
            if(!layer.isOnPhone(point)) return false;
            const normalized = layer.toNormalized(point);
            const index      = spots.findIndex((spot, spotIndex)=>!found.has(spotIndex) && Math.hypot(spot.x - normalized.x, spot.y - normalized.y) < spotRadius);
            const spot       = spots[index];
            if(!spot) return false;
            found.add(index);
            eraseSpot(layer, spot);
            flashPoint(context, layer.toClient(spot));
            context.updateObjective("find-spots", found.size);
            return found.size === spots.length;
        });
    }finally{
        removeLens();
        layer.destroy();
        context.setHint(null);
        context.canvas.hidden       = true;
        context.canvas.style.cursor = "";
        setInstruction(hud, null);
    }
};

/*--Tidy & Dry--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function tidyBench(context:SceneContext):Promise<void>{
    const items = qualityCheckLayout.tidyItems.map((position, index)=>context.addItem(`tidy-${index}`, tidyImages[index] as string, position));
    const tidied = new Set<number>();

    context.setHint(()=>{
        const item = items.find((_item, index)=>!tidied.has(index));
        if(item) hintElement(item);
    });
    await waitForTaps(context.sceneLayer, context.signal, (point)=>{
        const index = items.findIndex((item, itemIndex)=>!tidied.has(itemIndex) && isInsideElement(point, item));
        const item  = items[index];
        if(!item) return false;
        tidied.add(index);
        item.classList.add("is-collected");
        window.setTimeout(()=>item.remove(), collectTime);
        context.updateObjective("tidy-bench", tidied.size);
        return tidied.size === items.length;
    });
    context.setHint(null);
};
async function waitToDry(context:SceneContext, hud:HTMLElement):Promise<void>{
    const step = 1000;
    for(let remaining = dryTime; remaining > 0; remaining -= step){
        setInstruction(hud, `Drying... ${Math.ceil(remaining / 1000)}s`);
        await context.wait(step);
    }
    setInstruction(hud, "Everything's dry!");
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runQualityCheck(context:SceneContext):Promise<void>{
    const hud = createHud(context);

    context.setObjectives([
        {objectiveID:"find-spots", text:"Find the spots you missed", total:qualityCheckLayout.spots.length},
        {objectiveID:"tidy-bench", text:"Tidy the bench",            total:tidyImages.length},
        {objectiveID:"case-on",    text:"Put the case back on",      total:null},
        {objectiveID:"power-on",   text:"Power on the phone",        total:null},
        {objectiveID:"plug-in",    text:"Plug in the charger",       total:null}
    ]);
    await context.playDialogue(qualityCheckScript.intro);
    await findSpots(context, hud);
    await context.playDialogue(qualityCheckScript.spotsDone);

    await Promise.all([tidyBench(context), waitToDry(context, hud)]);
    await context.playDialogue(qualityCheckScript.tidy);
    setInstruction(hud, null);

    const phone    = context.addItem("phone", phoneImages.back, qualityCheckLayout.phone);
    const caseItem = context.addItem("case", phoneImages.case, qualityCheckLayout.caseItem);
    await context.playDialogue(qualityCheckScript.caseOn);
    context.setHint(()=>hintElement(caseItem));
    await context.waitForClick(caseItem);
    caseItem.remove();
    phone.src = phoneImages.case;
    context.completeObjective("case-on");
    context.setHint(null);

    await context.playDialogue(qualityCheckScript.powerOn);
    await tapHotspot(context, "power-button", "Power Button", qualityCheckLayout.powerButton);
    context.completeObjective("power-on");
    await tapHotspot(context, "charger", "Plug In Charger", qualityCheckLayout.charger);
    context.completeObjective("plug-in");
    context.showToast("Charging!");
    await context.playDialogue(qualityCheckScript.charging);
    await context.wait(600);
};
export const sceneQualityCheck:Scene = {
    sceneID:    "quality-check",
    title:      "Quality Check",
    background: backgrounds.workbench,
    run:        runQualityCheck
};