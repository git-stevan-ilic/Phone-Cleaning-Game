/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import { createHud, setInstruction, showWarning, flashPoint, hintTraySlot, requireImage, createAbortError } from "../../scene-helpers.js";
import { backgrounds, itemImages, phoneImages, cleaningTray, deepCleanLayout } from "./chapter-one-assets.js";
import { deepCleanScript, minigameWarnings } from "./chapter-one-script.js";
import { hintElement } from "../../ui/hint-system.js";
import { createDirtLayer } from "./dirt-layer.js";
import { playSfx } from "../../audio-manager.js";
import type { Scene, SceneContext } from "../../types/scene-types.js";
import type { DialogueSequence } from "../../types/dialogue-types.js";
import type { DirtLayer, DirtSpec, Point } from "./dirt-layer.js";
import type { SfxName } from "../../audio-manager.js";

type StationID = "screen" | "port" | "speaker" | "camera" | "edges" | "case";

interface StationConfig{
    stationID:    StationID;
    label:        string;
    icon:         string;
    images:       string[];
    tool:         string;
    needsAlcohol: boolean;
    usesPressure: boolean;
    dirt:         DirtSpec[];
    seed:         number;
    brushSize:    number;
    strength:     number;
    sound:        SfxName;
    instruction:  string;
    startScript:  DialogueSequence;
    doneScript:   DialogueSequence;
}
interface StationUI{
    hud:           HTMLElement;
    buttons:       Map<StationID, HTMLButtonElement>;
    progress:      HTMLElement;
    progressFill:  HTMLElement;
    progressValue: HTMLElement;
    pressure:      HTMLElement;
    pressureFill:  HTMLElement;
    cursor:        HTMLImageElement;
    onPick:        ((stationID:StationID)=>void) | null;
}
interface ToolState{
    selected: string | null;
    isDamp:   boolean;
    station:  StationConfig | null;
}
interface MoveSample{
    x:    number;
    y:    number;
    time: number;
}

const cleanThreshold  = 0.95;
const maxSpeed        = 2.5;
const safePressure    = 0.6;
const warningCooldown = 2600;
const checkTime       = 1200;
const allTools        = ["cloth", "ipa", "toothpicks", "brush", "swabs", "soapyWater"];

/*--Stations----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
const edgeDirt:DirtSpec[] = deepCleanLayout.edgeAreas.flatMap((area)=>[
    {type:"grime" as const, count:3,  area:area},
    {type:"dust"  as const, count:10, area:area}
]);
const stations:StationConfig[] = [
    {
        stationID:    "screen",
        label:        "Screen & Back",
        icon:         itemImages.cloth,
        images:       [phoneImages.front, phoneImages.back],
        tool:         "cloth",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:8, area:null}, {type:"grime", count:5, area:null}, {type:"dust", count:30, area:null}],
        seed:         201,
        brushSize:    0.09,
        strength:     0.12,
        sound:        "cloth-wipe",
        instruction:  "Select the cloth, dab it with alcohol, then wipe in circles",
        startScript:  deepCleanScript.screenStart,
        doneScript:   deepCleanScript.screenDone
    },
    {
        stationID:    "port",
        label:        "Charging Port",
        icon:         itemImages.toothpicks,
        images:       [phoneImages.port],
        tool:         "toothpicks",
        needsAlcohol: false,
        usesPressure: true,
        dirt:         [{type:"lint", count:14, area:null}, {type:"dust", count:20, area:null}],
        seed:         202,
        brushSize:    0.05,
        strength:     0.18,
        sound:        "brush-scrub",
        instruction:  "Select the toothpick and gently scoop out the lint",
        startScript:  deepCleanScript.portStart,
        doneScript:   deepCleanScript.portDone
    },
    {
        stationID:    "speaker",
        label:        "Speaker Grilles",
        icon:         itemImages.brush,
        images:       [phoneImages.speaker],
        tool:         "brush",
        needsAlcohol: false,
        usesPressure: false,
        dirt:         [{type:"grime", count:10, area:null}, {type:"dust", count:40, area:null}],
        seed:         203,
        brushSize:    0.07,
        strength:     0.12,
        sound:        "brush-scrub",
        instruction:  "Select the soft brush and brush across the grille",
        startScript:  deepCleanScript.speakerStart,
        doneScript:   deepCleanScript.speakerDone
    },
    {
        stationID:    "camera",
        label:        "Camera Lens",
        icon:         itemImages.swabs,
        images:       [phoneImages.camera],
        tool:         "swabs",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         [{type:"smudge", count:4, area:null}, {type:"dust", count:20, area:null}],
        seed:         204,
        brushSize:    0.06,
        strength:     0.1,
        sound:        "cloth-wipe",
        instruction:  "Select a swab, dab it with alcohol, then clean the lens",
        startScript:  deepCleanScript.cameraStart,
        doneScript:   deepCleanScript.cameraDone
    },
    {
        stationID:    "edges",
        label:        "Edges & Buttons",
        icon:         itemImages.swabs,
        images:       [phoneImages.front],
        tool:         "swabs",
        needsAlcohol: true,
        usesPressure: false,
        dirt:         edgeDirt,
        seed:         205,
        brushSize:    0.05,
        strength:     0.14,
        sound:        "cloth-wipe",
        instruction:  "Select a swab, dab it with alcohol, then clean the edges",
        startScript:  deepCleanScript.edgesStart,
        doneScript:   deepCleanScript.edgesDone
    },
    {
        stationID:    "case",
        label:        "Phone Case",
        icon:         itemImages.soapyWater,
        images:       [phoneImages.case],
        tool:         "soapyWater",
        needsAlcohol: false,
        usesPressure: false,
        dirt:         [{type:"sticky", count:6, area:null}, {type:"grime", count:6, area:null}, {type:"dust", count:20, area:null}],
        seed:         206,
        brushSize:    0.1,
        strength:     0.12,
        sound:        "cloth-wipe",
        instruction:  "Select the soapy water and scrub the case",
        startScript:  deepCleanScript.caseStart,
        doneScript:   deepCleanScript.caseDone
    }
];

/*--HUD---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createStationBar(hud:HTMLElement, ui:StationUI):void{
    const bar     = document.createElement("div");
    bar.className = "station-bar";
    stations.forEach((station)=>{
        const button = document.createElement("button");
        const icon   = document.createElement("img");
        const label  = document.createElement("span");

        button.type              = "button";
        button.className         = "station-button";
        button.dataset.stationId = station.stationID;
        icon.className           = "station-icon";
        icon.src                 = station.icon;
        icon.alt                 = "";
        label.className          = "station-button-label";
        label.textContent        = station.label;
        button.append(icon, label);
        button.addEventListener("click", ()=>{
            if(ui.onPick) ui.onPick(station.stationID);
        });
        ui.buttons.set(station.stationID, button);
        bar.appendChild(button);
    });
    hud.appendChild(bar);
};
function buildUI(context:SceneContext):StationUI{
    const hud           = createHud(context);
    const progress      = document.createElement("div");
    const progressLabel = document.createElement("span");
    const progressBar   = document.createElement("div");
    const progressFill  = document.createElement("div");
    const progressValue = document.createElement("span");
    const pressure      = document.createElement("div");
    const pressureLabel = document.createElement("span");
    const pressureTrack = document.createElement("div");
    const pressureZone  = document.createElement("div");
    const pressureFill  = document.createElement("div");
    const cursor        = document.createElement("img");

    progress.className        = "clean-progress";
    progress.hidden           = true;
    progressLabel.className   = "clean-progress-label";
    progressLabel.textContent = "Clean";
    progressBar.className     = "clean-progress-bar";
    progressFill.className    = "clean-progress-fill";
    progressValue.className   = "clean-progress-value";
    progressValue.textContent = "0%";
    pressure.className        = "pressure-meter";
    pressure.hidden           = true;
    pressureLabel.className   = "pressure-label";
    pressureLabel.textContent = "Pressure";
    pressureTrack.className   = "pressure-track";
    pressureZone.className    = "pressure-zone";
    pressureFill.className    = "pressure-fill";
    cursor.className          = "tool-cursor";
    cursor.alt                = "";
    cursor.hidden             = true;
    progressBar.appendChild(progressFill);
    progress.append(progressLabel, progressBar, progressValue);
    pressureTrack.append(pressureZone, pressureFill);
    pressure.append(pressureLabel, pressureTrack);
    hud.append(progress, pressure, cursor);

    const ui:StationUI = {
        hud:           hud,
        buttons:       new Map<StationID, HTMLButtonElement>(),
        progress:      progress,
        progressFill:  progressFill,
        progressValue: progressValue,
        pressure:      pressure,
        pressureFill:  pressureFill,
        cursor:        cursor,
        onPick:        null
    };
    createStationBar(hud, ui);
    return ui;
};
function updateStationButtons(ui:StationUI, activeID:StationID | null, completed:Set<StationID>):void{
    ui.buttons.forEach((button, stationID)=>{
        button.classList.toggle("is-active", stationID === activeID);
        button.classList.toggle("is-complete", completed.has(stationID));
        button.disabled = completed.has(stationID) || (activeID !== null && stationID !== activeID);
    });
};
function setProgress(ui:StationUI, fraction:number):void{
    const percent                 = Math.round(fraction * 100);
    ui.progressFill.style.width   = `${percent}%`;
    ui.progressValue.textContent  = `${percent}%`;
    ui.progress.classList.toggle("is-complete", fraction >= cleanThreshold);
};
function showCheck(context:SceneContext):void{
    const check       = document.createElement("div");
    check.className   = "station-complete-check";
    check.textContent = "\u2713";
    context.sceneRoot.appendChild(check);
    window.setTimeout(()=>check.remove(), checkTime);
};

/*--Tools-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function getToolImage(itemID:string):string{
    const item = cleaningTray.find((trayItem)=>trayItem.itemID === itemID);
    if(!item) return "";
    return item.image;
};
function handleToolSelect(context:SceneContext, ui:StationUI, tools:ToolState, itemID:string):void{
    const station = tools.station;
    if(itemID === "ipa" && station && station.needsAlcohol && tools.selected === station.tool){
        tools.isDamp = true;
        context.showToast(station.tool === "cloth" ? "Cloth dampened" : "Swab dampened");
        if(station) setInstruction(ui.hud, station.instruction);
        return;
    }
    if(itemID !== tools.selected) tools.isDamp = false;
    tools.selected              = itemID;
    ui.cursor.src               = getToolImage(itemID);
    context.canvas.style.cursor = "none";
    context.selectTrayItem(itemID);
};
function hintNextStep(context:SceneContext, tools:ToolState, station:StationConfig, layer:DirtLayer):void{
    if(tools.selected !== station.tool){
        hintTraySlot(station.tool);
        return;
    }
    if(station.needsAlcohol && !tools.isDamp){
        hintTraySlot("ipa");
        return;
    }
    const point = layer.getDirtiestPoint();
    if(point) flashPoint(context, point);
};

/*--Cleaning----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function cleanImage(context:SceneContext, ui:StationUI, tools:ToolState, station:StationConfig, imagePath:string, seed:number):Promise<DirtLayer>{
    return new Promise((resolve, reject)=>{
        const local  = new AbortController();
        const canvas = context.canvas;
        const layer  = createDirtLayer({
            canvas:         canvas,
            image:          requireImage(imagePath),
            dirt:           station.dirt,
            seed:           seed,
            brushSize:      station.brushSize,
            margin:         deepCleanLayout.margin,
            visibleOpacity: 1
        });
        let isScrubbing                   = false;
        let sound:HTMLAudioElement | null = null;
        let pressure                      = 0;
        let lastMove:MoveSample | null    = null;
        let lastWarning                   = 0;

        const stopSound = ():void=>{
            if(!sound) return;
            sound.pause();
            sound = null;
        };
        const handleAbort = ():void=>{
            local.abort();
            stopSound();
            layer.destroy();
            reject(createAbortError());
        };
        const finish = ():void=>{
            local.abort();
            stopSound();
            context.signal.removeEventListener("abort", handleAbort);
            layer.clearAll();
            setProgress(ui, 1);
            resolve(layer);
        };
        const warn = (text:string):void=>{
            const now = performance.now();
            if(now - lastWarning < warningCooldown) return;
            lastWarning = now;
            showWarning(context, text);
        };
        const canScrub = ():boolean=>{
            if(!tools.selected){
                setInstruction(ui.hud, "Pick a tool from your tray");
                return false;
            }
            if(tools.selected === "ipa"){
                warn(minigameWarnings.spray);
                return false;
            }
            if(tools.selected !== station.tool){
                warn(minigameWarnings.wrongTool);
                return false;
            }
            if(station.needsAlcohol && !tools.isDamp){
                setInstruction(ui.hud, "Tap the alcohol to dampen it first");
                return false;
            }
            return true;
        };
        const isTooHard = (point:Point, time:number):boolean=>{
            if(!station.usesPressure) return false;
            if(lastMove){
                const elapsed = Math.max(1, time - lastMove.time);
                const speed   = Math.hypot(point.x - lastMove.x, point.y - lastMove.y) / elapsed;
                pressure      = pressure * 0.7 + Math.min(1, speed / maxSpeed) * 0.3;
            }
            lastMove                     = {x:point.x, y:point.y, time:time};
            ui.pressureFill.style.height = `${Math.round(pressure * 100)}%`;
            const tooHard                = pressure > safePressure;
            ui.pressure.classList.toggle("is-too-hard", tooHard);
            if(tooHard) warn(minigameWarnings.pressure);
            return tooHard;
        };
        const moveCursor = (event:PointerEvent):void=>{
            ui.cursor.hidden     = !tools.selected;
            ui.cursor.style.left = `${event.clientX}px`;
            ui.cursor.style.top  = `${event.clientY}px`;
        };
        const handleDown = (event:PointerEvent):void=>{
            const point = {x:event.clientX, y:event.clientY};
            moveCursor(event);
            if(!layer.isOnPhone(point) || !canScrub()) return;
            setInstruction(ui.hud, station.instruction);
            isScrubbing = true;
            lastMove    = null;
            pressure    = 0;
            canvas.setPointerCapture(event.pointerId);
            ui.cursor.classList.add("is-working");
            sound = playSfx(station.sound);
            if(sound) sound.loop = true;
            layer.scrubTo(point, station.strength);
            setProgress(ui, layer.getCleanFraction());
        };
        const handleMove = (event:PointerEvent):void=>{
            moveCursor(event);
            if(!isScrubbing) return;
            const point = {x:event.clientX, y:event.clientY};
            if(isTooHard(point, event.timeStamp)){
                layer.endStroke();
                return;
            }
            layer.scrubTo(point, station.strength);
            setProgress(ui, layer.getCleanFraction());
        };
        const handleUp = ():void=>{
            if(!isScrubbing) return;
            isScrubbing                  = false;
            pressure                     = 0;
            ui.pressureFill.style.height = "0%";
            ui.pressure.classList.remove("is-too-hard");
            ui.cursor.classList.remove("is-working");
            stopSound();
            layer.endStroke();
            setProgress(ui, layer.getCleanFraction());
            if(layer.getCleanFraction() >= cleanThreshold) finish();
        };

        canvas.addEventListener("pointerdown", handleDown, {signal:local.signal});
        canvas.addEventListener("pointermove", handleMove, {signal:local.signal});
        canvas.addEventListener("pointerup", handleUp, {signal:local.signal});
        canvas.addEventListener("pointercancel", handleUp, {signal:local.signal});
        canvas.addEventListener("pointerleave", ()=>{ui.cursor.hidden = true;}, {signal:local.signal});
        context.signal.addEventListener("abort", handleAbort, {once:true});
        context.setHint(()=>hintNextStep(context, tools, station, layer));
        setProgress(ui, 0);
    });
};

/*--Stations Flow-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function waitForStationPick(context:SceneContext, ui:StationUI, completed:Set<StationID>):Promise<StationConfig>{
    return new Promise((resolve, reject)=>{
        const handleAbort = ():void=>{
            ui.onPick = null;
            reject(createAbortError());
        };
        ui.onPick = (stationID)=>{
            const station = stations.find((item)=>item.stationID === stationID);
            if(!station || completed.has(stationID)) return;
            ui.onPick = null;
            context.signal.removeEventListener("abort", handleAbort);
            resolve(station);
        };
        context.setHint(()=>{
            const next = stations.find((station)=>!completed.has(station.stationID));
            const button = next ? ui.buttons.get(next.stationID) : undefined;
            if(button) hintElement(button);
        });
        context.signal.addEventListener("abort", handleAbort, {once:true});
    });
};
async function runStation(context:SceneContext, ui:StationUI, tools:ToolState, station:StationConfig, completed:Set<StationID>):Promise<void>{
    tools.station      = station;
    tools.isDamp       = false;
    ui.progress.hidden = false;
    ui.pressure.hidden = !station.usesPressure;
    updateStationButtons(ui, station.stationID, completed);
    setInstruction(ui.hud, station.instruction);
    context.setHint(null);
    await context.playDialogue(station.startScript);

    for(let index = 0; index < station.images.length; index++){
        const layer  = await cleanImage(context, ui, tools, station, station.images[index] as string, station.seed + index * 10);
        const isLast = index === station.images.length - 1;
        try{
            context.setHint(null);
            if(!isLast){
                context.showToast("Flip it over!");
                await context.wait(1000);
                continue;
            }
            completed.add(station.stationID);
            context.updateObjective("clean-stations", completed.size);
            showCheck(context);
            await context.playDialogue(station.doneScript);
        }finally{
            layer.destroy();
        }
    }

    tools.station      = null;
    tools.isDamp       = false;
    ui.progress.hidden = true;
    ui.pressure.hidden = true;
    updateStationButtons(ui, null, completed);
};

/*--Scene-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
async function runDeepClean(context:SceneContext):Promise<void>{
    const completed       = new Set<StationID>();
    const tools:ToolState = {selected:null, isDamp:false, station:null};

    context.setObjectives([
        {objectiveID:"clean-stations", text:"Clean every part of the phone", total:stations.length}
    ]);
    context.showTray(cleaningTray, allTools);
    const ui = buildUI(context);
    context.onTraySelect((itemID)=>handleToolSelect(context, ui, tools, itemID));
    context.canvas.hidden = false;
    updateStationButtons(ui, null, completed);
    await context.playDialogue(deepCleanScript.intro);

    while(completed.size < stations.length){
        setInstruction(ui.hud, "Pick a part of the phone to clean");
        const station = await waitForStationPick(context, ui, completed);
        await runStation(context, ui, tools, station, completed);
    }

    setInstruction(ui.hud, null);
    context.canvas.hidden       = true;
    context.canvas.style.cursor = "";
    context.selectTrayItem(null);
    await context.playDialogue(deepCleanScript.outro);
};
export const sceneDeepClean:Scene = {
    sceneID:    "deep-clean",
    title:      "The Deep Clean",
    background: backgrounds.workbench,
    run:        runDeepClean
};