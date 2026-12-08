/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export type ProgressHandler = (loaded:number, total:number)=>void;

const imageExtensions = [".webp", ".png", ".jpg", ".jpeg"];
const imageCache      = new Map<string, HTMLImageElement>();

export const coreAssets:string[] = [
    "assets/images/ui/logo-emblem.webp",
    "assets/images/backgrounds/chapter-select-bg.webp",
    "assets/images/chapter-cards/chapter-01-card.webp",
    "assets/images/chapter-cards/chapter-02-card.webp",
    "assets/images/chapter-cards/chapter-03-card.webp",
    "assets/images/chapter-cards/chapter-04-card.webp",
    "assets/images/portraits/john-happy.webp",
    "assets/audio/sfx/button-click.mp3",
    "assets/audio/sfx/item-pickup.mp3",
    "assets/audio/sfx/mission-complete.mp3",
    "assets/audio/sfx/chapter-win.mp3",
    "assets/audio/sfx/cloth-wipe.mp3",
    "assets/audio/sfx/brush-scrub.mp3"
];

/*--Loaders-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function isImage(path:string):boolean{
    return imageExtensions.some((extension)=>path.toLowerCase().endsWith(extension));
};
function loadImage(path:string):Promise<void>{
    if(imageCache.has(path)) return Promise.resolve();
    return new Promise((resolve)=>{
        const image   = new Image();
        image.onload  = ()=>{
            imageCache.set(path, image);
            resolve();
        };
        image.onerror = ()=>{
            console.warn(`Missing image ${path}`);
            resolve();
        };
        image.src     = path;
    });
};
async function loadFile(path:string):Promise<void>{
    try{
        const response = await fetch(path);
        if(!response.ok) console.warn(`Missing file ${path}`);
    }catch{
        console.warn(`Failed to load ${path}`);
    }
};

/*--Preload-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export async function preloadAssets(paths:string[], onProgress:ProgressHandler):Promise<void>{
    const uniquePaths = [...new Set(paths)];
    let loaded        = 0;
    onProgress(loaded, uniquePaths.length);
    await Promise.all(uniquePaths.map(async(path)=>{
        if(isImage(path)) await loadImage(path);
        else await loadFile(path);
        loaded++;
        onProgress(loaded, uniquePaths.length);
    }));
};

/*--Cache-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function getImage(path:string):HTMLImageElement | null{
    const image = imageCache.get(path);
    if(!image) return null;
    return image;
};