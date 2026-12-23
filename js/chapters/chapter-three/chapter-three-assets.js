import { backgrounds as chapterOneBackgrounds, phoneImages, itemImages as chapterOneItems, cleaningTray, deepCleanLayout, hardwareStoreLayout } from "../chapter-one/chapter-one-assets.js";
import { itemImages as chapterTwoItems, deviceImages as chapterTwoDevices } from "../chapter-two/chapter-two-assets.js";
const backgroundPath = "assets/images/backgrounds";
const phonePath = "assets/images/phone";
const itemPath = "assets/images/items";
const portraitPath = "assets/images/portraits";
export const backgrounds = {
    storefront: `${backgroundPath}/poinsett-storefront.webp`,
    shopEmpty: `${backgroundPath}/shop-interior-empty.webp`,
    shopFinished: `${backgroundPath}/shop-interior-finished.webp`,
    hardwareStore: chapterOneBackgrounds.hardwareStore,
    storeShelf: chapterOneBackgrounds.storeShelf
};
export const deviceImages = {
    phoneFront: phoneImages.front,
    phonePort: phoneImages.port,
    speaker: phoneImages.speaker,
    mikeBack: `${phonePath}/mike-phone-back.webp`,
    marcusBack: chapterTwoDevices.marcusBack,
    earlCase: chapterTwoDevices.earlCase,
    tabletPort: chapterTwoDevices.tabletPort
};
export const itemImages = {
    cloth: chapterOneItems.cloth,
    toothpicks: chapterOneItems.toothpicks,
    brush: chapterOneItems.brush,
    swabs: chapterOneItems.swabs,
    soapyWater: chapterOneItems.soapyWater,
    dirtyBin: chapterTwoItems.dirtyBin,
    cleanBin: chapterTwoItems.cleanBin,
    cash: chapterTwoItems.cash,
    dustPile: `${itemPath}/dust-pile.webp`,
    supplyShelf: `${itemPath}/supply-shelf.webp`,
    servicesBoard: `${itemPath}/services-board.webp`,
    shopSign: `${itemPath}/shop-sign.webp`,
    magnifierLamp: `${itemPath}/magnifier-lamp.webp`,
    workMat: `${itemPath}/silicone-work-mat.webp`,
    brushKit: `${itemPath}/precision-brush-kit.webp`,
    uvBox: `${itemPath}/uv-sanitizer-box.webp`,
    airCompressor: `${itemPath}/air-compressor.webp`,
    heatGun: `${itemPath}/heat-gun.webp`
};
export function portrait(name) {
    return `${portraitPath}/${name}.webp`;
}
;
const portraits = [
    "john-neutral", "john-happy", "john-thinking", "john-surprised",
    "loretta-happy", "loretta-laughing", "ray-neutral", "ray-happy",
    "denise-happy", "tasha-neutral", "tasha-happy", "marcus-happy",
    "earl-neutral", "earl-happy", "earl-laughing",
    "walter-neutral", "walter-happy", "kyle-neutral", "kyle-happy",
    "andre-neutral", "andre-happy", "andre-surprised",
    "mike-neutral", "mike-worried", "mike-happy"
].map((name) => portrait(name));
export const stationTray = cleaningTray;
export const stationMargin = deepCleanLayout.margin;
export const edgeAreas = deepCleanLayout.edgeAreas;
export const storefrontLayout = {
    entrance: { x: 44, y: 48, width: 12, height: 32 },
    walterOutX: 49,
    walterInX: 55,
    counter: { x: 26, y: 55, width: 39, height: 19 },
    light: { x: 46, y: 14, width: 7, height: 14 },
    shelves: { x: 2, y: 29, width: 31, height: 19 }
};
export const fixingUpLayout = {
    dust: [
        { x: 27, y: 73, width: 6, height: 0 },
        { x: 44, y: 80, width: 6, height: 0 },
        { x: 62, y: 74, width: 6, height: 0 },
        { x: 78, y: 84, width: 6, height: 0 }
    ],
    shelfStaging: { x: 6, y: 74, width: 10, height: 0 },
    shelfZone: { x: 2, y: 22, width: 30, height: 26 },
    shelfPlaced: { x: 9, y: 18, width: 16, height: 0 },
    dirtyStaging: { x: 20, y: 78, width: 7, height: 0 },
    dirtyZone: { x: 64, y: 56, width: 7, height: 14 },
    dirtyPlaced: { x: 64, y: 63, width: 6, height: 0 },
    cleanStaging: { x: 30, y: 78, width: 7, height: 0 },
    cleanZone: { x: 71, y: 56, width: 7, height: 14 },
    cleanPlaced: { x: 70, y: 63, width: 6, height: 0 },
    boardStaging: { x: 40, y: 74, width: 10, height: 0 },
    boardZone: { x: 74, y: 56, width: 19, height: 40 },
    boardPlaced: { x: 73, y: 56, width: 20, height: 0 },
    signStaging: { x: 52, y: 74, width: 12, height: 0 },
    signZone: { x: 43, y: 27, width: 16, height: 12 },
    signPlaced: { x: 43, y: 22, width: 16, height: 0 },
    lorettaX: 55
};
export const bigOrderLayout = {
    rayX: hardwareStoreLayout.rayX,
    counter: hardwareStoreLayout.counter,
    budget: 300,
    magnifierLamp: { x: 10, y: 52, width: 10, height: 0 },
    workMat: { x: 24, y: 58, width: 9, height: 0 },
    airCompressor: { x: 37, y: 53, width: 10, height: 0 },
    brushKit: { x: 51, y: 58, width: 9, height: 0 },
    heatGun: { x: 64, y: 58, width: 9, height: 0 },
    uvBox: { x: 77, y: 56, width: 9, height: 0 }
};
export const toolPrices = {
    magnifierLamp: 80,
    workMat: 40,
    brushKit: 50,
    uvBox: 130,
    airCompressor: 150,
    heatGun: 70
};
export const shopLayout = {
    andreX: 2,
    customerX: 52,
    counter: { x: 26, y: 55, width: 39, height: 19 },
    dirtyBin: { x: 65, y: 61, width: 5, height: 10 },
    cleanBin: { x: 70, y: 61, width: 6, height: 11 },
    phoneOnCounter: { x: 44, y: 49, width: 4, height: 0 },
    cash: { x: 36, y: 50, width: 6, height: 0 },
    jobSlots: [
        { slotID: "john", time: "John" },
        { slotID: "andre", time: "Andre" }
    ]
};
export const chapterThreeAssets = [
    ...Object.values(backgrounds),
    ...Object.values(deviceImages),
    ...Object.values(itemImages),
    ...portraits,
    "assets/audio/sfx/shop-bell.mp3",
    "assets/audio/sfx/broom-sweep.mp3"
];
//# sourceMappingURL=chapter-three-assets.js.map