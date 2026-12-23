/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, itemImages, stage } from "./chapter-four-assets.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { crownScript } from "./chapter-four-script.js";
import { hintElement } from "../../ui/hint-system.js";
import { playSfx } from "../../audio-manager.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

const collectTime = 500;
const cheerDelay  = 600;

/*--Taps--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function tapAndCollect(context:SceneContext, element:HTMLElement):Promise<void>{
    context.setHint(()=>hintElement(element));
    await context.waitForClick(element);
    context.setHint(null);
    element.classList.add("is-collected");
    window.setTimeout(()=>element.remove(), collectTime);
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runSparklingKing(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"read-paper", text:"Read the morning paper", total:null},
        {objectiveID:"take-stage", text:"Step up onto the stage", total:null},
        {objectiveID:"wear-crown", text:"Accept the crown",       total:null}
    ]);
    showReputationMeter(context);
    const andre = context.addCharacter("andre", "happy", stage.rightX);
    andre.style.pointerEvents = "none";
    await context.playDialogue(crownScript.intro);

    const paper = context.addItem("newspaper", itemImages.newspaper, stage.newspaper);
    await tapAndCollect(context, paper);
    playSfx("item-pickup");
    context.completeObjective("read-paper");
    await context.playDialogue(crownScript.headline);

    await context.playDialogue(crownScript.stage);
    const steps = context.addHotspot("stage-steps", "Stage steps", stage.steps);
    await tapAndCollect(context, steps);
    context.completeObjective("take-stage");
    playSfx("crowd-cheer");
    andre.remove();

    const john = context.addCharacter("john", "happy", stage.leftX);
    john.style.pointerEvents = "none";
    context.addCharacter("andre", "happy", stage.rightX).style.pointerEvents = "none";
    const crown = context.addItem("crown", itemImages.crown, stage.crown);
    await tapAndCollect(context, crown);
    playSfx("mission-complete");
    context.completeObjective("wear-crown");
    await context.wait(cheerDelay);
    playSfx("crowd-cheer");
    await context.playDialogue(crownScript.crown);

    await context.playDialogue(crownScript.speech);
    playSfx("camera-shutter");
    await context.wait(cheerDelay);
    playSfx("crowd-cheer");
    await context.playDialogue(crownScript.finale);
    await context.wait(1200);
};

export const sceneSparklingKing:Scene = {
    sceneID:    "sparkling-king",
    title:      "The Sparkling Phone King",
    background: backgrounds.festivalStage,
    run:        runSparklingKing
};