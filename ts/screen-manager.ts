/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export type ScreenID      = "title-screen" | "chapter-select" | "chapter-scene";
export type OverlayID     = "music-screen" | "pause-menu" | "reward-popup";
export type ScreenHandler = ()=>void;

const enterHandlers = new Map<ScreenID, Set<ScreenHandler>>();
const leaveHandlers = new Map<ScreenID, Set<ScreenHandler>>();
const overlayStack:OverlayID[] = [];

let activeScreen:ScreenID = "title-screen";

/*--Elements----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function getElement<T extends HTMLElement = HTMLElement>(elementID:string):T{
    const element = document.getElementById(elementID);
    if(!element) throw new Error(`Missing element #${elementID}`);
    return element as T;
};

/*--Screens-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function runHandlers(handlers:Map<ScreenID, Set<ScreenHandler>>, screenID:ScreenID):void{
    const set = handlers.get(screenID);
    if(!set) return;
    set.forEach((handler)=>handler());
};
function addHandler(handlers:Map<ScreenID, Set<ScreenHandler>>, screenID:ScreenID, handler:ScreenHandler):()=>void{
    const set = handlers.get(screenID) ?? new Set<ScreenHandler>();
    set.add(handler);
    handlers.set(screenID, set);
    return ()=>set.delete(handler);
};
export function onScreenEnter(screenID:ScreenID, handler:ScreenHandler):()=>void{
    return addHandler(enterHandlers, screenID, handler);
};
export function onScreenLeave(screenID:ScreenID, handler:ScreenHandler):()=>void{
    return addHandler(leaveHandlers, screenID, handler);
};
export function getActiveScreen():ScreenID{
    return activeScreen;
};
export function showScreen(screenID:ScreenID):void{
    if(screenID === activeScreen) return;
    const previous = activeScreen;
    runHandlers(leaveHandlers, previous);
    getElement(previous).classList.remove("is-active");
    getElement(screenID).classList.add("is-active");
    activeScreen = screenID;
    runHandlers(enterHandlers, screenID);
};

/*--Overlays----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function isOverlayOpen(overlayID:OverlayID):boolean{
    return overlayStack.includes(overlayID);
};
export function isAnyOverlayOpen():boolean{
    return overlayStack.length > 0;
};
export function openOverlay(overlayID:OverlayID):void{
    if(isOverlayOpen(overlayID)) return;
    const overlay = getElement(overlayID);
    overlay.parentElement?.appendChild(overlay);
    overlay.hidden = false;
    overlayStack.push(overlayID);
};
export function closeOverlay(overlayID:OverlayID):void{
    const index = overlayStack.indexOf(overlayID);
    if(index === -1) return;
    getElement(overlayID).hidden = true;
    overlayStack.splice(index, 1);
};