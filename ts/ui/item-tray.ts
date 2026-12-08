/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import type { TrayItem } from "../types/scene-types.js";
import { getElement } from "../screen-manager.js";
import { playSfx } from "../audio-manager.js";

export type TraySelectHandler = (itemID:string)=>void;

const slots        = new Map<string, HTMLButtonElement>();
const collectedIDs = new Set<string>();
const handlers     = new Set<TraySelectHandler>();

/*--Rendering---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createSlot(item:TrayItem, isCollected:boolean):HTMLButtonElement{
    const slot  = document.createElement("button");
    const image = document.createElement("img");

    slot.type           = "button";
    slot.className      = isCollected ? "tray-slot" : "tray-slot is-empty";
    slot.dataset.itemId = item.itemID;
    slot.title          = item.label;
    slot.setAttribute("aria-label", item.label);
    image.src           = item.image;
    image.alt           = "";
    slot.appendChild(image);
    slot.addEventListener("click", ()=>{
        if(!collectedIDs.has(item.itemID)) return;
        handlers.forEach((handler)=>handler(item.itemID));
    });
    return slot;
};

/*--Tray--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function showTray(items:TrayItem[], collected:string[]):void{
    const tray = getElement("item-tray");
    tray.replaceChildren();
    slots.clear();
    collectedIDs.clear();
    handlers.clear();
    collected.forEach((itemID)=>collectedIDs.add(itemID));
    items.forEach((item)=>{
        const slot = createSlot(item, collectedIDs.has(item.itemID));
        slots.set(item.itemID, slot);
        tray.appendChild(slot);
    });
    tray.hidden = false;
};
export function hideTray():void{
    const tray  = getElement("item-tray");
    tray.hidden = true;
    tray.replaceChildren();
    slots.clear();
    collectedIDs.clear();
    handlers.clear();
};
export function collectTrayItem(itemID:string):void{
    const slot = slots.get(itemID);
    if(!slot || collectedIDs.has(itemID)) return;
    collectedIDs.add(itemID);
    slot.classList.remove("is-empty");
    slot.classList.add("is-new");
    slot.addEventListener("animationend", ()=>slot.classList.remove("is-new"), {once:true});
    playSfx("item-pickup");
};
export function selectTrayItem(itemID:string | null):void{
    slots.forEach((slot, slotID)=>slot.classList.toggle("is-selected", slotID === itemID));
};
export function onTraySelect(handler:TraySelectHandler):void{
    handlers.add(handler);
};
export function isTrayItemCollected(itemID:string):boolean{
    return collectedIDs.has(itemID);
};