/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { getElement, isAnyOverlayOpen } from "../screen-manager.js";
import { createHud } from "../scene-helpers.js";
import type { SceneContext } from "../types/scene-types.js";

export interface PatienceOptions{
    name:     string;
    portrait: string;
    duration: number;
}
export interface PatienceMeter{
    start:        ()=>void;
    stop:         ()=>number;
    penalize:     (fraction:number)=>void;
    getRemaining: ()=>number;
    destroy:      ()=>void;
}

const tickTime     = 100;
const lowThreshold = 0.35;

/*--Rendering---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createNode<K extends keyof HTMLElementTagNameMap>(tag:K, className:string, text:string | null = null):HTMLElementTagNameMap[K]{
    const node     = document.createElement(tag);
    node.className = className;
    if(text !== null) node.textContent = text;
    return node;
};
function isPaused():boolean{
    return isAnyOverlayOpen() || !getElement("dialogue-bubble").hidden;
};

/*--Meter-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function createPatienceMeter(context:SceneContext, options:PatienceOptions):PatienceMeter{
    const hud      = createHud(context);
    const meter    = createNode("div", "patience-meter");
    const portrait = createNode("img", "patience-portrait");
    const body     = createNode("div", "patience-body");
    const bar      = createNode("div", "patience-bar");
    const fill     = createNode("div", "patience-fill");

    portrait.src = options.portrait;
    portrait.alt = "";
    bar.appendChild(fill);
    body.append(createNode("span", "patience-label", `${options.name}'s patience`), bar);
    meter.append(portrait, body);
    hud.appendChild(meter);

    let remaining = 1;
    let timer     = 0;

    const render = ():void=>{
        fill.style.width = `${Math.round(remaining * 100)}%`;
        meter.classList.toggle("is-low", remaining > 0 && remaining <= lowThreshold);
        meter.classList.toggle("is-empty", remaining <= 0);
    };
    const tick = ():void=>{
        if(isPaused()) return;
        remaining = Math.max(0, remaining - tickTime / options.duration);
        render();
    };
    const start = ():void=>{
        window.clearInterval(timer);
        timer = window.setInterval(tick, tickTime);
    };
    const stop = ():number=>{
        window.clearInterval(timer);
        return remaining;
    };
    const penalize = (fraction:number):void=>{
        remaining = Math.max(0, remaining - fraction);
        render();
    };
    const destroy = ():void=>{
        window.clearInterval(timer);
        hud.remove();
    };

    context.signal.addEventListener("abort", destroy, {once:true});
    render();
    return {
        start:        start,
        stop:         stop,
        penalize:     penalize,
        getRemaining: ()=>remaining,
        destroy:      destroy
    };
};