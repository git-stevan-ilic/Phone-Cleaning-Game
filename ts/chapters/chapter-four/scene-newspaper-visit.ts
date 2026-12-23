/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, booth, stationTray, stationMargin } from "./chapter-four-assets.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { newspaperScript, stationWarnings } from "./chapter-four-script.js";
import { runStations } from "../../cleaning/station-engine.js";
import { playSfx } from "../../audio-manager.js";
import type { StationConfig } from "../../cleaning/station-engine.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

const mistakeCost = 5;
const minPoints   = 10;
const basePoints  = 30;
const photoDelay  = 400;

/*--Stations----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const stations:StationConfig[] = [
    {
        stationID:    "port",
        label:        "Grace's Port",
        icon:         itemImages.toothpicks,
        images:       [deviceImages.phonePort],
        tool:         "toothpicks",
        needsAlcohol: false,
        usesPressure: true,
        dirt:         [{type:"lint", count:12, area:null}, {type:"grime", count:5, area:null}, {type:"dust", count:20, area:null}],
        seed:         961,
        brushSize:    0.045,
        strength:     0.15,
        sound:        "brush-scrub",
        instruction:  "Clear the port while Grace takes notes",
        startScript:  newspaperScript.toothpick,
        doneScript:   null
    },
    {
        stationID:    "screen",
        label:        "Grace's Screen",
        icon:         itemImages.cloth,
        images:       [deviceImages.phoneFront],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:12, area:null}, {type:"sticky", count:4, area:null}, {type:"dust", count:25, area:null}],
        seed:         962,
        brushSize:    0.09,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Dampen the cloth, never spray the phone",
        startScript:  newspaperScript.spray,
        doneScript:   null
    },
    {
        stationID:    "camera",
        label:        "Grace's Camera",
        icon:         itemImages.swabs,
        images:       [deviceImages.camera],
        tool:         "swabs",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:10, area:null}, {type:"dust", count:25, area:null}],
        seed:         963,
        brushSize:    0.05,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Clear her lens, she needs it for the photo",
        startScript:  null,
        doneScript:   null
    },
    {
        stationID:    "back",
        label:        "Grace's Back",
        icon:         itemImages.cloth,
        images:       [deviceImages.graceBack],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"grime", count:10, area:null}, {type:"smudge", count:8, area:null}, {type:"dust", count:20, area:null}],
        seed:         964,
        brushSize:    0.1,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Finish the back so it shines in the picture",
        startScript:  null,
        doneScript:   null
    }
];

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runNewspaperVisit(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"interview-clean", text:"Show Grace how a real clean is done", total:stations.length}
    ]);
    const reputation = showReputationMeter(context);
    const grace      = context.addCharacter("grace", "neutral", booth.customerX);
    const andre      = context.addCharacter("andre", "surprised", booth.andreX);
    grace.style.pointerEvents = "none";
    andre.style.pointerEvents = "none";
    await context.playDialogue(newspaperScript.intro);
    grace.remove();
    andre.remove();

    const mistakes = await runStations(context, stations, {
        objectiveID:  "interview-clean",
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    ()=>{}
    });

    context.addCharacter("grace", "happy", booth.customerX).style.pointerEvents = "none";
    await context.playDialogue(newspaperScript.done.slice(0, 1));
    playSfx("camera-shutter");
    await context.wait(photoDelay);
    reputation.add(Math.max(minPoints, basePoints - mistakes * mistakeCost));
    await context.playDialogue(newspaperScript.done.slice(1));
    await context.wait(800);
};

export const sceneNewspaperVisit:Scene = {
    sceneID:    "newspaper-visit",
    title:      "The Newspaper Visit",
    background: backgrounds.festivalBooth,
    run:        runNewspaperVisit
};