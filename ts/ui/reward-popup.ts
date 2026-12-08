/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import type { ChapterInfo } from "../types/chapter-types.js";
import { getElement, openOverlay, closeOverlay } from "../screen-manager.js";
import { formatMoney } from "../game-state.js";
import { playSfx } from "../audio-manager.js";

/*--Popup-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function showReward(chapter:ChapterInfo, isFirstCompletion:boolean):Promise<void>{
    const button = getElement<HTMLButtonElement>("reward-continue-button");

    getElement("reward-chapter-name").textContent = `Chapter ${chapter.chapterID}: ${chapter.title}`;
    getElement("reward-money").textContent = isFirstCompletion ? `+${formatMoney(chapter.rewardMoney)}` : "Already earned";
    openOverlay("reward-popup");
    playSfx("chapter-win");

    return new Promise((resolve)=>{
        button.addEventListener("click", ()=>{
            closeOverlay("reward-popup");
            resolve();
        }, {once:true});
    });
};