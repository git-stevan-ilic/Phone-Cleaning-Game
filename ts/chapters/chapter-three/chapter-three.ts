/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { sceneToughestPhone } from "./scene-toughest-phone.js";
import { sceneBehindCounter } from "./scene-behind-counter.js";
import { chapterThreeAssets } from "./chapter-three-assets.js";
import { sceneGrandOpening } from "./scene-grand-opening.js";
import { sceneClosingTime } from "./scene-closing-time.js";
import { sceneStorefront } from "./scene-storefront.js";
import { sceneFixingUp } from "./scene-fixing-up.js";
import { sceneBigOrder } from "./scene-big-order.js";
import { sceneHiring } from "./scene-hiring.js";
import type { ChapterDefinition } from "../../types/scene-types.js";

/*--Chapter-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const chapterThree:ChapterDefinition = {
    chapterID: 3,
    scenes:    [
        sceneStorefront,
        sceneFixingUp,
        sceneBigOrder,
        sceneHiring,
        sceneGrandOpening,
        sceneBehindCounter,
        sceneToughestPhone,
        sceneClosingTime
    ],
    assets:    chapterThreeAssets,
    hintDelay: 15,
        voiceScenes: [16, 26, 37, 51, 62, 69, 80, 92]
};