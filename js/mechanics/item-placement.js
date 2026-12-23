import { isInsideElement, waitForTaps } from "../scene-helpers.js";
import { hintElement } from "../ui/hint-system.js";
import { playSfx } from "../audio-manager.js";
const wrongText = "That doesn't go there.";
export async function runPlacement(context, items, onPlaced) {
    const states = items.map((item) => {
        const zone = context.addHotspot(`${item.itemID}-zone`, item.label, item.dropZone);
        const element = context.addItem(item.itemID, item.image, item.staging);
        zone.classList.add("drop-zone");
        return { item: item, element: element, zone: zone, isDone: false };
    });
    let selected = null;
    let mistakes = 0;
    let placed = 0;
    const select = (state) => {
        selected = state;
        states.forEach((item) => {
            item.element.classList.toggle("is-selected", item === state);
            item.zone.classList.toggle("is-armed", state !== null && !item.isDone);
        });
    };
    context.setHint(() => {
        if (selected) {
            hintElement(selected.zone);
            return;
        }
        const next = states.find((state) => !state.isDone);
        if (next)
            hintElement(next.element);
    });
    await waitForTaps(context.sceneLayer, context.signal, async (point) => {
        const picked = states.find((state) => !state.isDone && isInsideElement(point, state.element));
        if (picked) {
            select(picked);
            playSfx("button-click");
            return false;
        }
        if (!selected)
            return false;
        const target = states.find((state) => !state.isDone && isInsideElement(point, state.zone));
        if (!target)
            return false;
        if (target !== selected) {
            mistakes++;
            context.showToast(wrongText);
            return false;
        }
        const done = selected;
        done.isDone = true;
        done.element.remove();
        done.zone.remove();
        context.addItem(`${done.item.itemID}-placed`, done.item.image, done.item.placed).classList.add("is-placed");
        playSfx("item-pickup");
        select(null);
        placed++;
        await onPlaced(done.item.itemID);
        return placed === states.length;
    });
    context.setHint(null);
    return mistakes;
}
;
//# sourceMappingURL=item-placement.js.map