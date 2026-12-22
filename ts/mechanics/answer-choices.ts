/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { createHud, waitForTaps, isInsideElement } from "../scene-helpers.js";
import { hintElement } from "../ui/hint-system.js";
import { playSfx } from "../audio-manager.js";
import type { SceneContext } from "../types/scene-types.js";

export interface AnswerOption{
    text:      string;
    isCorrect: boolean;
}

export type WrongHandler = ()=>Promise<void>;
const correctTime = 700;

/*--Helpers-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function shuffle<T>(items:T[]):T[]{
    const copy = [...items];
    for(let index = copy.length - 1; index > 0; index--){
        const swap  = Math.floor(Math.random() * (index + 1));
        const item  = copy[index] as T;
        copy[index] = copy[swap] as T;
        copy[swap]  = item;
    }
    return copy;
};
function createChoiceButton(text:string):HTMLButtonElement{
    const button       = document.createElement("button");
    button.type        = "button";
    button.className   = "answer-choice";
    button.textContent = text;
    return button;
};

/*--Choices-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export async function askQuestion(context:SceneContext, options:AnswerOption[], onWrong:WrongHandler):Promise<number>{
    const hud       = createHud(context);
    const container = document.createElement("div");
    const shuffled  = shuffle(options);
    const buttons   = shuffled.map((option)=>createChoiceButton(option.text));
    const tried     = new Set<number>();
    let mistakes    = 0;

    container.className = "answer-choices";
    container.append(...buttons);
    hud.appendChild(container);
    context.setHint(()=>{
        const correct = buttons[shuffled.findIndex((option)=>option.isCorrect)];
        if(correct) hintElement(correct);
    });
    try{
        await waitForTaps(container, context.signal, async(point)=>{
            const index  = buttons.findIndex((button, buttonIndex)=>!tried.has(buttonIndex) && isInsideElement(point, button));
            const option = shuffled[index];
            const button = buttons[index];
            if(!option || !button) return false;
            if(!option.isCorrect){
                tried.add(index);
                mistakes++;
                button.classList.add("is-wrong");
                button.disabled = true;
                await onWrong();
                return false;
            }
            button.classList.add("is-correct");
            playSfx("mission-complete");
            await context.wait(correctTime);
            return true;
        });
    }finally{
        context.setHint(null);
        hud.remove();
    }
    return mistakes;
};