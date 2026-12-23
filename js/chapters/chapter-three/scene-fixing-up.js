import { backgrounds, itemImages, fixingUpLayout } from "./chapter-three-assets.js";
import { isInsideElement, waitForTaps } from "../../scene-helpers.js";
import { runPlacement } from "../../mechanics/item-placement.js";
import { fixingUpScript } from "./chapter-three-script.js";
import { hintElement } from "../../ui/hint-system.js";
import { playSfx } from "../../audio-manager.js";
const collectTime = 500;
const layout = fixingUpLayout;
const shopItems = [
    { itemID: "supply-shelf", label: "Wall Shelf", image: itemImages.supplyShelf, staging: layout.shelfStaging, dropZone: layout.shelfZone, placed: layout.shelfPlaced },
    { itemID: "dirty-bin", label: "Dirty Phones", image: itemImages.dirtyBin, staging: layout.dirtyStaging, dropZone: layout.dirtyZone, placed: layout.dirtyPlaced },
    { itemID: "clean-bin", label: "Clean & Ready", image: itemImages.cleanBin, staging: layout.cleanStaging, dropZone: layout.cleanZone, placed: layout.cleanPlaced },
    { itemID: "services-board", label: "Right Wall", image: itemImages.servicesBoard, staging: layout.boardStaging, dropZone: layout.boardZone, placed: layout.boardPlaced }
];
const signItem = { itemID: "shop-sign", label: "Back Wall", image: itemImages.shopSign, staging: layout.signStaging, dropZone: layout.signZone, placed: layout.signPlaced };
async function sweepDust(context) {
    const piles = layout.dust.map((position, index) => context.addItem(`dust-${index}`, itemImages.dustPile, position));
    const swept = new Set();
    context.setHint(() => {
        const pile = piles.find((_pile, index) => !swept.has(index));
        if (pile)
            hintElement(pile);
    });
    await waitForTaps(context.sceneLayer, context.signal, (point) => {
        const index = piles.findIndex((pile, pileIndex) => !swept.has(pileIndex) && isInsideElement(point, pile));
        const pile = piles[index];
        if (!pile)
            return false;
        swept.add(index);
        pile.classList.add("is-collected");
        window.setTimeout(() => pile.remove(), collectTime);
        playSfx("broom-sweep");
        context.updateObjective("sweep", swept.size);
        return swept.size === piles.length;
    });
    context.setHint(null);
}
;
async function runFixingUp(context) {
    let placed = 0;
    let binsPlaced = 0;
    context.setObjectives([
        { objectiveID: "sweep", text: "Sweep up the dust", total: layout.dust.length },
        { objectiveID: "place-items", text: "Set up the shop", total: shopItems.length },
        { objectiveID: "hang-sign", text: "Hang the sign", total: null }
    ]);
    await context.playDialogue(fixingUpScript.intro);
    await sweepDust(context);
    await context.playDialogue(fixingUpScript.swept);
    await runPlacement(context, shopItems, async (itemID) => {
        placed++;
        context.updateObjective("place-items", placed);
        if (itemID === "supply-shelf")
            await context.playDialogue(fixingUpScript.shelf);
        if (itemID === "services-board")
            await context.playDialogue(fixingUpScript.board);
        if (itemID === "dirty-bin" || itemID === "clean-bin")
            binsPlaced++;
        if (binsPlaced === 2 && (itemID === "dirty-bin" || itemID === "clean-bin"))
            await context.playDialogue(fixingUpScript.bins);
    });
    await context.playDialogue(fixingUpScript.signIntro);
    await runPlacement(context, [signItem], async () => {
        context.completeObjective("hang-sign");
        await context.playDialogue(fixingUpScript.sign);
    });
    playSfx("shop-bell");
    const loretta = context.addCharacter("loretta", "happy", layout.lorettaX);
    loretta.style.pointerEvents = "none";
    await context.playDialogue(fixingUpScript.loretta);
    await context.wait(800);
}
;
export const sceneFixingUp = {
    sceneID: "fixing-up",
    title: "Fixing It Up",
    background: backgrounds.shopEmpty,
    run: runFixingUp
};
//# sourceMappingURL=scene-fixing-up.js.map