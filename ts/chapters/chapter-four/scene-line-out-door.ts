/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, shop, stationTray, stationMargin, portrait } from "./chapter-four-assets.js";
import { showReputationMeter, resetReputation } from "../../mechanics/reputation-meter.js";
import { lineScript, priorityRequests, stationWarnings } from "./chapter-four-script.js";
import { createPatienceMeter } from "../../mechanics/patience-meter.js";
import { createScheduleBoard } from "../../mechanics/schedule-board.js";
import { runStations } from "../../cleaning/station-engine.js";
import { playSfx } from "../../audio-manager.js";
import type { SpeakerExpressions, DialogueSequence } from "../../types/dialogue-types.js";
import type { ScheduleBoard } from "../../mechanics/schedule-board.js";
import type { StationConfig } from "../../cleaning/station-engine.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

type LineCustomerID = "marcus" | "tasha" | "earl";

interface LineCustomer{
    speaker:    LineCustomerID;
    expression: SpeakerExpressions[LineCustomerID];
    name:       string;
    request:    string;
    slotID:     string;
    script:     DialogueSequence;
}

const patienceTime   = 90000;
const mistakePenalty = 0.15;
const mistakeCost    = 5;
const minPoints      = 5;
const basePoints     = 10;
const bonusPoints    = 20;

const customers:LineCustomer[] = [
    {speaker:"marcus", expression:"worried", name:"Marcus",   request:priorityRequests.marcus, slotID:"now",       script:lineScript.marcus},
    {speaker:"tasha",  expression:"neutral", name:"Tasha",    request:priorityRequests.tasha,  slotID:"morning",   script:lineScript.tasha},
    {speaker:"earl",   expression:"happy",   name:"Mr. Earl", request:priorityRequests.earl,   slotID:"afternoon", script:lineScript.earl}
];
const marcusStations:StationConfig[] = [
    {
        stationID:    "screen",
        label:        "Screen & Back",
        icon:         itemImages.cloth,
        images:       [deviceImages.phoneFront, deviceImages.marcusBack],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:10, area:null}, {type:"grime", count:5, area:null}, {type:"dust", count:35, area:null}],
        seed:         901,
        brushSize:    0.09,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Get his screen clean before his route",
        startScript:  null,
        doneScript:   null
    }
];

/*--Priorities--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function setPriority(context:SceneContext, board:ScheduleBoard, customer:LineCustomer):Promise<void>{
    playSfx("shop-bell");
    const character = context.addCharacter(customer.speaker, customer.expression, shop.customerX);
    character.style.pointerEvents = "none";
    board.setCaller({name:customer.name, request:customer.request, portrait:portrait(`${customer.speaker}-${customer.expression}`)});
    await context.playDialogue(customer.script);
    await board.waitForBooking(customer.slotID, customer.name);
    board.setCaller(null);
    character.remove();
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runLineOutDoor(context:SceneContext):Promise<void>{
    resetReputation();
    context.setObjectives([
        {objectiveID:"set-priorities", text:"Put the line in order",       total:customers.length},
        {objectiveID:"help-marcus",    text:"Clean Marcus's phone in time", total:marcusStations.length}
    ]);
    const reputation = showReputationMeter(context);
    const andre      = context.addCharacter("andre", "surprised", shop.andreX);
    andre.style.pointerEvents = "none";
    await context.playDialogue(lineScript.opening);

    const board = createScheduleBoard(context, shop.prioritySlots, {title:"Priority Board", idleText:"Next in line...", allowRepeat:false});
    for(let index = 0; index < customers.length; index++){
        await setPriority(context, board, customers[index] as LineCustomer);
        context.updateObjective("set-priorities", index + 1);
    }
    await context.playDialogue(lineScript.ordered);
    board.destroy();
    andre.remove();

    const patience = createPatienceMeter(context, {name:"Marcus", portrait:portrait("marcus-worried"), duration:patienceTime});
    patience.start();
    const mistakes = await runStations(context, marcusStations, {
        objectiveID:  "help-marcus",
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    ()=>patience.penalize(mistakePenalty)
    });
    const remaining = patience.stop();
    patience.destroy();

    context.addCharacter("marcus", "happy", shop.customerX).style.pointerEvents = "none";
    playSfx("cash-register");
    reputation.add(Math.max(minPoints, Math.round(basePoints + remaining * bonusPoints) - mistakes * mistakeCost));
    await context.playDialogue(lineScript.marcusDone);
    await context.wait(800);
};

export const sceneLineOutDoor:Scene = {
    sceneID:    "line-out-door",
    title:      "The Line Out the Door",
    background: backgrounds.shop,
    run:        runLineOutDoor
};