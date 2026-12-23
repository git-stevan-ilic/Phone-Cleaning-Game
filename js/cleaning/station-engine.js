import { createHud, setInstruction, showWarning, flashPoint, hintTraySlot, requireImage, createAbortError } from "../scene-helpers.js";
import { hintElement } from "../ui/hint-system.js";
import { createDirtLayer } from "./dirt-layer.js";
import { playSfx } from "../audio-manager.js";
const cleanThreshold = 0.95;
const maxSpeed = 2.5;
const safePressure = 0.6;
const dryStrength = 0.3;
const warningCooldown = 2600;
const checkTime = 1200;
const flipTime = 1000;
const zoneBottom = 0.2;
function createNode(tag, className, text = null) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== null)
        node.textContent = text;
    return node;
}
;
function createStationBar(ui, stations) {
    const bar = createNode("div", "station-bar");
    stations.forEach((station) => {
        const button = createNode("button", "station-button");
        const icon = createNode("img", "station-icon");
        button.type = "button";
        button.dataset.stationId = station.stationID;
        icon.src = station.icon;
        icon.alt = "";
        button.append(icon, createNode("span", "station-button-label", station.label));
        button.addEventListener("click", () => {
            if (ui.onPick)
                ui.onPick(station.stationID);
        });
        ui.buttons.set(station.stationID, button);
        bar.appendChild(button);
    });
    ui.hud.appendChild(bar);
}
;
function buildUI(context, stations) {
    const hud = createHud(context);
    const progress = createNode("div", "clean-progress");
    const progressBar = createNode("div", "clean-progress-bar");
    const progressFill = createNode("div", "clean-progress-fill");
    const progressValue = createNode("span", "clean-progress-value", "0%");
    const pressure = createNode("div", "pressure-meter");
    const pressureTrack = createNode("div", "pressure-track");
    const pressureFill = createNode("div", "pressure-fill");
    const cursor = createNode("img", "tool-cursor");
    progress.hidden = true;
    pressure.hidden = true;
    cursor.hidden = true;
    cursor.alt = "";
    progressBar.appendChild(progressFill);
    progress.append(createNode("span", "clean-progress-label", "Clean"), progressBar, progressValue);
    pressureTrack.append(createNode("div", "pressure-zone"), pressureFill);
    pressure.append(createNode("span", "pressure-label", "Pressure"), pressureTrack);
    hud.append(progress, pressure, cursor);
    const ui = {
        hud: hud,
        buttons: new Map(),
        progress: progress,
        progressFill: progressFill,
        progressValue: progressValue,
        pressure: pressure,
        pressureFill: pressureFill,
        cursor: cursor,
        onPick: null
    };
    createStationBar(ui, stations);
    return ui;
}
;
function updateStationButtons(ui, activeID, completed) {
    ui.buttons.forEach((button, stationID) => {
        button.classList.toggle("is-active", stationID === activeID);
        button.classList.toggle("is-complete", completed.has(stationID));
        button.disabled = completed.has(stationID) || (activeID !== null && stationID !== activeID);
    });
}
;
function setProgress(ui, fraction) {
    const percent = Math.round(fraction * 100);
    ui.progressFill.style.width = `${percent}%`;
    ui.progressValue.textContent = `${percent}%`;
    ui.progress.classList.toggle("is-complete", fraction >= cleanThreshold);
}
;
function showCheck(context) {
    const check = createNode("div", "station-complete-check", "\u2713");
    context.sceneRoot.appendChild(check);
    window.setTimeout(() => check.remove(), checkTime);
}
;
function findTrayItem(tray, itemID) {
    const item = tray.find((trayItem) => trayItem.itemID === itemID);
    if (!item)
        return null;
    return item;
}
;
function handleToolSelect(context, ui, tools, options, itemID) {
    const station = tools.station;
    if (itemID === "ipa" && station && station.needsAlcohol && tools.selected === station.tool) {
        const item = findTrayItem(options.tray, station.tool);
        tools.isDamp = true;
        context.showToast(`${item ? item.label : "Tool"} dampened`);
        return;
    }
    if (itemID !== tools.selected)
        tools.isDamp = false;
    const item = findTrayItem(options.tray, itemID);
    tools.selected = itemID;
    ui.cursor.src = item ? item.image : "";
    context.canvas.style.cursor = "none";
    context.selectTrayItem(itemID);
}
;
function hintNextStep(context, tools, station, layer) {
    if (tools.selected !== station.tool) {
        hintTraySlot(station.tool);
        return;
    }
    if (station.needsAlcohol && !tools.isDamp) {
        hintTraySlot("ipa");
        return;
    }
    const point = layer.getDirtiestPoint();
    if (point)
        flashPoint(context, point);
}
;
function cleanImage(context, ui, tools, station, options, imagePath, seed) {
    return new Promise((resolve, reject) => {
        const local = new AbortController();
        const canvas = context.canvas;
        const layer = createDirtLayer({
            canvas: canvas,
            image: requireImage(imagePath),
            dirt: station.dirt,
            seed: seed,
            brushSize: station.brushSize,
            margin: options.margin,
            visibleOpacity: 1
        });
        let isScrubbing = false;
        let sound = null;
        let pressure = 0;
        let lastMove = null;
        let lastWarning = 0;
        const stopSound = () => {
            if (!sound)
                return;
            sound.pause();
            sound = null;
        };
        const handleAbort = () => {
            local.abort();
            stopSound();
            layer.destroy();
            reject(createAbortError());
        };
        const finish = () => {
            local.abort();
            stopSound();
            context.signal.removeEventListener("abort", handleAbort);
            layer.clearAll();
            setProgress(ui, 1);
            resolve(layer);
        };
        const warn = (text) => {
            const now = performance.now();
            if (now - lastWarning < warningCooldown)
                return;
            lastWarning = now;
            tools.mistakes++;
            if (options.onMistake)
                options.onMistake();
            showWarning(context, text);
        };
        const getStrength = () => {
            if (!station.needsAlcohol || tools.isDamp)
                return station.strength;
            return station.strength * dryStrength;
        };
        const canScrub = () => {
            if (!tools.selected) {
                if (options.showGuidance)
                    setInstruction(ui.hud, "Pick a tool from your tray");
                return false;
            }
            if (tools.selected === "ipa") {
                warn(options.warnings.spray);
                return false;
            }
            if (tools.selected !== station.tool) {
                warn(options.warnings.wrongTool);
                return false;
            }
            if (station.needsAlcohol && !tools.isDamp && options.showGuidance) {
                setInstruction(ui.hud, "Tap the alcohol to dampen it first");
                return false;
            }
            return true;
        };
        const isTooHard = (point, time) => {
            if (!station.usesPressure)
                return false;
            if (lastMove) {
                const elapsed = Math.max(1, time - lastMove.time);
                const speed = Math.hypot(point.x - lastMove.x, point.y - lastMove.y) / elapsed;
                pressure = pressure * 0.7 + Math.min(1, speed / maxSpeed) * 0.3;
            }
            lastMove = { x: point.x, y: point.y, time: time };
            ui.pressureFill.style.height = `${Math.round(pressure * 100)}%`;
            const tooHard = pressure > (station.pressureLimit ?? safePressure);
            ui.pressure.classList.toggle("is-too-hard", tooHard);
            if (tooHard)
                warn(options.warnings.pressure);
            return tooHard;
        };
        const moveCursor = (event) => {
            ui.cursor.hidden = !tools.selected;
            ui.cursor.style.left = `${event.clientX}px`;
            ui.cursor.style.top = `${event.clientY}px`;
        };
        const handleDown = (event) => {
            const point = { x: event.clientX, y: event.clientY };
            moveCursor(event);
            if (!layer.isOnPhone(point) || !canScrub())
                return;
            setInstruction(ui.hud, station.instruction);
            isScrubbing = true;
            lastMove = null;
            pressure = 0;
            canvas.setPointerCapture(event.pointerId);
            ui.cursor.classList.add("is-working");
            sound = playSfx(station.sound);
            if (sound)
                sound.loop = true;
            layer.scrubTo(point, getStrength());
            setProgress(ui, layer.getCleanFraction());
        };
        const handleMove = (event) => {
            moveCursor(event);
            if (!isScrubbing)
                return;
            const point = { x: event.clientX, y: event.clientY };
            if (isTooHard(point, event.timeStamp)) {
                layer.endStroke();
                return;
            }
            layer.scrubTo(point, getStrength());
            setProgress(ui, layer.getCleanFraction());
        };
        const handleUp = () => {
            if (!isScrubbing)
                return;
            isScrubbing = false;
            pressure = 0;
            ui.pressureFill.style.height = "0%";
            ui.pressure.classList.remove("is-too-hard");
            ui.cursor.classList.remove("is-working");
            stopSound();
            layer.endStroke();
            setProgress(ui, layer.getCleanFraction());
            if (layer.getCleanFraction() >= cleanThreshold)
                finish();
        };
        canvas.addEventListener("pointerdown", handleDown, { signal: local.signal });
        canvas.addEventListener("pointermove", handleMove, { signal: local.signal });
        canvas.addEventListener("pointerup", handleUp, { signal: local.signal });
        canvas.addEventListener("pointercancel", handleUp, { signal: local.signal });
        canvas.addEventListener("pointerleave", () => { ui.cursor.hidden = true; }, { signal: local.signal });
        context.signal.addEventListener("abort", handleAbort, { once: true });
        context.setHint(() => hintNextStep(context, tools, station, layer));
        setProgress(ui, 0);
    });
}
;
function waitForStationPick(context, ui, stations, completed) {
    return new Promise((resolve, reject) => {
        const handleAbort = () => {
            ui.onPick = null;
            reject(createAbortError());
        };
        ui.onPick = (stationID) => {
            const station = stations.find((item) => item.stationID === stationID);
            if (!station || completed.has(stationID))
                return;
            ui.onPick = null;
            context.signal.removeEventListener("abort", handleAbort);
            resolve(station);
        };
        context.setHint(() => {
            const next = stations.find((station) => !completed.has(station.stationID));
            const button = next ? ui.buttons.get(next.stationID) : undefined;
            if (button)
                hintElement(button);
        });
        context.signal.addEventListener("abort", handleAbort, { once: true });
    });
}
;
async function runStation(context, ui, tools, station, options, completed) {
    tools.station = station;
    tools.isDamp = false;
    ui.progress.hidden = false;
    ui.pressure.hidden = !station.usesPressure;
    const zone = ui.pressure.querySelector(".pressure-zone");
    if (zone)
        zone.style.height = `${Math.round(((station.pressureLimit ?? safePressure) - zoneBottom) * 100)}%`;
    updateStationButtons(ui, station.stationID, completed);
    setInstruction(ui.hud, station.instruction);
    context.setHint(null);
    if (station.startScript)
        await context.playDialogue(station.startScript);
    for (let index = 0; index < station.images.length; index++) {
        const layer = await cleanImage(context, ui, tools, station, options, station.images[index], station.seed + index * 10);
        const isLast = index === station.images.length - 1;
        try {
            context.setHint(null);
            if (!isLast) {
                context.showToast("Flip it over!");
                await context.wait(flipTime);
                continue;
            }
            completed.add(station.stationID);
            context.updateObjective(options.objectiveID, completed.size);
            showCheck(context);
            if (station.doneScript)
                await context.playDialogue(station.doneScript);
        }
        finally {
            layer.destroy();
        }
    }
    tools.station = null;
    tools.isDamp = false;
    ui.progress.hidden = true;
    ui.pressure.hidden = true;
    updateStationButtons(ui, null, completed);
}
;
export async function runStations(context, stations, options) {
    const completed = new Set();
    const tools = { selected: null, isDamp: false, station: null, mistakes: 0 };
    const ui = buildUI(context, stations);
    context.showTray(options.tray, options.tray.map((item) => item.itemID));
    context.onTraySelect((itemID) => handleToolSelect(context, ui, tools, options, itemID));
    context.canvas.hidden = false;
    updateStationButtons(ui, null, completed);
    try {
        while (completed.size < stations.length) {
            setInstruction(ui.hud, "Pick a part to clean");
            const station = await waitForStationPick(context, ui, stations, completed);
            await runStation(context, ui, tools, station, options, completed);
        }
    }
    finally {
        ui.hud.remove();
        context.canvas.hidden = true;
        context.canvas.style.cursor = "";
        context.selectTrayItem(null);
        context.setHint(null);
    }
    return tools.mistakes;
}
;
//# sourceMappingURL=station-engine.js.map