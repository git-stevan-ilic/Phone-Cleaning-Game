/*--Chapter Types-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export type Difficulty = "easy" | "mild" | "medium" | "hard";

export interface ChapterInfo{
    chapterID:   number;
    title:       string;
    description: string | null;
    difficulty:  Difficulty;
    rewardMoney: number;
    cardImage:   string | null;
    isFeatured:  boolean;
    isPlayable:  boolean;
}