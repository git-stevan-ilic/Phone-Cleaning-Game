/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import type { ObjectiveDefinition } from "../types/scene-types.js";
import { getElement } from "../screen-manager.js";
import { playSfx } from "../audio-manager.js";

interface ObjectiveState{
    definition: ObjectiveDefinition;
    current:    number;
    isComplete: boolean;
    element:    HTMLLIElement;
    progress:   HTMLSpanElement | null;
}

const objectives = new Map<string, ObjectiveState>();

/*--Rendering---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createObjectiveElement(definition:ObjectiveDefinition):ObjectiveState{
    const element       = document.createElement("li");
    element.className   = "objective-item is-new";
    element.textContent = definition.text;
    element.addEventListener("animationend", ()=>element.classList.remove("is-new"), {once:true});
    let progress:HTMLSpanElement | null = null;
    if(definition.total !== null){
        progress             = document.createElement("span");
        progress.className   = "objective-progress";
        progress.textContent = `0/${definition.total}`;
        element.appendChild(progress);
    }
    return {definition:definition, current:0, isComplete:false, element:element, progress:progress};
};
function markComplete(state:ObjectiveState):void{
    if(state.isComplete) return;
    state.isComplete = true;
    state.element.classList.add("is-complete");
    playSfx("mission-complete");
};

/*--Tracker-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function setObjectiveTitle(title:string):void{
    getElement("objective-scene-title").textContent = title;
};
export function setObjectives(definitions:ObjectiveDefinition[]):void{
    const list = getElement("objective-list");
    list.replaceChildren();
    objectives.clear();
    definitions.forEach((definition)=>{
        const state = createObjectiveElement(definition);
        objectives.set(definition.objectiveID, state);
        list.appendChild(state.element);
    });
};
export function updateObjective(objectiveID:string, current:number):void{
    const state = objectives.get(objectiveID);
    if(!state || state.isComplete) return;
    const total   = state.definition.total;
    state.current = total === null ? current : Math.min(current, total);
    if(state.progress && total !== null) state.progress.textContent = `${state.current}/${total}`;
    if(total !== null && state.current >= total) markComplete(state);
};
export function completeObjective(objectiveID:string):void{
    const state = objectives.get(objectiveID);
    if(!state) return;
    const total = state.definition.total;
    if(state.progress && total !== null){
        state.current              = total;
        state.progress.textContent = `${total}/${total}`;
    }
    markComplete(state);
};
export function clearObjectives():void{
    getElement("objective-list").replaceChildren();
    getElement("objective-scene-title").textContent = "";
    objectives.clear();
};
export function areAllObjectivesComplete():boolean{
    return [...objectives.values()].every((state)=>state.isComplete);
};