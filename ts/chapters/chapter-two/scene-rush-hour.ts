/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, stationTray, stationMargin, portrait } from "./chapter-two-assets.js";
import { rushHourScript, stationWarnings } from "./chapter-two-script.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { createPatienceMeter } from "../../mechanics/patience-meter.js";
import { runStations } from "../../cleaning/station-engine.js";
import { playSfx } from "../../audio-manager.js";
import type { StationConfig, StationOptions } from "../../cleaning/station-engine.js";
import type { ReputationMeter } from "../../mechanics/reputation-meter.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

const patienceTime   = 180000;
const mistakePenalty = 0.1;
const mistakeCost    = 5;
const minPoints      = 5;
const marcusBase     = 10;
const marcusBonus    = 20;
const earlPoints     = 20;

/*--Stations----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const marcusStations:StationConfig[] = [
    {
        stationID:    "port",
        label:        "Charging Port",
        icon:         itemImages.toothpicks,
        images:       [deviceImages.phonePort],
        tool:         "toothpicks",
        needsAlcohol: false,
        usesPressure: true,
        dirt:         [{type:"lint", count:16, area:null}, {type:"dust", count:25, area:null}],
        seed:         501,
        brushSize:    0.05,
        strength:     0.18,
        sound:        "brush-scrub",
        instruction:  "Get the lint out, he's in a hurry",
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
        dirt:         [{type:"smudge", count:6, area:null}, {type:"dust", count:35, area:null}],
        seed:         502,
        brushSize:    0.1,
        strength:     0.12,
        sound:        "cloth-wipe",
        instruction:  "Wipe off the road dust",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "case",
        label:        "Rugged Case",
        icon:         itemImages.soapyWater,
        images:       [deviceImages.marcusCase],
        tool:         "soapyWater",
        needsAlcohol: false,
        usesPressure: false,
        dirt:         [{type:"grime", count:6, area:null}, {type:"dust", count:30, area:null}],
        seed:         503,
        brushSize:    0.11,
        strength:     0.13,
        sound:        "cloth-wipe",
        instruction:  "Quick scrub on the case",
        startScript:  null,
        doneScript:   null
    }
];
const earlStations:StationConfig[] = [
    {
        stationID:    "case",
        label:        "Leather Case",
        icon:         itemImages.soapyWater,
        images:       [deviceImages.earlCase],
        tool:         "soapyWater",
        needsAlcohol: false,
        usesPressure: false,
        dirt:         [{type:"grime", count:12, area:null}, {type:"smudge", count:6, area:null}, {type:"dust", count:20, area:null}],
        seed:         504,
        brushSize:    0.09,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Work the grime out of the leather",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "screen",
        label:        "Screen",
        icon:         itemImages.cloth,
        images:       [deviceImages.phoneFront],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:10, area:null}, {type:"grime", count:4, area:null}, {type:"dust", count:25, area:null}],
        seed:         505,
        brushSize:    0.09,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Clean the screen",
        startScript:  null,
        doneScript:   null
    }
];

/*--Jobs--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function stationOptions(objectiveID:string, onMistake:(()=>void) | null):StationOptions{
    return {
        objectiveID:  objectiveID,
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    onMistake
    };
};
async function helpMarcus(context:SceneContext, reputation:ReputationMeter):Promise<void>{
    playSfx("doorbell");
    await context.playDialogue(rushHourScript.marcusIntro);
    const patience = createPatienceMeter(context, {name:"Marcus", portrait:portrait("marcus-worried"), duration:patienceTime});
    patience.start();
    const mistakes  = await runStations(context, marcusStations, stationOptions("help-marcus", ()=>patience.penalize(mistakePenalty)));
    const remaining = patience.stop();
    patience.destroy();

    await context.playDialogue(rushHourScript.marcusDone.slice(0, 2));
    playSfx("cash-register");
    reputation.add(Math.max(minPoints, Math.round(marcusBase + remaining * marcusBonus) - mistakes * mistakeCost));
    await context.playDialogue(rushHourScript.marcusDone.slice(2));
};
async function helpEarl(context:SceneContext, reputation:ReputationMeter):Promise<void>{
    playSfx("doorbell");
    await context.playDialogue(rushHourScript.earlIntro);
    const mistakes = await runStations(context, earlStations, stationOptions("help-earl", null));

    await context.playDialogue(rushHourScript.earlDone.slice(0, 2));
    playSfx("cash-register");
    reputation.add(Math.max(minPoints, earlPoints - mistakes * mistakeCost));
    await context.playDialogue(rushHourScript.earlDone.slice(2));
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runRushHour(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"help-marcus", text:"Fix Marcus's phone fast", total:marcusStations.length},
        {objectiveID:"help-earl",   text:"Clean Mr. Earl's phone",  total:earlStations.length}
    ]);
    const reputation = showReputationMeter(context);
    await helpMarcus(context, reputation);
    await context.wait(600);
    await helpEarl(context, reputation);
    await context.wait(800);
};

export const sceneRushHour:Scene = {
    sceneID:    "rush-hour",
    title:      "Rush Hour",
    background: backgrounds.workbench,
    run:        runRushHour
};