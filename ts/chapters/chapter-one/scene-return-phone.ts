/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, returnPhoneLayout } from "./chapter-one-assets.js";
import { returnPhoneScript } from "./chapter-one-script.js";
import { tapHotspot } from "../../scene-helpers.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runReturnPhone(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"knock",          text:"Knock on Ms. Loretta's door", total:null},
        {objectiveID:"return-phone",   text:"Give back the phone",          total:null},
        {objectiveID:"accept-payment", text:"Accept the payment",           total:null}
    ]);
    await tapHotspot(context, "loretta-door", "Ms. Loretta's Door", returnPhoneLayout.door);
    context.completeObjective("knock");

    const loretta = context.addCharacter("loretta", "happy", returnPhoneLayout.lorettaX);
    await context.wait(400);
    await tapHotspot(context, "give-phone", "Give Back the Phone", returnPhoneLayout.payment);
    context.completeObjective("return-phone");
    await context.playDialogue(returnPhoneScript.arrival);

    loretta.src = "assets/images/portraits/loretta-laughing.webp";
    await tapHotspot(context, "accept-payment", "Accept $100", returnPhoneLayout.payment);
    context.completeObjective("accept-payment");
    context.showToast("Ms. Loretta paid you $100!");
    await context.playDialogue(returnPhoneScript.thanks);
    await context.wait(800);
};
export const sceneReturnPhone:Scene = {
    sceneID:    "return-phone",
    title:      "Returning the Phone",
    background: backgrounds.lorettaPorch,
    run:        runReturnPhone
};