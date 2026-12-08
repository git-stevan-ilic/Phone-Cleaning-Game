import { openPauseMenu } from "../ui/pause-menu.js";
import { getElement } from "../screen-manager.js";
const portraitQuery = window.matchMedia("(orientation: portrait) and (pointer: coarse)");
function updateRotateScreen() {
    const isPortrait = portraitQuery.matches;
    getElement("rotate-screen").hidden = !isPortrait;
    if (isPortrait)
        openPauseMenu();
}
;
export function initRotateScreen() {
    updateRotateScreen();
    portraitQuery.addEventListener("change", updateRotateScreen);
}
;
export async function lockLandscape() {
    const orientation = screen.orientation;
    if (!orientation || !orientation.lock)
        return;
    try {
        await orientation.lock("landscape");
    }
    catch {
        console.warn(`Orientation lock unavailable`);
    }
}
;
//# sourceMappingURL=rotate-screen.js.map