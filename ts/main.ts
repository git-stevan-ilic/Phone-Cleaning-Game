/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { chapterFour } from "./chapters/chapter-four/chapter-four.js";
import { chapterThree } from "./chapters/chapter-three/chapter-three.js";
import { chapterTwo } from "./chapters/chapter-two/chapter-two.js";
import { chapterOne } from "./chapters/chapter-one/chapter-one.js";
import { getChapter, isChapterUnlocked } from "./chapter-data.js";
import { initChapterSelect } from "./screens/chapter-select.js";
import { initRotateScreen } from "./screens/rotate-screen.js";
import { initMusicScreen } from "./screens/music-screen.js";
import { initTitleScreen } from "./screens/title-screen.js";
import { initPauseMenu } from "./ui/pause-menu.js";
import { initHints } from "./ui/hint-system.js";
import { initAudio } from "./audio-manager.js";
import { runChapter } from "./scene-runner.js";
import type { ChapterDefinition } from "./types/scene-types.js";

let isChapterRunning = false;
const chapterDefinitions = new Map<number, ChapterDefinition>([
    [chapterOne.chapterID, chapterOne],
    [chapterTwo.chapterID, chapterTwo],
    [chapterThree.chapterID, chapterThree],
    [chapterFour.chapterID, chapterFour]
]);

/*--Chapters----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function playChapter(chapterID:number):Promise<void>{
    if(isChapterRunning) return;
    const chapter    = getChapter(chapterID);
    const definition = chapterDefinitions.get(chapterID);
    if(!chapter || !definition || !isChapterUnlocked(chapterID)) return;
    isChapterRunning = true;
    try{
        await runChapter(definition, chapter);
    }finally{
        isChapterRunning = false;
    }
};

/*--Main--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function main():Promise<void>{
    document.addEventListener("contextmenu", (event)=>event.preventDefault());
    initAudio();
    initRotateScreen();
    initHints();
    initPauseMenu();
    initMusicScreen();
    initChapterSelect((chapterID)=>{
        void playChapter(chapterID);
    });
    await initTitleScreen();
    console.log(`Game ready`);
};
main().catch((error:unknown)=>{
    console.error(`Game failed to start`, error);
});