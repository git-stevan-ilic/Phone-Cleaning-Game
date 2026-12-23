/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, shop, stationTray, stationMargin, portrait } from "./chapter-four-assets.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { createPatienceMeter } from "../../mechanics/patience-meter.js";
import { bigOrderScript, stationWarnings } from "./chapter-four-script.js";
import { runStations } from "../../cleaning/station-engine.js";
import { hintElement } from "../../ui/hint-system.js";
import { playSfx } from "../../audio-manager.js";
import type { StationConfig, StationOptions } from "../../cleaning/station-engine.js";
import type { PatienceMeter } from "../../mechanics/patience-meter.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";
import type { DirtSpec } from "../../cleaning/dirt-layer.js";

const patienceTime   = 240000;
const mistakePenalty = 0.1;
const mistakeCost    = 5;
const minPoints      = 5;
const basePoints     = 10;
const bonusPoints    = 25;
const collectTime    = 500;

/*--Stations----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const greasyPort:DirtSpec[] = [{type:"grime", count:8, area:null}, {type:"lint", count:8, area:null}, {type:"dust", count:20, area:null}];
const greasyBack:DirtSpec[] = [{type:"grime", count:14, area:null}, {type:"smudge", count:6, area:null}, {type:"dust", count:20, area:null}];

function portStation(stationID:string, label:string, seed:number):StationConfig{
    return {
        stationID:    stationID,
        label:        label,
        icon:         itemImages.toothpicks,
        images:       [deviceImages.phonePort],
        tool:         "toothpicks",
        needsAlcohol: false,
        usesPressure: true,
        dirt:         greasyPort,
        seed:         seed,
        brushSize:    0.05,
        strength:     0.17,
        sound:        "brush-scrub",
        instruction:  "Clear the grease from the port",
        startScript:  null,
        doneScript:   null
    };
};
function backStation(stationID:string, label:string, image:string, seed:number):StationConfig{
    return {
        stationID:    stationID,
        label:        label,
        icon:         itemImages.cloth,
        images:       [image],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         greasyBack,
        seed:         seed,
        brushSize:    0.1,
        strength:     0.11,
        sound:        "cloth-wipe",
        instruction:  "Wipe the grease off the back",
        startScript:  null,
        doneScript:   null
    };
};

const firstHalf:StationConfig[]  = [
    portStation("phone-one-port", "Phone 1 · Port", 931),
    backStation("phone-two-back", "Phone 2 · Back", deviceImages.mikeBack, 932)
];
const secondHalf:StationConfig[] = [
    portStation("phone-three-port", "Phone 3 · Port", 933),
    backStation("phone-four-back", "Phone 4 · Back", deviceImages.marcusBack, 934)
];

/*--Jobs--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function stationOptions(objectiveID:string, patience:PatienceMeter):StationOptions{
    return {
        objectiveID:  objectiveID,
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    ()=>patience.penalize(mistakePenalty)
    };
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runBigOrder(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"open-box",    text:"Open Mike's box of phones", total:null},
        {objectiveID:"first-half",  text:"Clean your first two",      total:firstHalf.length},
        {objectiveID:"second-half", text:"Clean your last two",       total:secondHalf.length}
    ]);
    const reputation = showReputationMeter(context);
    playSfx("shop-bell");
    const mike = context.addCharacter("mike", "happy", shop.customerX);
    mike.style.pointerEvents = "none";
    const box  = context.addItem("phone-box", itemImages.phoneBox, shop.phoneBox);
    await context.playDialogue(bigOrderScript.intro);
    mike.remove();

    context.setHint(()=>hintElement(box));
    await context.waitForClick(box);
    context.setHint(null);
    box.classList.add("is-collected");
    window.setTimeout(()=>box.remove(), collectTime);
    context.completeObjective("open-box");

    const patience = createPatienceMeter(context, {name:"Mike's crew", portrait:portrait("mike-neutral"), duration:patienceTime});
    patience.start();
    let mistakes = await runStations(context, firstHalf, stationOptions("first-half", patience));
    await context.playDialogue(bigOrderScript.halfway);
    mistakes    += await runStations(context, secondHalf, stationOptions("second-half", patience));
    const remaining = patience.stop();
    patience.destroy();

    context.addCharacter("mike", "happy", shop.customerX).style.pointerEvents = "none";
    playSfx("cash-register");
    reputation.add(Math.max(minPoints, Math.round(basePoints + remaining * bonusPoints) - mistakes * mistakeCost));
    await context.playDialogue(bigOrderScript.done);
    await context.wait(800);
};

export const sceneBigOrder:Scene = {
    sceneID:    "big-order-four",
    title:      "The Big Order",
    background: backgrounds.shop,
    run:        runBigOrder
};