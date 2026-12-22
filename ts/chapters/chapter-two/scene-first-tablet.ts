/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, stationTray, stationMargin, edgeAreas } from "./chapter-two-assets.js";
import { firstTabletScript, stationWarnings } from "./chapter-two-script.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { runStations } from "../../cleaning/station-engine.js";
import { playSfx } from "../../audio-manager.js";
import type { StationConfig } from "../../cleaning/station-engine.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";
import type { DirtSpec } from "../../cleaning/dirt-layer.js";

const maxPoints   = 25;
const mistakeCost = 5;
const minPoints   = 5;

/*--Stations----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const greasyEdges:DirtSpec[] = edgeAreas.flatMap((area)=>[
    {type:"grime" as const, count:4,  area:area},
    {type:"dust"  as const, count:12, area:area}
]);
const stations:StationConfig[] = [
    {
        stationID:    "screen",
        label:        "Tablet Screen",
        icon:         itemImages.cloth,
        images:       [deviceImages.tabletFront],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:16, area:null}, {type:"grime", count:6, area:null}, {type:"dust", count:30, area:null}],
        seed:         401,
        brushSize:    0.08,
        strength:     0.09,
        sound:        "cloth-wipe",
        instruction:  "Cut through the grease on the screen",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "back",
        label:        "Tablet Back",
        icon:         itemImages.cloth,
        images:       [deviceImages.tabletBack],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:8, area:null}, {type:"grime", count:4, area:null}, {type:"dust", count:25, area:null}],
        seed:         402,
        brushSize:    0.09,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Clean the back",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "port",
        label:        "Charging Port",
        icon:         itemImages.toothpicks,
        images:       [deviceImages.tabletPort],
        tool:         "toothpicks",
        needsAlcohol: false,
        usesPressure: true,
        dirt:         [{type:"lint", count:10, area:null}, {type:"grime", count:5, area:null}, {type:"dust", count:20, area:null}],
        seed:         403,
        brushSize:    0.05,
        strength:     0.16,
        sound:        "brush-scrub",
        instruction:  "Gently clear the port",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "edges",
        label:        "Edges & Buttons",
        icon:         itemImages.swabs,
        images:       [deviceImages.tabletFront],
        tool:         "swabs",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         greasyEdges,
        seed:         404,
        brushSize:    0.045,
        strength:     0.12,
        sound:        "cloth-wipe",
        instruction:  "Clean the edges",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "case",
        label:        "Tablet Case",
        icon:         itemImages.soapyWater,
        images:       [deviceImages.tabletCase],
        tool:         "soapyWater",
        needsAlcohol: false,
        usesPressure: false,
        dirt:         [{type:"grime", count:10, area:null}, {type:"sticky", count:5, area:null}, {type:"dust", count:25, area:null}],
        seed:         405,
        brushSize:    0.09,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Scrub the case, corners too",
        startScript:  firstTabletScript.caseTip,
        doneScript:   null
    }
];

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runFirstTablet(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"clean-tablet", text:"Clean Tasha's tablet", total:stations.length}
    ]);
    const reputation = showReputationMeter(context);
    await context.playDialogue(firstTabletScript.intro);
    const mistakes = await runStations(context, stations, {
        objectiveID:  "clean-tablet",
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    null
    });

    await context.playDialogue(firstTabletScript.done.slice(0, 2));
    playSfx("cash-register");
    reputation.add(Math.max(minPoints, maxPoints - mistakes * mistakeCost));
    await context.playDialogue(firstTabletScript.done.slice(2));
    await context.wait(800);
};

export const sceneFirstTablet:Scene = {
    sceneID:    "first-tablet",
    title:      "The First Tablet",
    background: backgrounds.workbench,
    run:        runFirstTablet
};