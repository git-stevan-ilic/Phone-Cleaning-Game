/*--Progress----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export interface ChapterProgress{
    chapterID:        number;
    isComplete:       boolean;
    resumeSceneIndex: number | null;
}

/*--Settings----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export interface MusicSettings{
    songID:   number;
    volume:   number;
    isPaused: boolean;
}

/*--Save Data---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export interface SaveData{
    saveVersion: number;
    money:       number;
    chapters:    ChapterProgress[];
    music:       MusicSettings;
}