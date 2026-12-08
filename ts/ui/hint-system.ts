/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import type { HintAction } from "../types/scene-types.js";
import { getElement, isAnyOverlayOpen } from "../screen-manager.js";

const idleDelay         = 10;
const highlightDuration = 6000;

let hintAction:HintAction | null = null;
let idleSeconds                  = 0;
let ticker                       = 0;

/*--Helpers-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function getHintButton():HTMLButtonElement{
    return getElement<HTMLButtonElement>("hint-button");
};
function resetIdle():void{
    idleSeconds = 0;
    getHintButton().classList.remove("is-ready");
};
function isDialogueOpen():boolean{
    return !getElement("dialogue-bubble").hidden;
};
function tick():void{
    if(!hintAction) return;
    if(isAnyOverlayOpen() || isDialogueOpen()) return;
    idleSeconds++;
    if(idleSeconds >= idleDelay) getHintButton().classList.add("is-ready");
};
function runHint():void{
    if(!hintAction) return;
    resetIdle();
    hintAction();
};

/*--Setup-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function initHints():void{
    getElement("chapter-scene").addEventListener("pointerdown", (event)=>{
        const target = event.target as HTMLElement;
        if(target.closest("#hint-button")) return;
        resetIdle();
    });
    getHintButton().addEventListener("click", runHint);
    getHintButton().disabled = true;
};
export function startHints():void{
    stopHints();
    resetIdle();
    ticker = window.setInterval(tick, 1000);
};
export function stopHints():void{
    window.clearInterval(ticker);
    hintAction = null;
    getHintButton().disabled = true;
    resetIdle();
};

/*--Hints-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function setHint(action:HintAction | null):void{
    hintAction               = action;
    getHintButton().disabled = action === null;
    resetIdle();
};
export function hintElement(element:HTMLElement):void{
    const clear = ():void=>element.classList.remove("is-hinted");
    element.classList.add("is-hinted");
    element.addEventListener("pointerdown", clear, {once:true});
    window.setTimeout(clear, highlightDuration);
};