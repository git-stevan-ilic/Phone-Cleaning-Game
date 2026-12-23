/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, shopLayout, stationTray, stationMargin, portrait } from "./chapter-three-assets.js";
import { grandOpeningScript, jobRequests, stationWarnings } from "./chapter-three-script.js";
import { createScheduleBoard } from "../../mechanics/schedule-board.js";
import { runStations } from "../../cleaning/station-engine.js";
import { playSfx } from "../../audio-manager.js";
import type { SpeakerExpressions, DialogueSequence } from "../../types/dialogue-types.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";
import type { StationConfig } from "../../cleaning/station-engine.js";
import type { ScheduleBoard } from "../../mechanics/schedule-board.js";

type CustomerID = "loretta" | "denise" | "earl" | "tasha";
interface OpeningCustomer{
    speaker:    CustomerID;
    expression: SpeakerExpressions[CustomerID];
    name:       string;
    request:    string;
    slotID:     string;
    script:     DialogueSequence;
}
const customers:OpeningCustomer[] = [
    {speaker:"loretta", expression:"happy",   name:"Ms. Loretta", request:jobRequests.loretta, slotID:"andre", script:grandOpeningScript.loretta},
    {speaker:"denise",  expression:"happy",   name:"Denise",      request:jobRequests.denise,  slotID:"andre", script:grandOpeningScript.denise},
    {speaker:"earl",    expression:"neutral", name:"Mr. Earl",    request:jobRequests.earl,    slotID:"john",  script:grandOpeningScript.earl},
    {speaker:"tasha",   expression:"neutral", name:"Tasha",       request:jobRequests.tasha,   slotID:"john",  script:grandOpeningScript.tasha}
];

/*--Stations----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const johnsJobs:StationConfig[] = [
    {
        stationID:    "earl-case",
        label:        "Earl's Case",
        icon:         itemImages.soapyWater,
        images:       [deviceImages.earlCase],
        tool:         "soapyWater",
        needsAlcohol: false,
        usesPressure: false,
        dirt:         [{type:"grime", count:12, area:null}, {type:"smudge", count:6, area:null}, {type:"dust", count:20, area:null}],
        seed:         601,
        brushSize:    0.09,
        strength:     0.11,
        sound:        "cloth-wipe",
        instruction:  "Work the grime out of the leather",
        startScript:  null,
        doneScript:   grandOpeningScript.earlDone
    },
    {
        stationID:    "tasha-port",
        label:        "Tasha's Port",
        icon:         itemImages.toothpicks,
        images:       [deviceImages.tabletPort],
        tool:         "toothpicks",
        needsAlcohol: false,
        usesPressure: true,
        dirt:         [{type:"grime", count:8, area:null}, {type:"lint", count:6, area:null}, {type:"dust", count:20, area:null}],
        seed:         602,
        brushSize:    0.05,
        strength:     0.17,
        sound:        "brush-scrub",
        instruction:  "Gently clear the crumbs from the port",
        startScript:  null,
        doneScript:   grandOpeningScript.tashaDone
    }
];

/*--Job Board---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function assignJob(context:SceneContext, board:ScheduleBoard, customer:OpeningCustomer):Promise<void>{
    playSfx("shop-bell");
    const character = context.addCharacter(customer.speaker, customer.expression, shopLayout.customerX);
    character.style.pointerEvents = "none";
    board.setCaller({name:customer.name, request:customer.request, portrait:portrait(`${customer.speaker}-${customer.expression}`)});
    await context.playDialogue(customer.script);
    await board.waitForBooking(customer.slotID, customer.name);
    board.setCaller(null);
    character.remove();
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runGrandOpening(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"assign-jobs", text:"Assign each job",       total:customers.length},
        {objectiveID:"johns-jobs",  text:"Finish John's two jobs", total:johnsJobs.length}
    ]);
    playSfx("shop-bell");
    const andre = context.addCharacter("andre", "neutral", shopLayout.andreX);
    andre.style.pointerEvents = "none";
    await context.playDialogue(grandOpeningScript.intro);

    const board = createScheduleBoard(context, shopLayout.jobSlots, {title:"Who Takes the Job?", idleText:"Waiting for customers...", allowRepeat:true});
    for(let index = 0; index < customers.length; index++){
        await assignJob(context, board, customers[index] as OpeningCustomer);
        context.updateObjective("assign-jobs", index + 1);
    }
    await context.playDialogue(grandOpeningScript.assigned);
    board.destroy();
    andre.remove();

    await runStations(context, johnsJobs, {
        objectiveID:  "johns-jobs",
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    null
    });
    await context.wait(800);
};

export const sceneGrandOpening:Scene = {
    sceneID:    "grand-opening",
    title:      "Grand Opening",
    background: backgrounds.shopFinished,
    run:        runGrandOpening
};