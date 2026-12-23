/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { phoneImages, itemImages as chapterOneItems, cleaningTray, deepCleanLayout } from "../chapter-one/chapter-one-assets.js";
import { backgrounds as chapterThreeBackgrounds, deviceImages as chapterThreeDevices, shopLayout } from "../chapter-three/chapter-three-assets.js";
import { itemImages as chapterTwoItems, deviceImages as chapterTwoDevices } from "../chapter-two/chapter-two-assets.js";
import type { NormalizedRect, LayoutMargin } from "../../cleaning/dirt-layer.js";
import type { ScheduleSlot } from "../../mechanics/schedule-board.js";
import type { ScenePosition, TrayItem } from "../../types/scene-types.js";

const backgroundPath = "assets/images/backgrounds";
const phonePath      = "assets/images/phone";
const itemPath       = "assets/images/items";
const portraitPath   = "assets/images/portraits";

/*--Images------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const backgrounds = {
    shop:          chapterThreeBackgrounds.shopFinished,
    festivalBooth: `${backgroundPath}/festival-booth.webp`,
    festivalStage: `${backgroundPath}/festival-stage-evening.webp`
};
export const deviceImages = {
    phoneFront:  phoneImages.front,
    phonePort:   phoneImages.port,
    speaker:     phoneImages.speaker,
    camera:      phoneImages.camera,
    marcusBack:  chapterTwoDevices.marcusBack,
    deniseBack:  chapterTwoDevices.deniseBack,
    deniseCase:  chapterTwoDevices.deniseCase,
    earlCase:    chapterTwoDevices.earlCase,
    tabletFront: chapterTwoDevices.tabletFront,
    mikeBack:    chapterThreeDevices.mikeBack,
    reneeCase:   `${phonePath}/renee-phone-case.webp`,
    graceBack:   `${phonePath}/grace-phone-back.webp`
};
export const itemImages = {
    cloth:      chapterOneItems.cloth,
    toothpicks: chapterOneItems.toothpicks,
    brush:      chapterOneItems.brush,
    swabs:      chapterOneItems.swabs,
    soapyWater: chapterOneItems.soapyWater,
    dirtyBin:   chapterTwoItems.dirtyBin,
    cleanBin:   chapterTwoItems.cleanBin,
    phoneBox:   `${itemPath}/phone-box.webp`,
    newspaper:  `${itemPath}/newspaper-front-page.webp`,
    crown:      `${itemPath}/paper-crown.webp`
};
export function portrait(name:string):string{
    return `${portraitPath}/${name}.webp`;
};
const portraits = [
    "john-neutral", "john-happy", "john-thinking", "john-surprised",
    "andre-neutral", "andre-happy", "andre-surprised",
    "marcus-worried", "marcus-happy", "tasha-neutral", "tasha-happy",
    "earl-happy", "earl-laughing", "mike-neutral", "mike-happy",
    "denise-worried", "denise-happy", "loretta-happy", "loretta-laughing",
    "ray-happy", "walter-happy",
    "renee-neutral", "renee-worried", "renee-happy",
    "grace-neutral", "grace-happy", "grace-surprised"
].map((name)=>portrait(name));

/*--Cleaning----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const stationTray:TrayItem[]     = cleaningTray;
export const stationMargin:LayoutMargin = deepCleanLayout.margin;
export const edgeAreas:NormalizedRect[] = deepCleanLayout.edgeAreas;
export const sandPressure               = 0.4;

/*--Layout · Shop-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const shop = {
    andreX:         shopLayout.andreX,
    customerX:      shopLayout.customerX,
    dirtyBin:       shopLayout.dirtyBin,
    cleanBin:       shopLayout.cleanBin,
    phoneOnCounter: shopLayout.phoneOnCounter,
    phoneBox:       {x:40, y:38, width:12, height:0} as ScenePosition,
    prioritySlots: [
        {slotID:"now",       time:"Right Away"},
        {slotID:"morning",   time:"This Morning"},
        {slotID:"afternoon", time:"This Afternoon"}
    ] as ScheduleSlot[]
};

/*--Layout · Festival-------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const booth = {
    andreX:        0,
    customerX:     60
};
export const stage = {
    steps:         {x:3,  y:74, width:20, height:18} as ScenePosition,
    leftX:         2,
    rightX:        52,
    newspaper:     {x:32, y:8,  width:36, height:0}  as ScenePosition,
    crown:         {x:42, y:28, width:16, height:0}  as ScenePosition
};

/*--Asset List--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const chapterFourAssets:string[] = [
    ...Object.values(backgrounds),
    ...Object.values(deviceImages),
    ...Object.values(itemImages),
    ...portraits,
    "assets/audio/sfx/crowd-cheer.mp3",
    "assets/audio/sfx/camera-shutter.mp3"
];