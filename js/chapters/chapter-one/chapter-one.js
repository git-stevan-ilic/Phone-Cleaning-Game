import { sceneWorkbenchSetup } from "./scene-workbench-setup.js";
import { sceneHardwareStore } from "./scene-hardware-store.js";
import { sceneQualityCheck } from "./scene-quality-check.js";
import { sceneBusinessIdea } from "./scene-business-idea.js";
import { sceneFindSupplies } from "./scene-find-supplies.js";
import { sceneReturnPhone } from "./scene-return-phone.js";
import { chapterOneAssets } from "./chapter-one-assets.js";
import { sceneKnockDoor } from "./scene-knock-door.js";
import { sceneDeepClean } from "./scene-deep-clean.js";
export const chapterOne = {
    chapterID: 1,
    scenes: [
        sceneKnockDoor,
        sceneFindSupplies,
        sceneHardwareStore,
        sceneWorkbenchSetup,
        sceneDeepClean,
        sceneQualityCheck,
        sceneReturnPhone,
        sceneBusinessIdea
    ],
    assets: chapterOneAssets,
    hintDelay: 10,
    voiceScenes: [15, 24, 39, 45, 60, 66, 79, 88]
};
//# sourceMappingURL=chapter-one.js.map