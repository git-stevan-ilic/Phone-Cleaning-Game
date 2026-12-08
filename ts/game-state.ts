/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import type { SaveData, ChapterProgress, MusicSettings } from "./types/save-types.js";
import { defaultSongID } from "./song-data.js";

export type StateChangeHandler = (state:SaveData)=>void;

const storageKey    = "phone-cleaning-game-save";
const saveVersion   = 1;
const defaultVolume = 70;
const listeners     = new Set<StateChangeHandler>();

let state:SaveData = loadSave();

/*--Storage-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createDefaultSave():SaveData{
    return {
        saveVersion: saveVersion,
        money:       0,
        chapters:    [],
        music:       {songID:defaultSongID, volume:defaultVolume, isPaused:false}
    };
};
function isValidSave(value:unknown):value is SaveData{
    if(typeof value !== "object" || value === null) return false;
    const save = value as Partial<SaveData>;
    if(save.saveVersion !== saveVersion) return false;
    if(typeof save.money !== "number") return false;
    if(!Array.isArray(save.chapters)) return false;
    if(typeof save.music !== "object" || save.music === null) return false;
    return true;
};
function loadSave():SaveData{
    try{
        const raw = localStorage.getItem(storageKey);
        if(!raw) return createDefaultSave();
        const parsed:unknown = JSON.parse(raw);
        if(!isValidSave(parsed)) return createDefaultSave();
        return parsed;
    }catch{
        return createDefaultSave();
    }
};
function persist():void{
    try{
        localStorage.setItem(storageKey, JSON.stringify(state));
    }catch{
        console.warn(`Save failed for ${storageKey}`);
    }
    listeners.forEach((handler)=>handler(state));
};

/*--Listeners---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function onStateChange(handler:StateChangeHandler):()=>void{
    listeners.add(handler);
    return ()=>listeners.delete(handler);
};

/*--Stats-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function getMoney():number{
    return state.money;
};
export function getStars():number{
    return state.chapters.filter((chapter)=>chapter.isComplete).length;
};
export function formatMoney(amount:number):string{
    return `$${amount.toLocaleString("en-US")}`;
};

/*--Chapters----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function getOrCreateProgress(chapterID:number):ChapterProgress{
    const existing = state.chapters.find((chapter)=>chapter.chapterID === chapterID);
    if(existing) return existing;
    const progress:ChapterProgress = {chapterID:chapterID, isComplete:false, resumeSceneIndex:null};
    state.chapters.push(progress);
    return progress;
};
export function isChapterComplete(chapterID:number):boolean{
    const progress = state.chapters.find((chapter)=>chapter.chapterID === chapterID);
    if(!progress) return false;
    return progress.isComplete;
};
export function getResumeSceneIndex(chapterID:number):number | null{
    const progress = state.chapters.find((chapter)=>chapter.chapterID === chapterID);
    if(!progress) return null;
    return progress.resumeSceneIndex;
};
export function setResumeSceneIndex(chapterID:number, sceneIndex:number):void{
    const progress            = getOrCreateProgress(chapterID);
    progress.resumeSceneIndex = sceneIndex;
    persist();
};
export function completeChapter(chapterID:number, rewardMoney:number):boolean{
    const progress            = getOrCreateProgress(chapterID);
    const isFirstCompletion   = !progress.isComplete;
    progress.isComplete       = true;
    progress.resumeSceneIndex = null;
    if(isFirstCompletion) state.money += rewardMoney;
    persist();
    return isFirstCompletion;
};

/*--Music-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function getMusicSettings():MusicSettings{
    return {...state.music};
};
export function updateMusicSettings(changes:Partial<MusicSettings>):void{
    state.music = {...state.music, ...changes};
    persist();
};