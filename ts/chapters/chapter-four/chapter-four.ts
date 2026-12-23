/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { sceneLineOutDoor } from "./scene-line-out-door.js";
import { sceneTrainingAndre } from "./scene-training-andre.js";
import { sceneNobodyCouldFix } from "./scene-nobody-could-fix.js";
import { sceneBigOrder } from "./scene-big-order.js";
import { sceneBeachPhone } from "./scene-beach-phone.js";
import { sceneFestivalBooth } from "./scene-festival-booth.js";
import { sceneNewspaperVisit } from "./scene-newspaper-visit.js";
import { sceneSparklingKing } from "./scene-sparkling-king.js";
import { chapterFourAssets } from "./chapter-four-assets.js";
import type { ChapterDefinition } from "../../types/scene-types.js";

/*--Chapter-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const chapterFour:ChapterDefinition = {
    chapterID: 4,
    scenes:    [
        sceneLineOutDoor,
        sceneTrainingAndre,
        sceneNobodyCouldFix,
        sceneBigOrder,
        sceneBeachPhone,
        sceneFestivalBooth,
        sceneNewspaperVisit,
        sceneSparklingKing
    ],
    assets:    chapterFourAssets,
    hintDelay: 30000,
    voiceScenes: [10, 23, 34, 42, 51, 59, 70, 86]
};