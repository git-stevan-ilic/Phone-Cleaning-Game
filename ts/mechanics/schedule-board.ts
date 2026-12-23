/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { createHud, waitForTaps, isInsideElement } from "../scene-helpers.js";
import { hintElement } from "../ui/hint-system.js";
import type { SceneContext } from "../types/scene-types.js";

export interface ScheduleSlot{
    slotID: string;
    time:   string;
}
export interface ScheduleCaller{
    name:     string;
    request:  string;
    portrait: string;
}
export interface ScheduleOptions{
    title:       string;
    idleText:    string;
    allowRepeat: boolean;
}
export interface ScheduleBoard{
    setCaller:      (caller:ScheduleCaller | null)=>void;
    waitForBooking: (slotID:string, customerName:string)=>Promise<number>;
    destroy:        ()=>void;
}

const openLabel = "Open";
const wrongTime = 300;
const defaultOptions:ScheduleOptions = {
    title:       "Today's Schedule",
    idleText:    "Waiting for calls...",
    allowRepeat: false
};

/*--Rendering---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createNode<K extends keyof HTMLElementTagNameMap>(tag:K, className:string, text:string | null = null):HTMLElementTagNameMap[K]{
    const node     = document.createElement(tag);
    node.className = className;
    if(text !== null) node.textContent = text;
    return node;
};
function createCallerCard():HTMLElement{
    const card     = createNode("div", "schedule-caller");
    const portrait = createNode("img", "schedule-caller-portrait");
    const details  = createNode("div", "");

    portrait.alt = "";
    details.append(createNode("span", "schedule-caller-name"), createNode("span", "schedule-caller-request"));
    card.append(portrait, details);
    return card;
};
function createSlotButton(slot:ScheduleSlot):HTMLButtonElement{
    const button        = createNode("button", "schedule-slot");
    button.type         = "button";
    button.dataset.slot = slot.slotID;
    button.append(createNode("span", "schedule-time", slot.time), createNode("span", "schedule-name", openLabel));
    return button;
};

/*--Board-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function createScheduleBoard(context:SceneContext, slots:ScheduleSlot[], options:Partial<ScheduleOptions> = {}):ScheduleBoard{
    const settings = {...defaultOptions, ...options};
    const hud      = createHud(context);
    const board    = createNode("div", "schedule-board");
    const list     = createNode("ul", "schedule-slots");
    const caller   = createCallerCard();
    const buttons  = new Map<string, HTMLButtonElement>();
    const assigned = new Map<string, string[]>();

    slots.forEach((slot)=>{
        const item   = createNode("li", "");
        const button = createSlotButton(slot);
        buttons.set(slot.slotID, button);
        item.appendChild(button);
        list.appendChild(item);
    });
    board.append(createNode("h3", "schedule-title", settings.title), caller, list);
    hud.appendChild(board);

    const setCaller = (next:ScheduleCaller | null):void=>{
        const portrait = caller.querySelector<HTMLImageElement>(".schedule-caller-portrait");
        const name     = caller.querySelector<HTMLElement>(".schedule-caller-name");
        const request  = caller.querySelector<HTMLElement>(".schedule-caller-request");
        caller.classList.toggle("is-active", next !== null);
        if(portrait) portrait.src = next ? next.portrait : "";
        if(name) name.textContent = next ? next.name : settings.idleText;
        if(request) request.textContent = next ? next.request : "";
    };
    const shake = (button:HTMLButtonElement):void=>{
        button.classList.remove("is-wrong");
        void button.offsetWidth;
        button.classList.add("is-wrong");
        window.setTimeout(()=>button.classList.remove("is-wrong"), wrongTime);
    };
    const waitForBooking = async(slotID:string, customerName:string):Promise<number>=>{
        const target = buttons.get(slotID);
        let mistakes = 0;
        if(!target) return mistakes;
        context.setHint(()=>hintElement(target));
        await waitForTaps(board, context.signal, (point)=>{
            const entry = [...buttons.entries()].find(([, button])=>isInsideElement(point, button));
            if(!entry) return false;
            const [entryID, button] = entry;
            if(assigned.has(entryID) && !settings.allowRepeat) return false;
            if(entryID !== slotID){
                mistakes++;
                shake(button);
                return false;
            }
            const names = [...(assigned.get(entryID) ?? []), customerName];
            const name  = button.querySelector<HTMLElement>(".schedule-name");
            assigned.set(entryID, names);
            button.classList.add("is-filled");
            if(name) name.textContent = names.join(", ");
            return true;
        });
        context.setHint(null);
        return mistakes;
    };
    const destroy = ():void=>{
        hud.remove();
    };

    setCaller(null);
    return {
        setCaller:      setCaller,
        waitForBooking: waitForBooking,
        destroy:        destroy
    };
};