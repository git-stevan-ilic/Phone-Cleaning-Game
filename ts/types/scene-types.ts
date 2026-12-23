import type { SpeakerExpressions, DialogueSequence, SpeakerID } from "./dialogue-types.js";

/*--Placement---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export interface ScenePosition{
    x:      number;
    y:      number;
    width:  number;
    height: number;
}

/*--Objectives--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export interface ObjectiveDefinition{
    objectiveID: string;
    text:        string;
    total:       number | null;
}

/*--Items-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export interface TrayItem{
    itemID: string;
    label:  string;
    image:  string;
}

/*--Scene Context-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export type HintAction = ()=>void;
export interface SceneContext{
    signal:            AbortSignal;
    sceneRoot:         HTMLElement;
    sceneLayer:        HTMLElement;
    canvas:            HTMLCanvasElement;
    setBackground:     (image:string)=>Promise<void>;
    playDialogue:      (sequence:DialogueSequence)=>Promise<void>;
    setObjectives:     (objectives:ObjectiveDefinition[])=>void;
    updateObjective:   (objectiveID:string, current:number)=>void;
    completeObjective: (objectiveID:string)=>void;
    setHint:           (action:HintAction | null)=>void;
    addHotspot:        (hotspotID:string, label:string, position:ScenePosition)=>HTMLButtonElement;
    addItem:           (itemID:string, image:string, position:ScenePosition)=>HTMLImageElement;
    addCharacter:      <Speaker extends SpeakerID>(speaker:Speaker, expression:SpeakerExpressions[Speaker], x:number)=>HTMLImageElement;
    waitForClick:      (element:HTMLElement)=>Promise<void>;
    showTray:          (items:TrayItem[], collectedIDs:string[])=>void;
    collectTrayItem:   (itemID:string)=>void;
    selectTrayItem:    (itemID:string | null)=>void;
    onTraySelect:      (handler:(itemID:string)=>void)=>void;
    hideTray:          ()=>void;
    showToast:         (text:string)=>void;
    wait:              (ms:number)=>Promise<void>;
}

/*--Scenes & Chapters-------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export interface Scene{
    sceneID:    string;
    title:      string;
    background: string;
    run:        (context:SceneContext)=>Promise<void>;
}
export interface ChapterDefinition{
    chapterID:   number;
    scenes:      Scene[];
    assets:      string[];
    hintDelay:   number;
    voiceScenes: number[];
}