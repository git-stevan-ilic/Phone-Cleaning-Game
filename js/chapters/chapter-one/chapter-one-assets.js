const backgroundPath = "assets/images/backgrounds";
const phonePath = "assets/images/phone";
const itemPath = "assets/images/items";
const portraitPath = "assets/images/portraits";
export const backgrounds = {
    kitchenMorning: `${backgroundPath}/john-kitchen-morning.webp`,
    bathroom: `${backgroundPath}/john-bathroom.webp`,
    mainStreet: `${backgroundPath}/main-street-greer.webp`,
    hardwareStore: `${backgroundPath}/ray-hardware-store.webp`,
    storeShelf: `${backgroundPath}/store-shelf-closeup.webp`,
    workbench: `${backgroundPath}/workbench-top-down.webp`,
    lorettaPorch: `${backgroundPath}/loretta-front-porch.webp`,
    kitchenEvening: `${backgroundPath}/john-kitchen-evening.webp`
};
export const phoneImages = {
    front: `${phonePath}/phone-front-clean.webp`,
    back: `${phonePath}/phone-back-clean.webp`,
    case: `${phonePath}/phone-case-clean.webp`,
    port: `${phonePath}/charging-port-closeup.webp`,
    speaker: `${phonePath}/speaker-grille-closeup.webp`,
    camera: `${phonePath}/camera-lens-closeup.webp`
};
export const itemImages = {
    gloves: `${itemPath}/nitrile-gloves.webp`,
    cloth: `${itemPath}/microfiber-cloth.webp`,
    brush: `${itemPath}/soft-brush.webp`,
    swabs: `${itemPath}/cotton-swabs.webp`,
    toothpicks: `${itemPath}/wooden-toothpicks.webp`,
    ipa: `${itemPath}/ipa-bottle.webp`,
    towel: `${itemPath}/work-towel.webp`,
    soapyWater: `${itemPath}/soapy-water-bowl.webp`,
    windowCleaner: `${itemPath}/window-cleaner.webp`,
    bleach: `${itemPath}/bleach-bottle.webp`
};
const portraits = [
    "john-neutral", "john-happy", "john-thinking", "john-surprised",
    "loretta-worried", "loretta-neutral", "loretta-happy", "loretta-laughing",
    "ray-neutral", "ray-happy"
].map((name) => `${portraitPath}/${name}.webp`);
export const trayItems = {
    gloves: { itemID: "gloves", label: "Gloves", image: itemImages.gloves },
    cloth: { itemID: "cloth", label: "Microfiber Cloth", image: itemImages.cloth },
    brush: { itemID: "brush", label: "Soft Brush", image: itemImages.brush },
    swabs: { itemID: "swabs", label: "Cotton Swabs", image: itemImages.swabs },
    ipa: { itemID: "ipa", label: "99% Isopropyl", image: itemImages.ipa },
    toothpicks: { itemID: "toothpicks", label: "Wooden Toothpick", image: itemImages.toothpicks },
    soapyWater: { itemID: "soapyWater", label: "Soapy Water", image: itemImages.soapyWater }
};
export const supplyTray = [trayItems.gloves, trayItems.cloth, trayItems.brush, trayItems.swabs, trayItems.ipa, trayItems.toothpicks];
export const cleaningTray = [trayItems.cloth, trayItems.ipa, trayItems.toothpicks, trayItems.brush, trayItems.swabs, trayItems.soapyWater];
export const knockDoorLayout = {
    door: { x: 5, y: 11, width: 19, height: 83 },
    lorettaX: 56,
    phoneMargin: { top: 0.1, right: 0.42, bottom: 0.26, left: 0.28 },
    caseItem: { x: 58, y: 26, width: 12, height: 0 },
    zones: {
        screen: { x: 0.08, y: 0.08, width: 0.84, height: 0.78 },
        port: { x: 0.38, y: 0.9, width: 0.24, height: 0.1 },
        speaker: { x: 0.64, y: 0.9, width: 0.26, height: 0.1 }
    }
};
export const findSuppliesLayout = {
    sinkCabinet: { x: 35, y: 59, width: 18, height: 12 },
    clothDrawer: { x: 66, y: 56, width: 11, height: 6 },
    bathroomDoor: { x: 90, y: 20, width: 9, height: 60 },
    brushCup: { x: 34, y: 54, width: 6, height: 14 },
    swabDrawer: { x: 40, y: 77, width: 19, height: 9 },
    medicineCab: { x: 40, y: 3, width: 20, height: 44 }
};
export const hardwareStoreLayout = {
    storeDoor: { x: 51, y: 33, width: 32, height: 44 },
    rayX: 52,
    ipa: { x: 23, y: 57, width: 8, height: 0 },
    toothpicks: { x: 44, y: 62, width: 8, height: 0 },
    windowCleaner: { x: 60, y: 57, width: 8, height: 0 },
    bleach: { x: 76, y: 57, width: 8, height: 0 },
    counter: { x: 16, y: 50, width: 44, height: 46 }
};
export const workbenchSetupLayout = {
    towel: { x: 30, y: 14, width: 40, height: 0 },
    phone: { x: 43, y: 24, width: 14, height: 0 },
    powerButton: { x: 55, y: 32, width: 4, height: 10 },
    caseAside: { x: 70, y: 26, width: 14, height: 0 }
};
export const deepCleanLayout = {
    margin: { top: 0.12, right: 0.26, bottom: 0.24, left: 0.16 },
    edgeAreas: [
        { x: 0, y: 0, width: 1, height: 0.06 },
        { x: 0, y: 0.94, width: 1, height: 0.06 },
        { x: 0, y: 0, width: 0.07, height: 1 },
        { x: 0.93, y: 0, width: 0.07, height: 1 }
    ]
};
export const qualityCheckLayout = {
    margin: { top: 0.1, right: 0.3, bottom: 0.22, left: 0.3 },
    spots: [
        { x: 0.22, y: 0.16 },
        { x: 0.74, y: 0.3 },
        { x: 0.48, y: 0.55 },
        { x: 0.3, y: 0.78 },
        { x: 0.8, y: 0.86 }
    ],
    tidyItems: [
        { x: 8, y: 40, width: 10, height: 0 },
        { x: 22, y: 68, width: 8, height: 0 },
        { x: 70, y: 60, width: 8, height: 0 },
        { x: 80, y: 38, width: 8, height: 0 },
        { x: 20, y: 18, width: 8, height: 0 }
    ],
    phone: { x: 43, y: 24, width: 14, height: 0 },
    caseItem: { x: 70, y: 26, width: 14, height: 0 },
    powerButton: { x: 55, y: 32, width: 4, height: 10 },
    charger: { x: 44, y: 76, width: 12, height: 12 }
};
export const returnPhoneLayout = {
    door: { x: 39, y: 22, width: 15, height: 62 },
    lorettaX: 47,
    payment: { x: 60, y: 58, width: 16, height: 16 }
};
export const businessIdeaLayout = {
    fridge: { x: 79, y: 27, width: 20, height: 62 }
};
export const chapterOneAssets = [
    ...Object.values(backgrounds),
    ...Object.values(phoneImages),
    ...Object.values(itemImages),
    ...portraits
];
//# sourceMappingURL=chapter-one-assets.js.map