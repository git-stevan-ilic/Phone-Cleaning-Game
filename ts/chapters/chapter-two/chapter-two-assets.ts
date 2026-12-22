/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds as chapterOneBackgrounds, phoneImages, itemImages as chapterOneItems, cleaningTray, deepCleanLayout, knockDoorLayout, hardwareStoreLayout } from "../chapter-one/chapter-one-assets.js";
import type { ScenePosition, TrayItem } from "../../types/scene-types.js";
import type { NormalizedRect, LayoutMargin } from "../../cleaning/dirt-layer.js";
import type { ScheduleSlot } from "../../mechanics/schedule-board.js";

const backgroundPath = "assets/images/backgrounds";
const phonePath      = "assets/images/phone";
const tabletPath     = "assets/images/tablet";
const itemPath       = "assets/images/items";
const portraitPath   = "assets/images/portraits";

/*--Images------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const backgrounds = {
    kitchenMorning: chapterOneBackgrounds.kitchenMorning,
    kitchenEvening: chapterOneBackgrounds.kitchenEvening,
    hardwareStore:  chapterOneBackgrounds.hardwareStore,
    storeShelf:     chapterOneBackgrounds.storeShelf,
    workbench:      chapterOneBackgrounds.workbench,
    mainStreet:     chapterOneBackgrounds.mainStreet,
    barbershop:     `${backgroundPath}/earl-barbershop.webp`,
    farmersMarket:  `${backgroundPath}/greer-farmers-market.webp`
};
export const deviceImages = {
    phoneFront:  phoneImages.front,
    phonePort:   phoneImages.port,
    deniseBack:  `${phonePath}/denise-phone-back.webp`,
    deniseCase:  `${phonePath}/denise-phone-case.webp`,
    marcusBack:  `${phonePath}/marcus-phone-back.webp`,
    marcusCase:  `${phonePath}/marcus-phone-case.webp`,
    earlCase:    `${phonePath}/earl-phone-case.webp`,
    tabletFront: `${tabletPath}/tablet-front-clean.webp`,
    tabletBack:  `${tabletPath}/tablet-back-clean.webp`,
    tabletCase:  `${tabletPath}/tablet-case-clean.webp`,
    tabletPort:  `${tabletPath}/tablet-port-closeup.webp`
};
export const itemImages = {
    cloth:             chapterOneItems.cloth,
    toothpicks:        chapterOneItems.toothpicks,
    swabs:             chapterOneItems.swabs,
    soapyWater:        chapterOneItems.soapyWater,
    glovesBox:         `${itemPath}/nitrile-gloves-box.webp`,
    clothPack:         `${itemPath}/microfiber-cloth-pack.webp`,
    ipaLarge:          `${itemPath}/ipa-bottle-large.webp`,
    swabsBox:          `${itemPath}/cotton-swabs-box.webp`,
    paperTowels:       `${itemPath}/paper-towel-roll.webp`,
    nailPolishRemover: `${itemPath}/nail-polish-remover.webp`,
    steelWool:         `${itemPath}/steel-wool-pad.webp`,
    cash:              `${itemPath}/cash-bills.webp`,
    dirtyBin:          `${itemPath}/dirty-phones-bin.webp`,
    cleanBin:          `${itemPath}/clean-ready-bin.webp`
};
export function portrait(name:string):string{
    return `${portraitPath}/${name}.webp`;
};
const portraits = [
    "john-neutral", "john-happy", "john-thinking", "john-surprised",
    "loretta-happy", "loretta-laughing", "ray-neutral", "ray-happy",
    "denise-neutral", "denise-happy", "denise-worried",
    "tasha-neutral", "tasha-happy", "tasha-surprised",
    "marcus-neutral", "marcus-happy", "marcus-worried",
    "earl-neutral", "earl-happy", "earl-laughing"
].map((name)=>portrait(name));

/*--Cleaning----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const stationTray:TrayItem[]          = cleaningTray;
export const stationMargin:LayoutMargin      = deepCleanLayout.margin;
export const edgeAreas:NormalizedRect[]      = deepCleanLayout.edgeAreas;

/*--Layout · Scene 1--------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const phoneRingsLayout = {
    johnPhone:     {x:34, y:62, width:5,  height:0}  as ScenePosition,
    slots: [
        {slotID:"10", time:"10:00 AM"},
        {slotID:"12", time:"12:00 PM"},
        {slotID:"14", time:"2:00 PM"},
        {slotID:"15", time:"3:00 PM"}
    ] as ScheduleSlot[]
};

/*--Layout · Scene 2--------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const payingRayLayout = {
    rayX:          hardwareStoreLayout.rayX,
    counter:       hardwareStoreLayout.counter,
    cash:          {x:34, y:52, width:7,  height:0}  as ScenePosition,
    glovesBox:     {x:9,  y:56, width:8,  height:0}  as ScenePosition,
    paperTowels:   {x:21, y:55, width:7,  height:0}  as ScenePosition,
    clothPack:     {x:32, y:58, width:8,  height:0}  as ScenePosition,
    nailPolish:    {x:44, y:56, width:7,  height:0}  as ScenePosition,
    ipaLarge:      {x:55, y:54, width:8,  height:0}  as ScenePosition,
    steelWool:     {x:67, y:61, width:8,  height:0}  as ScenePosition,
    swabsBox:      {x:79, y:57, width:8,  height:0}  as ScenePosition
};

/*--Layout · Scene 3--------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const firstCustomerLayout = {
    door:          knockDoorLayout.door,
    deniseX:       56
};

/*--Layout · Scene 6--------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const aroundTownLayout = {
    barbershopWalk: {x:33, y:40, width:13, height:32} as ScenePosition,
    bulletinBoard:  {x:3,  y:8,  width:21, height:47} as ScenePosition,
    earlX:          55
};

/*--Layout · Scene 7--------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const phoneGuyLayout = {
    foodTruck:     {x:14, y:28, width:24, height:30} as ScenePosition,
    produceStall:  {x:42, y:47, width:23, height:22} as ScenePosition,
    flowerStall:   {x:70, y:68, width:8,  height:15} as ScenePosition,
    honeyStall:    {x:86, y:57, width:9,  height:10} as ScenePosition,
    tashaX:        26,
    deniseX:       52
};

/*--Layout · Scene 8--------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const countingDayLayout = {
    door:          knockDoorLayout.door,
    lorettaX:      56,
    cash:          {x:36, y:66, width:7,  height:0}  as ScenePosition,
    dirtyBin:      {x:46, y:64, width:12, height:0}  as ScenePosition,
    cleanBin:      {x:62, y:64, width:12, height:0}  as ScenePosition,
    phones: [
        {x:24, y:62, width:4, height:0},
        {x:30, y:63, width:4, height:0},
        {x:36, y:62, width:4, height:0},
        {x:42, y:63, width:4, height:0}
    ] as ScenePosition[]
};

/*--Asset List--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const chapterTwoAssets:string[] = [
    ...Object.values(backgrounds),
    ...Object.values(deviceImages),
    ...Object.values(itemImages),
    ...portraits,
    "assets/audio/sfx/phone-ringtone.mp3",
    "assets/audio/sfx/doorbell.mp3",
    "assets/audio/sfx/cash-register.mp3"
];