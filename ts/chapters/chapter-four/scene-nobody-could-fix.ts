/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, shop, stationTray, stationMargin, portrait } from "./chapter-four-assets.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { createPatienceMeter } from "../../mechanics/patience-meter.js";
import { nobodyScript, stationWarnings } from "./chapter-four-script.js";
import { runStations } from "../../cleaning/station-engine.js";
import { playSfx } from "../../audio-manager.js";
import type { StationConfig } from "../../cleaning/station-engine.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

const patienceTime   = 240000;
const mistakePenalty = 0.1;
const mistakeCost    = 5;
const minPoints      = 5;
const basePoints     = 15;
const bonusPoints    = 15;

/*--Stations----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const stations:StationConfig[] = [
    {
        stationID:    "screen",
        label:        "Sticky Screen",
        icon:         itemImages.cloth,
        images:       [deviceImages.phoneFront],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"sticky", count:8, area:null}, {type:"smudge", count:10, area:null}, {type:"grime", count:6, area:null}],
        seed:         921,
        brushSize:    0.09,
        strength:     0.08,
        sound:        "cloth-wipe",
        instruction:  "Lift the sticky film off the screen",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "camera",
        label:        "Cloudy Camera",
        icon:         itemImages.swabs,
        images:       [deviceImages.camera],
        tool:         "swabs",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:12, area:null}, {type:"sticky", count:4, area:null}, {type:"dust", count:25, area:null}],
        seed:         922,
        brushSize:    0.05,
        strength:     0.08,
        sound:        "cloth-wipe",
        instruction:  "Clear the cloud off both lenses",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "speaker",
        label:        "Speaker Grille",
        icon:         itemImages.brush,
        images:       [deviceImages.speaker],
        tool:         "brush",
        needsAlcohol: false,
        usesPressure: false,
        dirt:         [{type:"grime", count:16, area:null}, {type:"lint", count:4, area:null}, {type:"dust", count:30, area:null}],
        seed:         923,
        brushSize:    0.065,
        strength:     0.09,
        sound:        "brush-scrub",
        instruction:  "Open up the speaker so she can hear it ring",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "port",
        label:        "Charging Port",
        icon:         itemImages.toothpicks,
        images:       [deviceImages.phonePort],
        tool:         "toothpicks",
        needsAlcohol: false,
        usesPressure: true,
        dirt:         [{type:"lint", count:14, area:null}, {type:"grime", count:6, area:null}, {type:"dust", count:20, area:null}],
        seed:         924,
        brushSize:    0.045,
        strength:     0.14,
        sound:        "brush-scrub",
        instruction:  "Clear the port without digging",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "case",
        label:        "Floral Case",
        icon:         itemImages.soapyWater,
        images:       [deviceImages.reneeCase],
        tool:         "soapyWater",
        needsAlcohol: false,
        usesPressure: false,
        dirt:         [{type:"sticky", count:8, area:null}, {type:"grime", count:8, area:null}, {type:"dust", count:25, area:null}],
        seed:         925,
        brushSize:    0.09,
        strength:     0.09,
        sound:        "cloth-wipe",
        instruction:  "Scrub the case clean",
        startScript:  null,
        doneScript:   null
    }
];

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runNobodyCouldFix(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"rescue-phone", text:"Bring Ms. Coleman's phone back", total:stations.length}
    ]);
    const reputation = showReputationMeter(context);
    playSfx("shop-bell");
    const renee = context.addCharacter("renee", "worried", shop.customerX);
    const andre = context.addCharacter("andre", "surprised", shop.andreX);
    renee.style.pointerEvents = "none";
    andre.style.pointerEvents = "none";
    await context.playDialogue(nobodyScript.intro);
    renee.remove();
    andre.remove();

    const patience = createPatienceMeter(context, {name:"Ms. Coleman", portrait:portrait("renee-worried"), duration:patienceTime});
    patience.start();
    const mistakes = await runStations(context, stations, {
        objectiveID:  "rescue-phone",
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    ()=>patience.penalize(mistakePenalty)
    });
    const remaining = patience.stop();
    patience.destroy();
    await context.playDialogue(nobodyScript.cleared);

    context.addCharacter("renee", "happy", shop.customerX).style.pointerEvents = "none";
    await context.playDialogue(nobodyScript.done.slice(0, 1));
    playSfx("cash-register");
    reputation.add(Math.max(minPoints, Math.round(basePoints + remaining * bonusPoints) - mistakes * mistakeCost));
    await context.playDialogue(nobodyScript.done.slice(1));
    await context.wait(800);
};

export const sceneNobodyCouldFix:Scene = {
    sceneID:    "nobody-could-fix",
    title:      "The Phone Nobody Could Fix",
    background: backgrounds.shop,
    run:        runNobodyCouldFix
};