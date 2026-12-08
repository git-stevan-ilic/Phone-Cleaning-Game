/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { openPauseMenu } from "../ui/pause-menu.js";
import { getElement } from "../screen-manager.js";

interface LockableOrientation{
    lock?: (orientation:string)=>Promise<void>;
}

const portraitQuery = window.matchMedia("(orientation: portrait) and (pointer: coarse)");

/*--Rotate Screen-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function updateRotateScreen():void{
    const isPortrait                     = portraitQuery.matches;
    getElement("rotate-screen").hidden  = !isPortrait;
    if(isPortrait) openPauseMenu();
};
export function initRotateScreen():void{
    updateRotateScreen();
    portraitQuery.addEventListener("change", updateRotateScreen);
};
export async function lockLandscape():Promise<void>{
    const orientation = screen.orientation as unknown as LockableOrientation | undefined;
    if(!orientation || !orientation.lock) return;
    try{
        await orientation.lock("landscape");
    }catch{
        console.warn(`Orientation lock unavailable`);
    }
};