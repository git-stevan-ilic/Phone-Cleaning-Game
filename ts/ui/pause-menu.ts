/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { getElement, getActiveScreen, isOverlayOpen, openOverlay, closeOverlay } from "../screen-manager.js";
import { pauseVoice, resumeVoice, stopVoice } from "../audio-manager.js";

export type ExitHandler = ()=>void;
let exitHandler:ExitHandler | null = null;

/*--Menu--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function openPauseMenu():void{
    if(getActiveScreen() !== "chapter-scene") return;
    if(isOverlayOpen("reward-popup") || isOverlayOpen("pause-menu")) return;
    pauseVoice();
    openOverlay("pause-menu");
};
export function closePauseMenu():void{
    closeOverlay("music-screen");
    closeOverlay("pause-menu");
    resumeVoice();
};
export function setExitHandler(handler:ExitHandler | null):void{
    exitHandler = handler;
};

/*--Setup-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function initPauseMenu():void{
    getElement("pause-button").addEventListener("click", openPauseMenu);
    getElement("pause-resume-button").addEventListener("click", closePauseMenu);
    getElement("pause-music-button").addEventListener("click", ()=>openOverlay("music-screen"));
    getElement("pause-exit-button").addEventListener("click", ()=>{
        stopVoice();
        closePauseMenu();
        if(exitHandler) exitHandler();
    });
    document.addEventListener("visibilitychange", ()=>{
        if(document.hidden) openPauseMenu();
    });
};