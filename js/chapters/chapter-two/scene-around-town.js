import { backgrounds, aroundTownLayout, portrait } from "./chapter-two-assets.js";
import { aroundTownScript, quizAnswers } from "./chapter-two-script.js";
import { showReputationMeter } from "../../mechanics/reputation-meter.js";
import { askQuestion } from "../../mechanics/answer-choices.js";
import { tapHotspot } from "../../scene-helpers.js";
const flyerPoints = 5;
const answerPoints = 10;
const wrongCost = 4;
const minPoints = 2;
const questions = [
    { question: aroundTownScript.questionShirt, answers: quizAnswers.shirt, reply: aroundTownScript.answerShirt },
    { question: aroundTownScript.questionSpray, answers: quizAnswers.spray, reply: aroundTownScript.answerSpray },
    { question: aroundTownScript.questionCharger, answers: quizAnswers.charger, reply: aroundTownScript.answerCharger }
];
async function runAroundTown(context) {
    context.setObjectives([
        { objectiveID: "go-barbershop", text: "Head to Mr. Earl's barbershop", total: null },
        { objectiveID: "pin-flyer", text: "Pin your flyer on the board", total: null },
        { objectiveID: "answer-questions", text: "Answer the customers' questions", total: questions.length }
    ]);
    const reputation = showReputationMeter(context);
    await context.playDialogue(aroundTownScript.street);
    await tapHotspot(context, "barbershop-walk", "Earl's Barbershop", aroundTownLayout.barbershopWalk);
    context.completeObjective("go-barbershop");
    await context.setBackground(backgrounds.barbershop);
    const earl = context.addCharacter("earl", "happy", aroundTownLayout.earlX);
    await context.playDialogue(aroundTownScript.board);
    await tapHotspot(context, "bulletin-board", "Bulletin Board", aroundTownLayout.bulletinBoard);
    context.showToast("Flyer pinned!");
    context.completeObjective("pin-flyer");
    reputation.add(flyerPoints);
    earl.src = portrait("earl-neutral");
    await context.playDialogue(aroundTownScript.quizIntro);
    for (let index = 0; index < questions.length; index++) {
        const item = questions[index];
        await context.playDialogue(item.question);
        const mistakes = await askQuestion(context, item.answers, () => context.playDialogue(aroundTownScript.tryAgain));
        await context.playDialogue(item.reply);
        context.updateObjective("answer-questions", index + 1);
        reputation.add(Math.max(minPoints, answerPoints - mistakes * wrongCost));
    }
    earl.src = portrait("earl-laughing");
    await context.playDialogue(aroundTownScript.outro);
    await context.wait(800);
}
;
export const sceneAroundTown = {
    sceneID: "around-town",
    title: "Around Town",
    background: backgrounds.mainStreet,
    run: runAroundTown
};
//# sourceMappingURL=scene-around-town.js.map