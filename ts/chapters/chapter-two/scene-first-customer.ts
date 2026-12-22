/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, firstCustomerLayout, stationTray, stationMargin, edgeAreas } from "./chapter-two-assets.js";
import { firstCustomerScript, stationWarnings } from "./chapter-two-script.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { runStations } from "../../cleaning/station-engine.js";
import { tapHotspot } from "../../scene-helpers.js";
import { playSfx } from "../../audio-manager.js";
import type { StationConfig } from "../../cleaning/station-engine.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";
import type { DirtSpec } from "../../cleaning/dirt-layer.js";

const maxPoints     = 20;
const mistakeCost   = 5;
const minPoints     = 5;

/*--Stations----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const makeupEdges:DirtSpec[] = edgeAreas.flatMap((area)=>[
    {type:"smudge" as const, count:2, area:area},
    {type:"grime"  as const, count:3, area:area}
]);
const stations:StationConfig[] = [
    {
        stationID:    "screen",
        label:        "Screen & Back",
        icon:         itemImages.cloth,
        images:       [deviceImages.phoneFront, deviceImages.deniseBack],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"sticky", count:4, area:null}, {type:"smudge", count:9, area:null}, {type:"dust", count:25, area:null}],
        seed:         301,
        brushSize:    0.09,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Clean the screen and the back",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "edges",
        label:        "Edges & Buttons",
        icon:         itemImages.swabs,
        images:       [deviceImages.phoneFront],
        tool:         "swabs",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         makeupEdges,
        seed:         302,
        brushSize:    0.05,
        strength:     0.12,
        sound:        "cloth-wipe",
        instruction:  "Clean the makeup out of the edges",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "case",
        label:        "Phone Case",
        icon:         itemImages.soapyWater,
        images:       [deviceImages.deniseCase],
        tool:         "soapyWater",
        needsAlcohol: false,
        usesPressure: false,
        dirt:         [{type:"sticky", count:7, area:null}, {type:"smudge", count:5, area:null}, {type:"dust", count:20, area:null}],
        seed:         303,
        brushSize:    0.1,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Scrub the hairspray off the case",
        startScript:  null,
        doneScript:   null
    }
];

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runFirstCustomer(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"answer-door", text:"Answer the door",      total:null},
        {objectiveID:"clean-phone", text:"Clean Denise's phone", total:stations.length}
    ]);
    playSfx("doorbell");
    await tapHotspot(context, "front-door", "Front Door", firstCustomerLayout.door);
    context.completeObjective("answer-door");

    const denise = context.addCharacter("denise", "happy", firstCustomerLayout.deniseX);
    await context.playDialogue(firstCustomerScript.arrival);
    denise.remove();

    await context.setBackground(backgrounds.workbench);
    const reputation = showReputationMeter(context);
    await context.playDialogue(firstCustomerScript.reminder);
    const mistakes = await runStations(context, stations, {
        objectiveID:  "clean-phone",
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    null
    });

    await context.setBackground(backgrounds.kitchenMorning);
    context.addCharacter("denise", "happy", firstCustomerLayout.deniseX);
    await context.playDialogue(firstCustomerScript.done.slice(0, 3));
    playSfx("cash-register");
    reputation.add(Math.max(minPoints, maxPoints - mistakes * mistakeCost));
    await context.playDialogue(firstCustomerScript.done.slice(3));
    await context.wait(800);
};

export const sceneFirstCustomer:Scene = {
    sceneID:    "first-customer",
    title:      "First Customer at the Door",
    background: backgrounds.kitchenMorning,
    run:        runFirstCustomer
};