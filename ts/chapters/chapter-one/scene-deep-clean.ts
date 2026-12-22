/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, itemImages, phoneImages, cleaningTray, deepCleanLayout } from "./chapter-one-assets.js";
import { deepCleanScript, minigameWarnings } from "./chapter-one-script.js";
import { runStations } from "../../cleaning/station-engine.js";
import type { StationConfig } from "../../cleaning/station-engine.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";
import type { DirtSpec } from "../../cleaning/dirt-layer.js";

/*--Stations----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const edgeDirt:DirtSpec[] = deepCleanLayout.edgeAreas.flatMap((area)=>[
    {type:"grime" as const, count:3,  area:area},
    {type:"dust"  as const, count:10, area:area}
]);

const stations:StationConfig[] = [
    {
        stationID:    "screen",
        label:        "Screen & Back",
        icon:         itemImages.cloth,
        images:       [phoneImages.front, phoneImages.back],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:8, area:null}, {type:"grime", count:5, area:null}, {type:"dust", count:30, area:null}],
        seed:         201,
        brushSize:    0.09,
        strength:     0.12,
        sound:        "cloth-wipe",
        instruction:  "Select the cloth, dab it with alcohol, then wipe in circles",
        startScript:  deepCleanScript.screenStart,
        doneScript:   deepCleanScript.screenDone
    },
    {
        stationID:    "port",
        label:        "Charging Port",
        icon:         itemImages.toothpicks,
        images:       [phoneImages.port],
        tool:         "toothpicks",
        needsAlcohol: false,
        usesPressure: true,
        dirt:         [{type:"lint", count:14, area:null}, {type:"dust", count:20, area:null}],
        seed:         202,
        brushSize:    0.05,
        strength:     0.18,
        sound:        "brush-scrub",
        instruction:  "Select the toothpick and gently scoop out the lint",
        startScript:  deepCleanScript.portStart,
        doneScript:   deepCleanScript.portDone
    },
    {
        stationID:    "speaker",
        label:        "Speaker Grilles",
        icon:         itemImages.brush,
        images:       [phoneImages.speaker],
        tool:         "brush",
        needsAlcohol: false,
        usesPressure: false,
        dirt:         [{type:"grime", count:10, area:null}, {type:"dust", count:40, area:null}],
        seed:         203,
        brushSize:    0.07,
        strength:     0.12,
        sound:        "brush-scrub",
        instruction:  "Select the soft brush and brush across the grille",
        startScript:  deepCleanScript.speakerStart,
        doneScript:   deepCleanScript.speakerDone
    },
    {
        stationID:    "camera",
        label:        "Camera Lens",
        icon:         itemImages.swabs,
        images:       [phoneImages.camera],
        tool:         "swabs",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:4, area:null}, {type:"dust", count:20, area:null}],
        seed:         204,
        brushSize:    0.06,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Select a swab, dab it with alcohol, then clean the lens",
        startScript:  deepCleanScript.cameraStart,
        doneScript:   deepCleanScript.cameraDone
    },
    {
        stationID:    "edges",
        label:        "Edges & Buttons",
        icon:         itemImages.swabs,
        images:       [phoneImages.front],
        tool:         "swabs",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         edgeDirt,
        seed:         205,
        brushSize:    0.05,
        strength:     0.14,
        sound:        "cloth-wipe",
        instruction:  "Select a swab, dab it with alcohol, then clean the edges",
        startScript:  deepCleanScript.edgesStart,
        doneScript:   deepCleanScript.edgesDone
    },
    {
        stationID:    "case",
        label:        "Phone Case",
        icon:         itemImages.soapyWater,
        images:       [phoneImages.case],
        tool:         "soapyWater",
        needsAlcohol: false,
        usesPressure: false,
        dirt:         [{type:"sticky", count:6, area:null}, {type:"grime", count:6, area:null}, {type:"dust", count:20, area:null}],
        seed:         206,
        brushSize:    0.1,
        strength:     0.12,
        sound:        "cloth-wipe",
        instruction:  "Select the soapy water and scrub the case",
        startScript:  deepCleanScript.caseStart,
        doneScript:   deepCleanScript.caseDone
    }
];

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runDeepClean(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"clean-stations", text:"Clean every part of the phone", total:stations.length}
    ]);
    await context.playDialogue(deepCleanScript.intro);
    await runStations(context, stations, {
        objectiveID:  "clean-stations",
        tray:         cleaningTray,
        margin:       deepCleanLayout.margin,
        warnings:     minigameWarnings,
        showGuidance: true,
        onMistake:    null
    });
    await context.playDialogue(deepCleanScript.outro);
};

export const sceneDeepClean:Scene = {
    sceneID:    "deep-clean",
    title:      "The Deep Clean",
    background: backgrounds.workbench,
    run:        runDeepClean
};