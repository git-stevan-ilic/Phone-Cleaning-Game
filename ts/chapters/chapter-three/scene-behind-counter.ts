/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, shopLayout, stationTray, stationMargin } from "./chapter-three-assets.js";
import { counterScript, stationWarnings } from "./chapter-three-script.js";
import { runStations } from "../../cleaning/station-engine.js";
import { hintElement } from "../../ui/hint-system.js";
import { tapHotspot } from "../../scene-helpers.js";
import { playSfx } from "../../audio-manager.js";
import type { Scene, SceneContext, ScenePosition } from "../../types/scene-types.js";
import type { StationConfig } from "../../cleaning/station-engine.js";

const dirtyFilter = "sepia(0.7) brightness(0.7) saturate(1.4)";
const cleanFilter = "brightness(1.1) drop-shadow(0 0 8px rgba(255, 255, 255, 0.7))";
const collectTime = 500;
const handBack:ScenePosition = {x:60, y:46, width:16, height:16};

/*--Stations----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const stations:StationConfig[] = [
    {
        stationID:    "port",
        label:        "Charging Port",
        icon:         itemImages.toothpicks,
        images:       [deviceImages.phonePort],
        tool:         "toothpicks",
        needsAlcohol: false,
        usesPressure: true,
        dirt:         [{type:"lint", count:12, area:null}, {type:"dust", count:25, area:null}],
        seed:         701,
        brushSize:    0.05,
        strength:     0.18,
        sound:        "brush-scrub",
        instruction:  "Clear the port",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "screen",
        label:        "Screen & Back",
        icon:         itemImages.cloth,
        images:       [deviceImages.phoneFront, deviceImages.marcusBack],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:7, area:null}, {type:"dust", count:35, area:null}],
        seed:         702,
        brushSize:    0.1,
        strength:     0.12,
        sound:        "cloth-wipe",
        instruction:  "Clean the screen and the back",
        startScript:  null,
        doneScript:   null
    }
];

/*--Bins--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function moveToBin(context:SceneContext, filter:string, binID:string, label:string, position:ScenePosition):Promise<void>{
    const phone        = context.addItem(`counter-phone-${binID}`, deviceImages.phoneFront, shopLayout.phoneOnCounter);
    phone.style.filter = filter;
    context.setHint(()=>hintElement(phone));
    await context.waitForClick(phone);
    phone.classList.add("is-selected");

    const bin   = context.addHotspot(binID, label, position);
    const tag   = bin.querySelector<HTMLElement>(".hotspot-label");
    if(tag) tag.style.opacity = "1";
    bin.classList.add("drop-zone", "is-armed");
    context.setHint(()=>hintElement(bin));
    await context.waitForClick(bin);
    context.setHint(null);
    bin.remove();
    phone.classList.remove("is-selected");
    phone.classList.add("is-collected");
    window.setTimeout(()=>phone.remove(), collectTime);
    playSfx("item-pickup");
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runBehindCounter(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"dirty-bin",   text:"Put the phone in the Dirty bin",   total:null},
        {objectiveID:"clean-phone", text:"Clean Marcus's phone",            total:stations.length},
        {objectiveID:"clean-bin",   text:"Move it to Clean & Ready",        total:null},
        {objectiveID:"hand-back",   text:"Hand it back to Marcus",          total:null}
    ]);
    playSfx("shop-bell");
    const marcus = context.addCharacter("marcus", "happy", shopLayout.customerX);
    marcus.style.pointerEvents = "none";
    await context.playDialogue(counterScript.marcus);
    marcus.remove();

    await moveToBin(context, dirtyFilter, "dirty-bin-drop", "Dirty Phones", shopLayout.dirtyBin);
    context.completeObjective("dirty-bin");
    await context.playDialogue(counterScript.dirtyBin);

    await runStations(context, stations, {
        objectiveID:  "clean-phone",
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    null
    });

    await moveToBin(context, cleanFilter, "clean-bin-drop", "Clean & Ready", shopLayout.cleanBin);
    context.completeObjective("clean-bin");
    await context.playDialogue(counterScript.cleanBin);

    playSfx("shop-bell");
    context.addCharacter("marcus", "happy", shopLayout.customerX).style.pointerEvents = "none";
    context.addCharacter("andre", "surprised", shopLayout.andreX).style.pointerEvents = "none";
    await tapHotspot(context, "hand-back", "Hand Back Phone", handBack);
    context.completeObjective("hand-back");
    playSfx("cash-register");
    await context.playDialogue(counterScript.handBack);
    await context.wait(800);
};

export const sceneBehindCounter:Scene = {
    sceneID:    "behind-counter",
    title:      "Behind the Counter",
    background: backgrounds.shopFinished,
    run:        runBehindCounter
};