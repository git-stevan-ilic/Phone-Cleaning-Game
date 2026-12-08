/*--Speakers----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export interface SpeakerExpressions{
    john:    "neutral" | "happy" | "thinking" | "surprised";
    loretta: "worried" | "neutral" | "happy" | "laughing";
    ray:     "neutral" | "happy";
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