/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { isInsideElement, waitForTaps, tapHotspot } from "../../scene-helpers.js";
import { storefrontScript, walterAnswers } from "./chapter-three-script.js";
import { backgrounds, storefrontLayout, portrait } from "./chapter-three-assets.js";
import { askQuestion } from "../../mechanics/answer-choices.js";
import { hintElement } from "../../ui/hint-system.js";
import type { Scene, SceneContext, ScenePosition } from "../../types/scene-types.js";
import type { DialogueSequence } from "../../types/dialogue-types.js";
import type { AnswerOption } from "../../mechanics/answer-choices.js";

interface InspectSpot{
    spotID:   string;
    label:    string;
    position: ScenePosition;
    script:   DialogueSequence;
}
interface Question{
    question: DialogueSequence;
    answers:  AnswerOption[];
    reply:    DialogueSequence;
}

const inspectSpots:InspectSpot[] = [
    {spotID:"counter", label:"Counter",       position:storefrontLayout.counter, script:storefrontScript.counter},
    {spotID:"light",   label:"Ceiling Light", position:storefrontLayout.light,   script:storefrontScript.light},
    {spotID:"shelves", label:"Wall Shelves",  position:storefrontLayout.shelves, script:storefrontScript.shelves}
];
const questions:Question[] = [
    {question:storefrontScript.questionPlan,  answers:walterAnswers.plan,  reply:storefrontScript.answerPlan},
    {question:storefrontScript.questionClean, answers:walterAnswers.clean, reply:storefrontScript.answerClean}
];

/*--Inspection--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function inspectShop(context:SceneContext):Promise<void>{
    const hotspots = inspectSpots.map((spot)=>context.addHotspot(spot.spotID, spot.label, spot.position));
    const found    = new Set<string>();

    context.setHint(()=>{
        const hotspot = hotspots[inspectSpots.findIndex((spot)=>!found.has(spot.spotID))];
        if(hotspot) hintElement(hotspot);
    });
    await waitForTaps(context.sceneLayer, context.signal, async(point)=>{
        const index   = inspectSpots.findIndex((spot, spotIndex)=>!found.has(spot.spotID) && isInsideElement(point, hotspots[spotIndex] as HTMLElement));
        const spot    = inspectSpots[index];
        const hotspot = hotspots[index];
        if(!spot || !hotspot) return false;
        found.add(spot.spotID);
        hotspot.classList.add("is-found");
        context.updateObjective("inspect-shop", found.size);
        await context.playDialogue(spot.script);
        return found.size === inspectSpots.length;
    });
    context.setHint(null);
    hotspots.forEach((hotspot)=>hotspot.remove());
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runStorefront(context:SceneContext):Promise<void>{
    context.setObjectives([
        {objectiveID:"go-inside",       text:"Go inside with Mr. Briggs",    total:null},
        {objectiveID:"inspect-shop",    text:"Inspect the empty shop",       total:inspectSpots.length},
        {objectiveID:"answer-walter",   text:"Answer Mr. Briggs's questions", total:questions.length}
    ]);
    await context.playDialogue(storefrontScript.arrival);
    const walterOutside = context.addCharacter("walter", "neutral", storefrontLayout.walterOutX);
    walterOutside.style.pointerEvents = "none";
    await context.playDialogue(storefrontScript.walter);
    await tapHotspot(context, "entrance", "Go Inside", storefrontLayout.entrance);
    walterOutside.remove();
    context.completeObjective("go-inside");

    await context.setBackground(backgrounds.shopEmpty);
    const walter = context.addCharacter("walter", "neutral", storefrontLayout.walterInX);
    walter.style.pointerEvents = "none";
    await inspectShop(context);

    await context.playDialogue(storefrontScript.questionsIntro);
    for(let index = 0; index < questions.length; index++){
        const item = questions[index] as Question;
        await context.playDialogue(item.question);
        await askQuestion(context, item.answers, ()=>context.playDialogue(storefrontScript.tryAgain));
        await context.playDialogue(item.reply);
        context.updateObjective("answer-walter", index + 1);
    }

    walter.src = portrait("walter-happy");
    await context.playDialogue(storefrontScript.key.slice(0, 1));
    context.showToast("Got the key!");
    await context.playDialogue(storefrontScript.key.slice(1));
    await context.wait(800);
};

export const sceneStorefront:Scene = {
    sceneID:    "storefront",
    title:      "The Empty Storefront",
    background: backgrounds.storefront,
    run:        runStorefront
};