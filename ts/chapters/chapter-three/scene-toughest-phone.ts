/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, shopLayout, stationTray, stationMargin, edgeAreas } from "./chapter-three-assets.js";
import { toughestScript, stationWarnings } from "./chapter-three-script.js";
import { runStations } from "../../cleaning/station-engine.js";
import { playSfx } from "../../audio-manager.js";
import type { StationConfig } from "../../cleaning/station-engine.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";
import type { DirtSpec } from "../../cleaning/dirt-layer.js";

const magnifierPause = 900;

/*--Stations----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const oilyEdges:DirtSpec[] = edgeAreas.flatMap((area)=>[
    {type:"grime"  as const, count:5, area:area},
    {type:"sticky" as const, count:1, area:area}
]);

const stations:StationConfig[] = [
    {
        stationID:    "screen",
        label:        "Oily Screen",
        icon:         itemImages.cloth,
        images:       [deviceImages.phoneFront],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"sticky", count:6, area:null}, {type:"grime", count:10, area:null}, {type:"smudge", count:10, area:null}],
        seed:         801,
        brushSize:    0.09,
        strength:     0.08,
        sound:        "cloth-wipe",
        instruction:  "Cut through the oil on the screen",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "back",
        label:        "White Back",
        icon:         itemImages.cloth,
        images:       [deviceImages.mikeBack],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"grime", count:16, area:null}, {type:"sticky", count:6, area:null}, {type:"smudge", count:8, area:null}],
        seed:         802,
        brushSize:    0.09,
        strength:     0.08,
        sound:        "cloth-wipe",
        instruction:  "Get it back to white",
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
        dirt:         [{type:"grime", count:10, area:null}, {type:"lint", count:8, area:null}, {type:"dust", count:15, area:null}],
        seed:         803,
        brushSize:    0.05,
        strength:     0.15,
        sound:        "brush-scrub",
        instruction:  "Scoop the grease out of the port",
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
        dirt:         [{type:"grime", count:14, area:null}, {type:"dust", count:30, area:null}],
        seed:         804,
        brushSize:    0.07,
        strength:     0.1,
        sound:        "brush-scrub",
        instruction:  "Brush the gunk out of the grille",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "edges",
        label:        "Edges & Seams",
        icon:         itemImages.swabs,
        images:       [deviceImages.phoneFront],
        tool:         "swabs",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         oilyEdges,
        seed:         805,
        brushSize:    0.045,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Clean the oil out of every seam",
        startScript:  null,
        doneScript:   null
    }
];

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runToughestPhone(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"clean-mike", text:"Rescue Mike's phone", total:stations.length}
    ]);
    playSfx("shop-bell");
    const mike  = context.addCharacter("mike", "worried", shopLayout.customerX);
    const andre = context.addCharacter("andre", "surprised", shopLayout.andreX);
    mike.style.pointerEvents  = "none";
    andre.style.pointerEvents = "none";
    await context.playDialogue(toughestScript.intro);
    mike.remove();
    andre.remove();

    await runStations(context, stations, {
        objectiveID:  "clean-mike",
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    null
    });
    await context.playDialogue(toughestScript.magnifier);
    await context.wait(magnifierPause);

    context.addCharacter("mike", "happy", shopLayout.customerX).style.pointerEvents = "none";
    context.addCharacter("andre", "happy", shopLayout.andreX).style.pointerEvents   = "none";
    await context.playDialogue(toughestScript.done.slice(0, 1));
    playSfx("cash-register");
    await context.playDialogue(toughestScript.done.slice(1));
    await context.wait(800);
};

export const sceneToughestPhone:Scene = {
    sceneID:    "toughest-phone",
    title:      "The Toughest Phone Yet",
    background: backgrounds.shopFinished,
    run:        runToughestPhone
};