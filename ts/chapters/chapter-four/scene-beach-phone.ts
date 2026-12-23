/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, shop, stationTray, stationMargin, edgeAreas, sandPressure, portrait } from "./chapter-four-assets.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { createPatienceMeter } from "../../mechanics/patience-meter.js";
import { beachScript, stationWarnings } from "./chapter-four-script.js";
import { runStations } from "../../cleaning/station-engine.js";
import { playSfx } from "../../audio-manager.js";
import type { StationConfig } from "../../cleaning/station-engine.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";
import type { DirtSpec } from "../../cleaning/dirt-layer.js";

const patienceTime   = 180000;
const mistakePenalty = 0.12;
const mistakeCost    = 6;
const minPoints      = 5;
const basePoints     = 12;
const bonusPoints    = 20;

/*--Stations----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const sandyEdges:DirtSpec[] = edgeAreas.flatMap((area)=>[
    {type:"sand" as const, count:6, area:area}
]);
const stations:StationConfig[] = [
    {
        stationID:     "port",
        label:         "Sandy Port",
        icon:          itemImages.toothpicks,
        images:        [deviceImages.phonePort],
        tool:          "toothpicks",
        needsAlcohol:  false,
        usesPressure:  true,
        pressureLimit: sandPressure,
        dirt:          [{type:"sand", count:18, area:null}, {type:"dust", count:15, area:null}],
        seed:          941,
        brushSize:     0.045,
        strength:      0.15,
        sound:         "brush-scrub",
        instruction:   "Ease the sand out of the port",
        startScript:   beachScript.easy,
        doneScript:    null
    },
    {
        stationID:     "speaker",
        label:         "Sandy Grille",
        icon:          itemImages.brush,
        images:        [deviceImages.speaker],
        tool:          "brush",
        needsAlcohol:  false,
        usesPressure:  true,
        pressureLimit: sandPressure,
        dirt:          [{type:"sand", count:22, area:null}, {type:"dust", count:20, area:null}],
        seed:          942,
        brushSize:     0.07,
        strength:      0.12,
        sound:         "brush-scrub",
        instruction:   "Brush the sand out of the grille, light hands",
        startScript:   null,
        doneScript:    null
    },
    {
        stationID:     "edges",
        label:         "Sandy Seams",
        icon:          itemImages.swabs,
        images:        [deviceImages.phoneFront],
        tool:          "swabs",
        needsAlcohol:  false,
        usesPressure:  true,
        pressureLimit: sandPressure,
        dirt:          sandyEdges,
        seed:          943,
        brushSize:     0.045,
        strength:      0.13,
        sound:         "cloth-wipe",
        instruction:   "Lift the sand out of every seam",
        startScript:   null,
        doneScript:    null
    },
    {
        stationID:     "screen",
        label:         "Screen & Back",
        icon:          itemImages.brush,
        images:        [deviceImages.phoneFront, deviceImages.deniseBack],
        tool:          "brush",
        needsAlcohol:  false,
        usesPressure:  true,
        pressureLimit: sandPressure,
        dirt:          [{type:"sand", count:20, area:null}, {type:"smudge", count:3, area:null}],
        seed:          944,
        brushSize:     0.09,
        strength:      0.11,
        sound:         "brush-scrub",
        instruction:   "Brush the sand off first, don't wipe",
        startScript:   null,
        doneScript:    null
    }
];

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runBeachPhone(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"save-beach-phone", text:"Get every grain of sand out", total:stations.length}
    ]);
    const reputation = showReputationMeter(context);
    playSfx("shop-bell");
    const denise = context.addCharacter("denise", "worried", shop.customerX);
    const andre  = context.addCharacter("andre", "surprised", shop.andreX);
    denise.style.pointerEvents = "none";
    andre.style.pointerEvents  = "none";
    await context.playDialogue(beachScript.intro);
    denise.remove();
    andre.remove();

    const patience = createPatienceMeter(context, {name:"Denise", portrait:portrait("denise-worried"), duration:patienceTime});
    patience.start();
    const mistakes = await runStations(context, stations, {
        objectiveID:  "save-beach-phone",
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    ()=>patience.penalize(mistakePenalty)
    });
    const remaining = patience.stop();
    patience.destroy();

    context.addCharacter("denise", "happy", shop.customerX).style.pointerEvents = "none";
    await context.playDialogue(beachScript.done.slice(0, 1));
    playSfx("cash-register");
    reputation.add(Math.max(minPoints, Math.round(basePoints + remaining * bonusPoints) - mistakes * mistakeCost));
    await context.playDialogue(beachScript.done.slice(1));
    await context.wait(800);
};

export const sceneBeachPhone:Scene = {
    sceneID:    "beach-phone",
    title:      "The Beach Phone",
    background: backgrounds.shop,
    run:        runBeachPhone
};