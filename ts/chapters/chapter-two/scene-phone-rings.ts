/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, phoneRingsLayout, portrait } from "./chapter-two-assets.js";
import { phoneRingsScript, callerRequests } from "./chapter-two-script.js";
import { createScheduleBoard } from "../../mechanics/schedule-board.js";
import { resetReputation } from "../../mechanics/reputation-meter.js";
import { hintElement } from "../../ui/hint-system.js";
import { playSfx } from "../../audio-manager.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";
import type { DialogueSequence } from "../../types/dialogue-types.js";
import type { ScheduleBoard } from "../../mechanics/schedule-board.js";

interface Caller{
    name:     string;
    request:  string;
    portrait: string;
    slotID:   string;
    call:     DialogueSequence;
    booked:   DialogueSequence;
}
const callers:Caller[] = [
    {name:"Denise",   request:callerRequests.denise, portrait:portrait("denise-neutral"), slotID:"10", call:phoneRingsScript.denise, booked:phoneRingsScript.deniseBooked},
    {name:"Tasha",    request:callerRequests.tasha,  portrait:portrait("tasha-neutral"),  slotID:"12", call:phoneRingsScript.tasha,  booked:phoneRingsScript.tashaBooked},
    {name:"Marcus",   request:callerRequests.marcus, portrait:portrait("marcus-neutral"), slotID:"14", call:phoneRingsScript.marcus, booked:phoneRingsScript.marcusBooked},
    {name:"Mr. Earl", request:callerRequests.earl,   portrait:portrait("earl-neutral"),   slotID:"15", call:phoneRingsScript.earl,   booked:phoneRingsScript.earlBooked}
];

/*--Calls-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function answerPhone(context:SceneContext, phone:HTMLElement):Promise<void>{
    playSfx("phone-ringtone");
    hintElement(phone);
    context.setHint(()=>hintElement(phone));
    await context.waitForClick(phone);
    phone.classList.remove("is-hinted");
    context.setHint(null);
};
async function takeCall(context:SceneContext, board:ScheduleBoard, phone:HTMLElement, caller:Caller):Promise<void>{
    await answerPhone(context, phone);
    board.setCaller({name:caller.name, request:caller.request, portrait:caller.portrait});
    await context.playDialogue(caller.call);
    await board.waitForBooking(caller.slotID, caller.name);
    board.setCaller(null);
    await context.playDialogue(caller.booked);
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runPhoneRings(context:SceneContext):Promise<void>{
    resetReputation();
    context.setObjectives([
        {objectiveID:"book-customers", text:"Book today's customers", total:callers.length}
    ]);
    const phone = context.addItem("john-phone", deviceImages.phoneFront, phoneRingsLayout.johnPhone);
    await context.playDialogue(phoneRingsScript.morning.slice(0, 1));

    const board = createScheduleBoard(context, phoneRingsLayout.slots);
    for(let index = 0; index < callers.length; index++){
        const caller = callers[index] as Caller;
        if(index === 0){
            playSfx("phone-ringtone");
            await context.playDialogue(phoneRingsScript.morning.slice(1));
        }
        await takeCall(context, board, phone, caller);
        context.updateObjective("book-customers", index + 1);
    }

    await context.playDialogue(phoneRingsScript.outro);
    await context.wait(800);
};

export const scenePhoneRings:Scene = {
    sceneID:    "phone-rings",
    title:      "The Phone Rings",
    background: backgrounds.kitchenMorning,
    run:        runPhoneRings
};