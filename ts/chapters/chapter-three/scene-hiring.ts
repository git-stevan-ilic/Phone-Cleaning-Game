/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, shopLayout, portrait } from "./chapter-three-assets.js";
import { hiringScript, hireChoices } from "./chapter-three-script.js";
import { askQuestion } from "../../mechanics/answer-choices.js";
import { playSfx } from "../../audio-manager.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

const leaveTime = 500;

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runHiring(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"interview", text:"Interview the applicants", total:2},
        {objectiveID:"hire",      text:"Choose who to hire",       total:null}
    ]);
    await context.playDialogue(hiringScript.intro);

    playSfx("shop-bell");
    const kyle = context.addCharacter("kyle", "happy", shopLayout.customerX);
    kyle.style.pointerEvents = "none";
    await context.playDialogue(hiringScript.kyle);
    kyle.remove();
    context.updateObjective("interview", 1);
    await context.wait(leaveTime);

    playSfx("shop-bell");
    const andre = context.addCharacter("andre", "neutral", shopLayout.customerX);
    andre.style.pointerEvents = "none";
    await context.playDialogue(hiringScript.andre);
    context.updateObjective("interview", 2);

    await askQuestion(context, hireChoices, ()=>context.playDialogue(hiringScript.wrongHire));
    andre.src = portrait("andre-happy");
    context.completeObjective("hire");
    context.showToast("Andre joined the team!");
    await context.playDialogue(hiringScript.hired);
    await context.wait(800);
};

export const sceneHiring:Scene = {
    sceneID:    "hiring",
    title:      "Hiring Help",
    background: backgrounds.shopFinished,
    run:        runHiring
};