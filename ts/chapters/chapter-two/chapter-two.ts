/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { sceneFirstCustomer } from "./scene-first-customer.js";
import { sceneCountingDay } from "./scene-counting-day.js";
import { sceneAroundTown } from "./scene-around-town.js";
import { sceneFirstTablet } from "./scene-first-tablet.js";
import { chapterTwoAssets } from "./chapter-two-assets.js";
import { scenePhoneRings } from "./scene-phone-rings.js";
import { scenePayingRay } from "./scene-paying-ray.js";
import { sceneRushHour } from "./scene-rush-hour.js";
import { scenePhoneGuy } from "./scene-phone-guy.js";
import type { ChapterDefinition } from "../../types/scene-types.js";

/*--Chapter-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const chapterTwo:ChapterDefinition = {
    chapterID: 2,
    scenes:    [
        scenePhoneRings,
        scenePayingRay,
        sceneFirstCustomer,
        sceneFirstTablet,
        sceneRushHour,
        sceneAroundTown,
        scenePhoneGuy,
        sceneCountingDay
    ],
    assets:    chapterTwoAssets,
    hintDelay: 20
};