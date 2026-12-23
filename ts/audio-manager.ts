/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { getSong, getNextSong, defaultSongID } from "./song-data.js";
import { getMusicSettings, updateMusicSettings } from "./game-state.js";
import type { SongInfo } from "./song-data.js";

export type MusicChangeHandler = (song:SongInfo, isPaused:boolean)=>void;
export type SfxName = "button-click" | "item-pickup" | "mission-complete" | "chapter-win" | "cloth-wipe" | "brush-scrub" | 
                      "phone-ringtone" | "doorbell" | "cash-register" | "shop-bell" | "broom-sweep" | "crowd-cheer" | "camera-shutter";

const sfxVolume   = 0.7;
const voiceVolume = 1;
const duckLevel   = 0.35;
const fadeTime    = 0.15;
const musicPlayer = new Audio();
const listeners   = new Set<MusicChangeHandler>();
const voiceCache  = new Map<string, HTMLAudioElement>();
const numberOnes  = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
                     "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const numberTens  = ["", "", "twenty", "thirty"];

let audioContext:AudioContext | null     = null;
let musicGain:GainNode | null            = null;
let currentVoice:HTMLAudioElement | null = null;
let isUnlocked                           = false;
let isDucked                             = false;
let currentSong:SongInfo                 = getSong(getMusicSettings().songID) ?? getSong(defaultSongID) as SongInfo;

/*--Helpers-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function getTargetVolume():number{
    const level = getMusicSettings().volume / 100;
    if(isDucked) return level * duckLevel;
    return level;
};
function applyVolume():void{
    const target = getTargetVolume();
    if(audioContext && musicGain) musicGain.gain.setTargetAtTime(target, audioContext.currentTime, fadeTime);
    else musicPlayer.volume = target;
};
function notify():void{
    const isPaused = getMusicSettings().isPaused;
    listeners.forEach((handler)=>handler(currentSong, isPaused));
};
function loadSong(song:SongInfo):void{
    currentSong     = song;
    musicPlayer.src = song.file;
};
async function startPlayback():Promise<void>{
    if(!isUnlocked) return;
    if(getMusicSettings().isPaused) return;
    if(audioContext && audioContext.state === "suspended") await audioContext.resume();
    try{
        await musicPlayer.play();
    }catch{
        console.warn(`Music blocked for ${currentSong.title}`);
    }
};
function connectAudioGraph():void{
    try{
        audioContext = new AudioContext();
        musicGain    = audioContext.createGain();
        const source = audioContext.createMediaElementSource(musicPlayer);
        source.connect(musicGain).connect(audioContext.destination);
    }catch{
        audioContext = null;
        musicGain    = null;
        console.warn(`Web Audio unavailable, using basic playback`);
    }
};

/*--Setup-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function initAudio():void{
    musicPlayer.preload = "auto";
    loadSong(currentSong);
    musicPlayer.addEventListener("ended", ()=>{
        playSong(getNextSong(currentSong.songID).songID);
    });
    musicPlayer.addEventListener("error", ()=>{
        console.warn(`Missing song ${currentSong.file}`);
    });
    document.addEventListener("visibilitychange", ()=>{
        if(document.hidden) musicPlayer.pause();
        else void startPlayback();
    });
};
export function unlockAudio():void{
    if(isUnlocked) return;
    isUnlocked = true;
    connectAudioGraph();
    applyVolume();
    void startPlayback();
};

/*--Music-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function onMusicChange(handler:MusicChangeHandler):()=>void{
    listeners.add(handler);
    return ()=>listeners.delete(handler);
};
export function getCurrentSong():SongInfo{
    return currentSong;
};
export function isMusicPaused():boolean{
    return getMusicSettings().isPaused;
};
export function getMusicVolume():number{
    return getMusicSettings().volume;
};
export function playSong(songID:number):void{
    const song = getSong(songID);
    if(!song) return;
    updateMusicSettings({songID:song.songID, isPaused:false});
    loadSong(song);
    void startPlayback();
    notify();
};
export function toggleMusic():boolean{
    const isPaused = !getMusicSettings().isPaused;
    updateMusicSettings({isPaused:isPaused});
    if(isPaused) musicPlayer.pause();
    else void startPlayback();
    notify();
    return isPaused;
};
export function setMusicVolume(volume:number):void{
    const clamped = Math.min(100, Math.max(0, Math.round(volume)));
    updateMusicSettings({volume:clamped});
    applyVolume();
};
export function setMusicDucked(value:boolean):void{
    isDucked = value;
    applyVolume();
};

/*--Sound Effects-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function playSfx(name:SfxName):HTMLAudioElement | null{
    if(!isUnlocked) return null;
    const sound  = new Audio(`assets/audio/sfx/${name}.mp3`);
    sound.volume = sfxVolume;
    sound.play().catch(()=>undefined);
    return sound;
};

/*--Voice Helpers-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function numberWord(value:number):string{
    if(value < 20) return numberOnes[value] as string;
    const tens = numberTens[Math.floor(value / 10)] as string;
    const rest = value % 10;
    if(rest === 0) return tens;
    return `${tens}-${numberOnes[rest] as string}`;
};
function getVoicePath(lineID:string):string{
    const chapterID = Number(lineID.slice(2, lineID.indexOf("-")));
    return `assets/audio/voice/chapter-${numberWord(chapterID)}/${lineID}.mp3`;
};
function getVoice(lineID:string):HTMLAudioElement{
    const cached = voiceCache.get(lineID);
    if(cached) return cached;
    const voice   = new Audio(getVoicePath(lineID));
    voice.preload = "auto";
    voice.volume  = voiceVolume;
    voice.addEventListener("error", ()=>console.warn(`Missing voice ${lineID}`), {once:true});
    voiceCache.set(lineID, voice);
    return voice;
};

/*--Voice-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function preloadVoices(lineIDs:string[]):void{
    lineIDs.forEach((lineID)=>getVoice(lineID).load());
};
export function releaseVoices(keepIDs:string[]):void{
    const keep = new Set(keepIDs);
    voiceCache.forEach((voice, lineID)=>{
        if(keep.has(lineID) || voice === currentVoice) return;
        voice.removeAttribute("src");
        voice.load();
        voiceCache.delete(lineID);
    });
};
export function playVoice(lineID:string):void{
    stopVoice();
    if(!isUnlocked) return;
    currentVoice             = getVoice(lineID);
    currentVoice.currentTime = 0;
    currentVoice.play().catch(()=>undefined);
};
export function stopVoice():void{
    if(!currentVoice) return;
    currentVoice.pause();
    currentVoice.currentTime = 0;
    currentVoice             = null;
};
export function pauseVoice():void{
    if(currentVoice) currentVoice.pause();
};
export function resumeVoice():void{
    if(!isUnlocked || !currentVoice || currentVoice.ended) return;
    currentVoice.play().catch(()=>undefined);
};