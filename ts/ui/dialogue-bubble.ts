/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import type { DialogueSequence, DialogueLine, SpeakerInfo, SpeakerID } from "../types/dialogue-types.js";
import { setMusicDucked, playVoice, stopVoice } from "../audio-manager.js";
import { getElement } from "../screen-manager.js";

const msPerCharacter = 22;
export const speakers:Record<SpeakerID, SpeakerInfo> = {
    john:    {displayName:"John",        side:"left"},
    loretta: {displayName:"Ms. Loretta", side:"right"},
    ray:     {displayName:"Mr. Ray",     side:"right"},
    denise:  {displayName:"Denise",      side:"right"},
    tasha:   {displayName:"Tasha",       side:"right"},
    marcus:  {displayName:"Marcus",      side:"right"},
    earl:    {displayName:"Mr. Earl",    side:"right"},
    walter:  {displayName:"Mr. Briggs",  side:"right"},
    kyle:    {displayName:"Kyle",        side:"right"},
    andre:   {displayName:"Andre",       side:"right"},
    mike:    {displayName:"Mike",        side:"right"},
    renee:   {displayName:"Ms. Coleman", side:"right"},
    grace:   {displayName:"Grace",       side:"right"}
};

/*--Helpers-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function getPortraitPath(line:DialogueLine):string{
    return `assets/images/portraits/${line.speaker}-${line.expression}.webp`;
};
function createAbortError():DOMException{
    return new DOMException("Dialogue aborted", "AbortError");
};

/*--Line Playback-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function playLine(line:DialogueLine, signal:AbortSignal):Promise<void>{
    const bubble   = getElement("dialogue-bubble");
    const portrait = getElement<HTMLImageElement>("dialogue-portrait");
    const speaker  = getElement("dialogue-speaker");
    const text     = getElement("dialogue-text");
    const info     = speakers[line.speaker];

    bubble.classList.toggle("is-right", info.side === "right");
    bubble.classList.remove("is-done");
    portrait.src        = getPortraitPath(line);
    portrait.alt        = info.displayName;
    speaker.textContent = info.displayName;
    text.textContent    = "";
    playVoice(line.lineID);
    
    return new Promise((resolve, reject)=>{
        let index  = 0;
        let isDone = false;
        let timer  = 0;

        const finishTyping = ():void=>{
            window.clearInterval(timer);
            text.textContent = line.text;
            isDone           = true;
            bubble.classList.add("is-done");
        };
        const cleanup = ():void=>{
            window.clearInterval(timer);
            stopVoice();
            bubble.removeEventListener("click", handleClick);
            signal.removeEventListener("abort", handleAbort);
        };
        const handleClick = ():void=>{
            if(!isDone){
                finishTyping();
                return;
            }
            cleanup();
            resolve();
        };
        const handleAbort = ():void=>{
            cleanup();
            reject(createAbortError());
        };
        timer = window.setInterval(()=>{
            index++;
            text.textContent = line.text.slice(0, index);
            if(index >= line.text.length) finishTyping();
        }, msPerCharacter);

        bubble.addEventListener("click", handleClick);
        signal.addEventListener("abort", handleAbort, {once:true});
    });
};

/*--Dialogue----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export async function playDialogue(sequence:DialogueSequence, signal:AbortSignal):Promise<void>{
    if(signal.aborted) throw createAbortError();
    const bubble  = getElement("dialogue-bubble");
    bubble.hidden = false;
    setMusicDucked(true);
    try{
        for(const line of sequence) await playLine(line, signal);
    }finally{
        bubble.hidden = true;
        setMusicDucked(false);
        stopVoice();
    }
};