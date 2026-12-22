/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export interface SpeakerExpressions{
    john:    "neutral" | "happy" | "thinking" | "surprised";
    loretta: "worried" | "neutral" | "happy" | "laughing";
    ray:     "neutral" | "happy";
    denise:  "neutral" | "happy" | "worried";
    tasha:   "neutral" | "happy" | "surprised";
    marcus:  "neutral" | "happy" | "worried";
    earl:    "neutral" | "happy" | "laughing";
}

export type SpeakerID   = keyof SpeakerExpressions;
export type SpeakerSide = "left" | "right";

export interface SpeakerInfo{
    displayName: string;
    side:        SpeakerSide;
}

/*--Dialogue----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export type DialogueLine = {
    [Speaker in SpeakerID]:{
        lineID:     string;
        speaker:    Speaker;
        expression: SpeakerExpressions[Speaker];
        text:       string;
    }
}[SpeakerID];

export type DialogueSequence = DialogueLine[];