/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { setObjectiveTitle, setObjectives, updateObjective, completeObjective, clearObjectives } from "./ui/objective-tracker.js";
import { showTray, hideTray, collectTrayItem, selectTrayItem, onTraySelect } from "./ui/item-tray.js";
import { getResumeSceneIndex, setResumeSceneIndex, completeChapter } from "./game-state.js";
import { getElement, showScreen, isAnyOverlayOpen } from "./screen-manager.js";
import { preloadVoices, releaseVoices, stopVoice } from "./audio-manager.js";
import { startHints, stopHints, setHint } from "./ui/hint-system.js";
import { playDialogue } from "./ui/dialogue-bubble.js";
import { setExitHandler } from "./ui/pause-menu.js";
import { showReward } from "./ui/reward-popup.js";
import { preloadAssets } from "./asset-loader.js";
import type { SceneContext, ScenePosition, ChapterDefinition } from "./types/scene-types.js";
import type { SpeakerExpressions, SpeakerID } from "./types/dialogue-types.js";
import type { ChapterInfo } from "./types/chapter-types.js";

const backgroundFadeTime = 600;
const titleCardTime      = 2800;
const toastTime          = 2400;
const waitStep           = 100;

let toastTimer = 0;

/*--Abort-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createAbortError():DOMException{
    return new DOMException("Scene aborted", "AbortError");
};
function isAbortError(error:unknown):boolean{
    return error instanceof DOMException && error.name === "AbortError";
};

/*--Timing------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function wait(ms:number, signal:AbortSignal):Promise<void>{
    return new Promise((resolve, reject)=>{
        if(signal.aborted){
            reject(createAbortError());
            return;
        }
        let elapsed = 0;

        const handleAbort = ():void=>{
            window.clearInterval(timer);
            reject(createAbortError());
        };
        const timer = window.setInterval(()=>{
            if(isAnyOverlayOpen()) return;
            elapsed += waitStep;
            if(elapsed < ms) return;
            window.clearInterval(timer);
            signal.removeEventListener("abort", handleAbort);
            resolve();
        }, waitStep);
        signal.addEventListener("abort", handleAbort, {once:true});
    });
};
function waitForClick(element:HTMLElement, signal:AbortSignal):Promise<void>{
    return new Promise((resolve, reject)=>{
        if(signal.aborted){
            reject(createAbortError());
            return;
        }
        const handleClick = ():void=>{
            signal.removeEventListener("abort", handleAbort);
            resolve();
        };
        const handleAbort = ():void=>{
            element.removeEventListener("click", handleClick);
            reject(createAbortError());
        };
        element.addEventListener("click", handleClick, {once:true});
        signal.addEventListener("abort", handleAbort, {once:true});
    });
};

/*--Scene Elements----------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function applyPosition(element:HTMLElement, position:ScenePosition):void{
    element.style.left   = `${position.x}%`;
    element.style.top    = `${position.y}%`;
    element.style.width  = `${position.width}%`;
    element.style.height = `${position.height}%`;
};
function addHotspot(hotspotID:string, label:string, position:ScenePosition):HTMLButtonElement{
    const hotspot = document.createElement("button");
    const tag     = document.createElement("span");

    hotspot.type              = "button";
    hotspot.className         = "hotspot";
    hotspot.dataset.hotspotId = hotspotID;
    hotspot.setAttribute("aria-label", label);
    tag.className             = "hotspot-label";
    tag.textContent           = label;
    hotspot.appendChild(tag);
    applyPosition(hotspot, position);
    getElement("scene-layer").appendChild(hotspot);
    return hotspot;
};
function addItem(itemID:string, image:string, position:ScenePosition):HTMLImageElement{
    const item          = document.createElement("img");
    item.className      = "scene-item";
    item.dataset.itemId = itemID;
    item.src            = image;
    item.alt            = "";
    item.draggable      = false;
    applyPosition(item, position);
    item.style.height   = "auto";
    getElement("scene-layer").appendChild(item);
    return item;
};
function addCharacter<Speaker extends SpeakerID>(speaker:Speaker, expression:SpeakerExpressions[Speaker], x:number):HTMLImageElement{
    const character      = document.createElement("img");
    character.className  = "scene-character";
    character.src        = `assets/images/portraits/${speaker}-${String(expression)}.webp`;
    character.alt        = "";
    character.draggable  = false;
    character.style.left = `${x}%`;
    getElement("scene-layer").appendChild(character);
    return character;
};

/*--Scene Visuals-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function setBackground(image:string, signal:AbortSignal):Promise<void>{
    const background = getElement("scene-background");
    const value      = `url("${image}")`;
    if(background.style.backgroundImage === value) return;
    if(background.style.backgroundImage){
        background.classList.add("is-fading");
        await wait(backgroundFadeTime, signal);
    }
    background.style.backgroundImage = value;
    background.classList.remove("is-fading");
};
async function showSceneTitle(sceneNumber:number, title:string, signal:AbortSignal):Promise<void>{
    const card = getElement("scene-title-card");
    getElement("scene-title-number").textContent = `Scene ${sceneNumber}`;
    getElement("scene-title-name").textContent   = title;
    card.hidden = false;
    try{
        await wait(titleCardTime, signal);
    }finally{
        card.hidden = true;
    }
};
function showToast(text:string):void{
    const toast       = getElement("scene-toast");
    window.clearTimeout(toastTimer);
    toast.hidden      = true;
    toast.textContent = text;
    void toast.offsetWidth;
    toast.hidden      = false;
    toastTimer        = window.setTimeout(()=>{
        toast.hidden = true;
    }, toastTime);
};
function clearScene():void{
    getElement("scene-layer").replaceChildren();
    getElement("minigame-canvas").hidden = true;
    getElement("chapter-scene").querySelectorAll(".minigame-hud").forEach((hud)=>hud.remove());
    getElement("scene-toast").hidden     = true;
    window.clearTimeout(toastTimer);
    hideTray();
    clearObjectives();
    setHint(null);
};

/*--Voices------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function getSceneVoiceIDs(definition:ChapterDefinition, sceneIndex:number):string[]{
    const last = definition.voiceScenes[sceneIndex];
    if(last === undefined) return [];
    const first = sceneIndex === 0 ? 1 : (definition.voiceScenes[sceneIndex - 1] ?? 0) + 1;
    const lineIDs:string[] = [];
    for(let number = first; number <= last; number++) lineIDs.push(`ch${definition.chapterID}-${String(number).padStart(3, "0")}`);
    return lineIDs;
};
function loadSceneVoices(definition:ChapterDefinition, sceneIndex:number):void{
    const lineIDs = [...getSceneVoiceIDs(definition, sceneIndex), ...getSceneVoiceIDs(definition, sceneIndex + 1)];
    releaseVoices(lineIDs);
    preloadVoices(lineIDs);
};

/*--Context-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createContext(signal:AbortSignal):SceneContext{
    return {
        signal:            signal,
        sceneRoot:         getElement("chapter-scene"),
        sceneLayer:        getElement("scene-layer"),
        canvas:            getElement<HTMLCanvasElement>("minigame-canvas"),
        setBackground:     (image:string)=>setBackground(image, signal),
        playDialogue:      (sequence)=>playDialogue(sequence, signal),
        setObjectives:     setObjectives,
        updateObjective:   updateObjective,
        completeObjective: completeObjective,
        setHint:           setHint,
        addHotspot:        addHotspot,
        addItem:           addItem,
        addCharacter:      addCharacter,
        waitForClick:      (element:HTMLElement)=>waitForClick(element, signal),
        showTray:          showTray,
        collectTrayItem:   collectTrayItem,
        selectTrayItem:    selectTrayItem,
        onTraySelect:      onTraySelect,
        hideTray:          hideTray,
        showToast:         showToast,
        wait:              (ms:number)=>wait(ms, signal)
    };
};

/*--Chapter Runner----------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export async function runChapter(definition:ChapterDefinition, chapter:ChapterInfo):Promise<void>{
    const controller = new AbortController();
    const context    = createContext(controller.signal);
    const startIndex = getResumeSceneIndex(chapter.chapterID) ?? 0;

    setExitHandler(()=>controller.abort());
    clearScene();
    showScreen("chapter-scene");
    try{
        await preloadAssets(definition.assets, ()=>undefined);
        startHints(definition.hintDelay);
        for(let index = startIndex; index < definition.scenes.length; index++){
            const scene = definition.scenes[index];
            if(!scene) break;
            setResumeSceneIndex(chapter.chapterID, index);
            loadSceneVoices(definition, index);
            clearScene();
            await setBackground(scene.background, controller.signal);
            await showSceneTitle(index + 1, scene.title, controller.signal);
            setObjectiveTitle(`Scene ${index + 1} \u00B7 ${scene.title}`);
            await scene.run(context);
        }
        stopHints();
        clearScene();
        const isFirstCompletion = completeChapter(chapter.chapterID, chapter.rewardMoney);
        await showReward(chapter, isFirstCompletion);
    }catch(error){
        if(!isAbortError(error)) console.error(`Chapter ${chapter.chapterID} failed`, error);
    }finally{
        setExitHandler(null);
        stopHints();
        stopVoice();
        releaseVoices([]);
        clearScene();
        getElement("scene-background").style.backgroundImage = "";
        showScreen("chapter-select");
    }
};