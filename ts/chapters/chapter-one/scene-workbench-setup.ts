/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { createAbortError, createHud, setInstruction, waitForHold, hintTraySlot } from "../../scene-helpers.js";
import { backgrounds, itemImages, phoneImages, supplyTray, workbenchSetupLayout } from "./chapter-one-assets.js";
import { workbenchSetupScript } from "./chapter-one-script.js";
import { hintElement } from "../../ui/hint-system.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";

const holdDuration = 1500;
const dirtyFilter  = "sepia(0.7) brightness(0.75) saturate(1.4)";
const allSupplies  = ["gloves", "cloth", "brush", "swabs", "ipa", "toothpicks"];

/*--Interactions------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function waitForTrayItem(context:SceneContext, itemID:string):Promise<void>{
    return new Promise((resolve, reject)=>{
        if(context.signal.aborted){
            reject(createAbortError());
            return;
        }
        let isWaiting = true;

        const handleAbort = ():void=>{
            isWaiting = false;
            reject(createAbortError());
        };
        context.onTraySelect((selectedID)=>{
            if(!isWaiting || selectedID !== itemID) return;
            isWaiting = false;
            context.signal.removeEventListener("abort", handleAbort);
            resolve();
        });
        context.signal.addEventListener("abort", handleAbort, {once:true});
    });
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runWorkbenchSetup(context:SceneContext):Promise<void>{
    const hud = createHud(context);

    context.setObjectives([
        {objectiveID:"lay-towel",   text:"Lay out the towel",     total:null},
        {objectiveID:"gloves-on",   text:"Put on gloves",         total:null},
        {objectiveID:"power-off",   text:"Power off the phone",   total:null},
        {objectiveID:"remove-case", text:"Take off the case",     total:null}
    ]);
    context.showTray(supplyTray, allSupplies);

    await context.playDialogue(workbenchSetupScript.towel);
    const towel                 = context.addItem("towel", itemImages.towel, workbenchSetupLayout.towel);
    towel.style.transformOrigin = "center";
    towel.style.transition      = "transform 400ms ease";
    towel.style.transform       = "scale(0.5) rotate(-8deg)";
    context.setHint(()=>hintElement(towel));
    await context.waitForClick(towel);
    towel.style.transform       = "scale(1) rotate(0deg)";
    towel.style.pointerEvents   = "none";
    context.completeObjective("lay-towel");
    context.setHint(null);

    const phone         = context.addItem("phone", phoneImages.case, workbenchSetupLayout.phone);
    phone.style.filter  = dirtyFilter;
    await context.playDialogue(workbenchSetupScript.gloves);
    context.setHint(()=>hintTraySlot("gloves"));
    setInstruction(hud, "Tap the gloves in your tray");
    await waitForTrayItem(context, "gloves");
    context.selectTrayItem("gloves");
    context.completeObjective("gloves-on");
    setInstruction(hud, null);

    await context.playDialogue(workbenchSetupScript.power);
    const powerButton = context.addHotspot("power-button", "Power Button", workbenchSetupLayout.powerButton);
    context.setHint(()=>hintElement(powerButton));
    setInstruction(hud, "Hold the power button");
    await waitForHold(powerButton, holdDuration, context.signal, (fraction)=>{
        setInstruction(hud, fraction > 0 ? `Powering off... ${Math.round(fraction * 100)}%` : "Hold the power button");
    });
    powerButton.remove();
    context.completeObjective("power-off");
    context.setHint(null);
    setInstruction(hud, null);

    await context.playDialogue(workbenchSetupScript.caseOff);
    context.setHint(()=>hintElement(phone));
    await context.waitForClick(phone);
    phone.src                   = phoneImages.back;
    phone.style.filter          = "";
    const caseItem              = context.addItem("case", phoneImages.case, workbenchSetupLayout.caseAside);
    caseItem.style.filter       = dirtyFilter;
    caseItem.style.pointerEvents = "none";
    context.completeObjective("remove-case");
    context.setHint(null);

    await context.playDialogue(workbenchSetupScript.crumbs);
    await context.wait(600);
};
export const sceneWorkbenchSetup:Scene = {
    sceneID:    "workbench-setup",
    title:      "Setting Up",
    background: backgrounds.workbench,
    run:        runWorkbenchSetup
};