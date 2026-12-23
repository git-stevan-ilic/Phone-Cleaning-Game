/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { backgrounds as chapterOneBackgrounds, phoneImages, itemImages as chapterOneItems, cleaningTray, deepCleanLayout, hardwareStoreLayout } from "../chapter-one/chapter-one-assets.js";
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
    storefront:    `${backgroundPath}/poinsett-storefront.webp`,
    shopEmpty:     `${backgroundPath}/shop-interior-empty.webp`,
    shopFinished:  `${backgroundPath}/shop-interior-finished.webp`,
    hardwareStore: chapterOneBackgrounds.hardwareStore,
    storeShelf:    chapterOneBackgrounds.storeShelf
};
export const deviceImages = {
    phoneFront: phoneImages.front,
    phonePort:  phoneImages.port,
    speaker:    phoneImages.speaker,
    mikeBack:   `${phonePath}/mike-phone-back.webp`,
    marcusBack: chapterTwoDevices.marcusBack,
    earlCase:   chapterTwoDevices.earlCase,
    tabletPort: chapterTwoDevices.tabletPort
};
export const itemImages = {
    cloth:         chapterOneItems.cloth,
    toothpicks:    chapterOneItems.toothpicks,
    brush:         chapterOneItems.brush,
    swabs:         chapterOneItems.swabs,
    soapyWater:    chapterOneItems.soapyWater,
    dirtyBin:      chapterTwoItems.dirtyBin,
    cleanBin:      chapterTwoItems.cleanBin,
    cash:          chapterTwoItems.cash,
    dustPile:      `${itemPath}/dust-pile.webp`,
    supplyShelf:   `${itemPath}/supply-shelf.webp`,
    servicesBoard: `${itemPath}/services-board.webp`,
    shopSign:      `${itemPath}/shop-sign.webp`,
    magnifierLamp: `${itemPath}/magnifier-lamp.webp`,
    workMat:       `${itemPath}/silicone-work-mat.webp`,
    brushKit:      `${itemPath}/precision-brush-kit.webp`,
    uvBox:         `${itemPath}/uv-sanitizer-box.webp`,
    airCompressor: `${itemPath}/air-compressor.webp`,
    heatGun:       `${itemPath}/heat-gun.webp`
};
export function portrait(name:string):string{
    return `${portraitPath}/${name}.webp`;
};
const portraits = [
    "john-neutral", "john-happy", "john-thinking", "john-surprised",
    "loretta-happy", "loretta-laughing", "ray-neutral", "ray-happy",
    "denise-happy", "tasha-neutral", "tasha-happy", "marcus-happy",
    "earl-neutral", "earl-happy", "earl-laughing",
    "walter-neutral", "walter-happy", "kyle-neutral", "kyle-happy",
    "andre-neutral", "andre-happy", "andre-surprised",
    "mike-neutral", "mike-worried", "mike-happy"
].map((name)=>portrait(name));

/*--Cleaning----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const stationTray:TrayItem[]     = cleaningTray;
export const stationMargin:LayoutMargin = deepCleanLayout.margin;
export const edgeAreas:NormalizedRect[] = deepCleanLayout.edgeAreas;

/*--Layout · Scene 1--------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const storefrontLayout = {
    entrance:      {x:44, y:48, width:12, height:32} as ScenePosition,
    walterOutX:    49,
    walterInX:     55,
    counter:       {x:26, y:55, width:39, height:19} as ScenePosition,
    light:         {x:46, y:14, width:7,  height:14} as ScenePosition,
    shelves:       {x:2,  y:29, width:31, height:19} as ScenePosition
};

/*--Layout · Scene 2--------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const fixingUpLayout = {
    dust: [
        {x:27, y:73, width:6, height:0},
        {x:44, y:80, width:6, height:0},
        {x:62, y:74, width:6, height:0},
        {x:78, y:84, width:6, height:0}
    ] as ScenePosition[],
    shelfStaging:  {x:6,  y:74, width:10, height:0}  as ScenePosition,
    shelfZone:     {x:2,  y:22, width:30, height:26} as ScenePosition,
    shelfPlaced:   {x:9,  y:18, width:16, height:0}  as ScenePosition,
    dirtyStaging:  {x:20, y:78, width:7,  height:0}  as ScenePosition,
    dirtyZone:     {x:64, y:56, width:7,  height:14} as ScenePosition,
    dirtyPlaced:   {x:64, y:63, width:6,  height:0}  as ScenePosition,
    cleanStaging:  {x:30, y:78, width:7,  height:0}  as ScenePosition,
    cleanZone:     {x:71, y:56, width:7,  height:14} as ScenePosition,
    cleanPlaced:   {x:70, y:63, width:6,  height:0}  as ScenePosition,
    boardStaging:  {x:40, y:74, width:10, height:0}  as ScenePosition,
    boardZone:     {x:74, y:56, width:19, height:40} as ScenePosition,
    boardPlaced:   {x:73, y:56, width:20, height:0}  as ScenePosition,
    signStaging:   {x:52, y:74, width:12, height:0}  as ScenePosition,
    signZone:      {x:43, y:27, width:16, height:12} as ScenePosition,
    signPlaced:    {x:43, y:22, width:16, height:0}  as ScenePosition,
    lorettaX:      55
};

/*--Layout · Scene 3--------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const bigOrderLayout = {
    rayX:          hardwareStoreLayout.rayX,
    counter:       hardwareStoreLayout.counter,
    budget:        300,
    magnifierLamp: {x:10, y:52, width:10, height:0}  as ScenePosition,
    workMat:       {x:24, y:58, width:9,  height:0}  as ScenePosition,
    airCompressor: {x:37, y:53, width:10, height:0}  as ScenePosition,
    brushKit:      {x:51, y:58, width:9,  height:0}  as ScenePosition,
    heatGun:       {x:64, y:58, width:9,  height:0}  as ScenePosition,
    uvBox:         {x:77, y:56, width:9,  height:0}  as ScenePosition
};
export const toolPrices = {
    magnifierLamp: 80,
    workMat:       40,
    brushKit:      50,
    uvBox:         130,
    airCompressor: 150,
    heatGun:       70
};

/*--Layout · Shop (Scenes 4–8)----------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const shopLayout = {
    andreX:        2,
    customerX:     52,
    counter:       {x:26, y:55, width:39, height:19} as ScenePosition,
    dirtyBin:      {x:65, y:61, width:5,  height:10} as ScenePosition,
    cleanBin:      {x:70, y:61, width:6,  height:11} as ScenePosition,
    phoneOnCounter:{x:44, y:49, width:4,  height:0}  as ScenePosition,
    cash:          {x:36, y:50, width:6,  height:0}  as ScenePosition,
    jobSlots: [
        {slotID:"john",  time:"John"},
        {slotID:"andre", time:"Andre"}
    ] as ScheduleSlot[]
};

/*--Asset List--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const chapterThreeAssets:string[] = [
    ...Object.values(backgrounds),
    ...Object.values(deviceImages),
    ...Object.values(itemImages),
    ...portraits,
    "assets/audio/sfx/shop-bell.mp3",
    "assets/audio/sfx/broom-sweep.mp3"
];