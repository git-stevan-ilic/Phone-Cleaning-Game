import { getElement } from "../screen-manager.js";
import { playSfx } from "../audio-manager.js";
const objectives = new Map();
function createObjectiveElement(definition) {
    const element = document.createElement("li");
    element.className = "objective-item is-new";
    element.textContent = definition.text;
    element.addEventListener("animationend", () => element.classList.remove("is-new"), { once: true });
    let progress = null;
    if (definition.total !== null) {
        progress = document.createElement("span");
        progress.className = "objective-progress";
        progress.textContent = `0/${definition.total}`;
        element.appendChild(progress);
    }
    return { definition: definition, current: 0, isComplete: false, element: element, progress: progress };
}
;
function markComplete(state) {
    if (state.isComplete)
        return;
    state.isComplete = true;
    state.element.classList.add("is-complete");
    playSfx("mission-complete");
}
;
export function setObjectiveTitle(title) {
    getElement("objective-scene-title").textContent = title;
}
;
export function setObjectives(definitions) {
    const list = getElement("objective-list");
    list.replaceChildren();
    objectives.clear();
    definitions.forEach((definition) => {
        const state = createObjectiveElement(definition);
        objectives.set(definition.objectiveID, state);
        list.appendChild(state.element);
    });
}
;
export function updateObjective(objectiveID, current) {
    const state = objectives.get(objectiveID);
    if (!state || state.isComplete)
        return;
    const total = state.definition.total;
    state.current = total === null ? current : Math.min(current, total);
    if (state.progress && total !== null)
        state.progress.textContent = `${state.current}/${total}`;
    if (total !== null && state.current >= total)
        markComplete(state);
}
;
export function completeObjective(objectiveID) {
    const state = objectives.get(objectiveID);
    if (!state)
        return;
    const total = state.definition.total;
    if (state.progress && total !== null) {
        state.current = total;
        state.progress.textContent = `${total}/${total}`;
    }
    markComplete(state);
}
;
export function clearObjectives() {
    getElement("objective-list").replaceChildren();
    getElement("objective-scene-title").textContent = "";
    objectives.clear();
}
;
export function areAllObjectivesComplete() {
    return [...objectives.values()].every((state) => state.isComplete);
}
;
//# sourceMappingURL=objective-tracker.js.map