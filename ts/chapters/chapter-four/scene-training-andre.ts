/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds, deviceImages, itemImages, shop, stationTray, stationMargin } from "./chapter-four-assets.js";
import { trainingScript, trainingAnswers, stationWarnings } from "./chapter-four-script.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { askQuestion } from "../../mechanics/answer-choices.js";
import { runStations } from "../../cleaning/station-engine.js";
import type { DialogueSequence } from "../../types/dialogue-types.js";
import type { AnswerOption } from "../../mechanics/answer-choices.js";
import type { StationConfig } from "../../cleaning/station-engine.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

interface Correction{
    mistake: DialogueSequence;
    answers: AnswerOption[];
    reply:   DialogueSequence;
}

const answerPoints = 8;
const wrongCost    = 4;
const minAnswer    = 2;
const tabletPoints = 10;
const mistakeCost  = 5;
const minTablet    = 3;

const corrections:Correction[] = [
    {mistake:trainingScript.spray, answers:trainingAnswers.spray, reply:trainingScript.answerSpray},
    {mistake:trainingScript.pin,   answers:trainingAnswers.pin,   reply:trainingScript.answerPin},
    {mistake:trainingScript.damp,  answers:trainingAnswers.damp,  reply:trainingScript.answerDamp}
];
const tabletStations:StationConfig[] = [
    {
        stationID:    "tablet-screen",
        label:        "Tablet Screen",
        icon:         itemImages.cloth,
        images:       [deviceImages.tabletFront],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:14, area:null}, {type:"grime", count:6, area:null}, {type:"dust", count:30, area:null}],
        seed:         911,
        brushSize:    0.08,
        strength:     0.09,
        sound:        "cloth-wipe",
        instruction:  "Show Andre how it's done",
        startScript:  null,
        doneScript:   null
    }
];

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runTrainingAndre(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"correct-andre", text:"Catch Andre's mistakes", total:corrections.length},
        {objectiveID:"finish-tablet", text:"Finish Tasha's tablet",  total:tabletStations.length}
    ]);
    const reputation = showReputationMeter(context);
    const andre      = context.addCharacter("andre", "neutral", shop.andreX);
    andre.style.pointerEvents = "none";
    await context.playDialogue(trainingScript.intro);

    for(let index = 0; index < corrections.length; index++){
        const item     = corrections[index] as Correction;
        await context.playDialogue(item.mistake);
        const mistakes = await askQuestion(context, item.answers, ()=>context.playDialogue(trainingScript.tryAgain));
        await context.playDialogue(item.reply);
        context.updateObjective("correct-andre", index + 1);
        reputation.add(Math.max(minAnswer, answerPoints - mistakes * wrongCost));
    }
    await context.playDialogue(trainingScript.learned);
    andre.remove();

    const mistakes = await runStations(context, tabletStations, {
        objectiveID:  "finish-tablet",
        tray:         stationTray,
        margin:       stationMargin,
        warnings:     stationWarnings,
        showGuidance: false,
        onMistake:    null
    });
    reputation.add(Math.max(minTablet, tabletPoints - mistakes * mistakeCost));

    context.addCharacter("tasha", "happy", shop.customerX).style.pointerEvents = "none";
    context.addCharacter("andre", "happy", shop.andreX).style.pointerEvents   = "none";
    await context.playDialogue(trainingScript.tashaDone);
    await context.wait(800);
};

export const sceneTrainingAndre:Scene = {
    sceneID:    "training-andre",
    title:      "Training Andre",
    background: backgrounds.shop,
    run:        runTrainingAndre
};