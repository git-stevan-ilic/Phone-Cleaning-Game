/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { coreAssets, preloadAssets } from "../asset-loader.js";
import { getElement, showScreen } from "../screen-manager.js";
import { unlockAudio, playSfx } from "../audio-manager.js";
import { lockLandscape } from "./rotate-screen.js";

/*--Loading-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function updateProgress(loaded:number, total:number):void{
    const percent = total === 0 ? 100 : Math.round((loaded / total) * 100);
    getElement("loading-bar-fill").style.width = `${percent}%`;
    getElement("loading-text").textContent     = `Loading ${percent}%`;
};
function finishLoading():void{
    getElement("title-screen").classList.add("is-loaded");
    getElement<HTMLButtonElement>("title-start-button").disabled = false;
};

/*--Start-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function enterFullscreen():Promise<void>{
    const root = document.documentElement;
    if(document.fullscreenElement || !root.requestFullscreen) return;
    try{
        await root.requestFullscreen({navigationUI:"hide"});
        await lockLandscape();
    }catch{
        console.warn(`Fullscreen unavailable`);
    }
};
function handleStart():void{
    unlockAudio();
    playSfx("button-click");
    void enterFullscreen();
    showScreen("chapter-select");
};

/*--Title Screen------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export async function initTitleScreen():Promise<void>{
    getElement("title-start-button").addEventListener("click", handleStart, {once:true});
    await preloadAssets(coreAssets, updateProgress);
    finishLoading();
};