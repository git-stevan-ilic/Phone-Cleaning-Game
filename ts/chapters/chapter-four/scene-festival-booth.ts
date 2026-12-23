/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, booth, stationTray, stationMargin, portrait } from "./chapter-four-assets.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { createPatienceMeter } from "../../mechanics/patience-meter.js";
import { boothScript, stationWarnings } from "./chapter-four-script.js";
import { runStations } from "../../cleaning/station-engine.js";
import { playSfx } from "../../audio-manager.js";
import type { SpeakerExpressions, DialogueSequence } from "../../types/dialogue-types.js";
import type { ReputationMeter } from "../../mechanics/reputation-meter.js";
import type { StationConfig } from "../../cleaning/station-engine.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

type BoothCustomerID = "loretta" | "ray" | "walter";

interface BoothCustomer{
    speaker:    BoothCustomerID;
    expression: SpeakerExpressions[BoothCustomerID];
    name:       string;
    script:     DialogueSequence;
    station:    StationConfig;
}

const patienceTime   = 75000;
const mistakePenalty = 0.15;
const mistakeCost    = 4;
const minPoints      = 3;
const basePoints     = 6;
const bonusPoints    = 8;

/*--Customers---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const customers:BoothCustomer[] = [
    {
        speaker:    "loretta",
        expression: "happy",
        name:       "Ms. Loretta",
        script:     boothScript.loretta,
        station:    {
            stationID:    "loretta-screen",
            label:        "Ms. Loretta's Screen",
            icon:         itemImages.cloth,
            images:       [deviceImages.phoneFront],
            tool:         "cloth",
            needsAlcohol: true,
            usesPressure: false,
            dirt:         [{type:"smudge", count:9, area:null}, {type:"dust", count:30, area:null}],
            seed:         951,
            brushSize:    0.1,
            strength:     0.12,
            sound:        "cloth-wipe",
            instruction:  "Clean it like it's your first one",
            startScript:  null,
            doneScript:   null
        }
    },
    {
        speaker:    "ray",
        expression: "happy",
        name:       "Mr. Ray",
        script:     boothScript.ray,
        station:    {
            stationID:    "ray-port",
            label:        "Mr. Ray's Port",
            icon:         itemImages.toothpicks,
            images:       [deviceImages.phonePort],
            tool:         "toothpicks",
            needsAlcohol: false,
            usesPressure: true,
            dirt:         [{type:"lint", count:10, area:null}, {type:"grime", count:4, area:null}, {type:"dust", count:20, area:null}],
            seed:         952,
            brushSize:    0.05,
            strength:     0.17,
            sound:        "brush-scrub",
            instruction:  "Show Mr. Ray what all the fuss is about",
            startScript:  null,
            doneScript:   null
        }
    },
    {
        speaker:    "walter",
        expression: "happy",
        name:       "Mr. Briggs",
        script:     boothScript.walter,
        station:    {
            stationID:    "walter-speaker",
            label:        "Mr. Briggs's Speaker",
            icon:         itemImages.brush,
            images:       [deviceImages.speaker],
            tool:         "brush",
            needsAlcohol: false,
            usesPressure: false,
            dirt:         [{type:"grime", count:12, area:null}, {type:"dust", count:30, area:null}],
            seed:         953,
            brushSize:    0.07,
            strength:     0.11,
            sound:        "brush-scrub",
            instruction:  "Clear the speaker, it's on the house",
            startScript:  null,
            doneScript:   null
        }
    }
];

/*--Line--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function serveCustomer(context:SceneContext, reputation:ReputationMeter, customer:BoothCustomer, index:number):Promise<void>{
    const character = context.addCharacter(customer.speaker, customer.expression, booth.customerX);
    character.style.pointerEvents = "none";
    await context.playDialogue(customer.script);
    character.remove();

    const patience = createPatienceMeter(context, {name:customer.name, portrait:portrait(`${customer.speaker}-${customer.expression}`), duration:patienceTime});
    patience.start();
    const mistakes = await runStations(context, [customer.station], {
        objectiveID:  `serve-${index}`,
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    ()=>patience.penalize(mistakePenalty)
    });
    const remaining = patience.stop();
    patience.destroy();
    playSfx("cash-register");
    reputation.add(Math.max(minPoints, Math.round(basePoints + remaining * bonusPoints) - mistakes * mistakeCost));
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runFestivalBooth(context:SceneContext):Promise<void>{
    context.setObjectives(customers.map((customer, index)=>({objectiveID:`serve-${index}`, text:`Serve ${customer.name}`, total:1})));
    const reputation = showReputationMeter(context);
    const andre      = context.addCharacter("andre", "happy", booth.andreX);
    andre.style.pointerEvents = "none";
    await context.playDialogue(boothScript.intro);
    andre.remove();

    for(let index = 0; index < customers.length; index++){
        await serveCustomer(context, reputation, customers[index] as BoothCustomer, index);
    }

    context.addCharacter("andre", "surprised", booth.andreX).style.pointerEvents = "none";
    await context.playDialogue(boothScript.paper);
    await context.wait(800);
};

export const sceneFestivalBooth:Scene = {
    sceneID:    "festival-booth",
    title:      "Festival Booth",
    background: backgrounds.festivalBooth,
    run:        runFestivalBooth
};