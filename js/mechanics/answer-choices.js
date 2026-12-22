import { createHud, waitForTaps, isInsideElement } from "../scene-helpers.js";
import { hintElement } from "../ui/hint-system.js";
import { playSfx } from "../audio-manager.js";
const correctTime = 700;
function shuffle(items) {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.floor(Math.random() * (index + 1));
        const item = copy[index];
        copy[index] = copy[swap];
        copy[swap] = item;
    }
    return copy;
}
;
function createChoiceButton(text) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer-choice";
    button.textContent = text;
    return button;
}
;
export async function askQuestion(context, options, onWrong) {
    const hud = createHud(context);
    const container = document.createElement("div");
    const shuffled = shuffle(options);
    const buttons = shuffled.map((option) => createChoiceButton(option.text));
    const tried = new Set();
    let mistakes = 0;
    container.className = "answer-choices";
    container.append(...buttons);
    hud.appendChild(container);
    context.setHint(() => {
        const correct = buttons[shuffled.findIndex((option) => option.isCorrect)];
        if (correct)
            hintElement(correct);
    });
    try {
        await waitForTaps(container, context.signal, async (point) => {
            const index = buttons.findIndex((button, buttonIndex) => !tried.has(buttonIndex) && isInsideElement(point, button));
            const option = shuffled[index];
            const button = buttons[index];
            if (!option || !button)
                return false;
            if (!option.isCorrect) {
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
    }
    finally {
        context.setHint(null);
        hud.remove();
    }
    return mistakes;
}
;
//# sourceMappingURL=answer-choices.js.map