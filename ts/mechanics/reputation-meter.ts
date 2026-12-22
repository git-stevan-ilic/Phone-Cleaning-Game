/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { createHud } from "../scene-helpers.js";
import type { SceneContext } from "../types/scene-types.js";

export interface ReputationMeter{
    add:     (points:number)=>void;
    destroy: ()=>void;
}

const storageKey = "phone-cleaning-game-reputation";
const maxPoints  = 100;
const pulseTime  = 900;
const gainTime   = 1200;

/*--Storage-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function getReputation():number{
    try{
        const value = Number(localStorage.getItem(storageKey) ?? 0);
        if(!Number.isFinite(value)) return 0;
        return Math.min(maxPoints, Math.max(0, value));
    }catch{
        return 0;
    }
};
function saveReputation(points:number):void{
    try{
        localStorage.setItem(storageKey, String(points));
    }catch{
        console.warn(`Reputation save failed`);
    }
};
export function resetReputation():void{
    saveReputation(0);
};

/*--Rendering---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createNode<K extends keyof HTMLElementTagNameMap>(tag:K, className:string, text:string | null = null):HTMLElementTagNameMap[K]{
    const node     = document.createElement(tag);
    node.className = className;
    if(text !== null) node.textContent = text;
    return node;
};

/*--Meter-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function showReputationMeter(context:SceneContext):ReputationMeter{
    const hud   = createHud(context);
    const meter = createNode("div", "reputation-meter");
    const body  = createNode("div", "reputation-body");
    const bar   = createNode("div", "reputation-bar");
    const fill  = createNode("div", "reputation-fill");
    const value = createNode("span", "reputation-value");

    bar.appendChild(fill);
    body.append(createNode("span", "reputation-label", "Reputation"), bar);
    meter.append(body, value);
    hud.appendChild(meter);

    const render = ():void=>{
        const points      = getReputation();
        fill.style.width  = `${points}%`;
        value.textContent = `${points}%`;
    };
    const showGain = (points:number):void=>{
        const gain = createNode("span", "reputation-gain", `+${points}`);
        meter.appendChild(gain);
        meter.classList.remove("is-pulse");
        void meter.offsetWidth;
        meter.classList.add("is-pulse");
        window.setTimeout(()=>meter.classList.remove("is-pulse"), pulseTime);
        window.setTimeout(()=>gain.remove(), gainTime);
    };
    const add = (points:number):void=>{
        const gained = Math.round(Math.max(0, points));
        saveReputation(Math.min(maxPoints, getReputation() + gained));
        render();
        if(gained > 0) showGain(gained);
    };
    const destroy = ():void=>{
        hud.remove();
    };

    render();
    return {
        add:     add,
        destroy: destroy
    };
};