/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import type { ChapterInfo, Difficulty } from "./types/chapter-types.js";
import { isChapterComplete } from "./game-state.js";

export const difficultyLabels:Record<Difficulty, string> = {
    easy:   "Easy",
    mild:   "Mild",
    medium: "Medium",
    hard:   "Hard"
};
export const chapters:ChapterInfo[] = [
    {
        chapterID:   1,
        title:       "The First Phone",
        description: "Clean John's very first phone for a neighbor. Learn the basics of deep cleaning.",
        difficulty:  "easy",
        rewardMoney: 100,
        cardImage:   "assets/images/chapter-cards/chapter-01-card.webp",
        isFeatured:  true,
        isPlayable:  true
    },
        {
        chapterID:   2,
        title:       "Word Spreads in Greer",
        description: "Help more locals as word spreads. Take on multiple phone & tablet cleanings.",
        difficulty:  "medium",
        rewardMoney: 200,
        cardImage:   "assets/images/chapter-cards/chapter-02-card.webp",
        isFeatured:  true,
        isPlayable:  true
    },
        {
        chapterID:   3,
        title:       "The Shop on Poinsett Street",
        description: "Lease and open the first shop. Hire staff, upgrade tools, serve more customers.",
        difficulty:  "mild",
        rewardMoney: 400,
        cardImage:   "assets/images/chapter-cards/chapter-03-card.webp",
        isFeatured:  true,
        isPlayable:  true
    },
    {
        chapterID:   4,
        title:       "The Sparkling Phone King",
        description: "Become Greer's most trusted phone cleaner. Master deep cleans and earn your crown.",
        difficulty:  "hard",
        rewardMoney: 500,
        cardImage:   "assets/images/chapter-cards/chapter-04-card.webp",
        isFeatured:  true,
        isPlayable:  false
    },
    lockedChapter(5,  "The Come Up",                                              "easy", 10000),
    lockedChapter(6,  "The Visionary",                                            "easy", 700),
    lockedChapter(7,  "The Man With the Phone",                                   "easy", 10000),
    lockedChapter(8,  "The Gifted Man",                                           "easy", 800),
    lockedChapter(9,  "The Lost Phone",                                           "mild", 10000),
    lockedChapter(10, "The Phone Consultation",                                   "mild", 10000),
    lockedChapter(11, "The Boy Lost His Phone",                                   "mild", 10000),
    lockedChapter(12, "The Dirtiest Phone",                                       "mild", 10000),
    lockedChapter(13, "The Birthday Phone",                                       "mild", 10000),
    lockedChapter(14, "The Wish",                                                 "mild", 10000),
    lockedChapter(15, "The Bad Data",                                             "hard", 10000),
    lockedChapter(16, "The Lost Tablet",                                          "hard", 10000),
    lockedChapter(17, "The Dirtiest Tablet",                                      "hard", 10000),
    lockedChapter(18, "The Lost Phone Case",                                      "hard", 10000),
    lockedChapter(19, "The People's Champ",                                       "hard", 10000),
    lockedChapter(20, "The Lost Phone Charger",                                   "hard", 10000),
    lockedChapter(21, "The Phone That Got Dropped",                               "hard", 10000),
    lockedChapter(22, "The Tablet That Couldn't Get Replaced",                    "hard", 10000),
    lockedChapter(23, "The Phone That Couldn't Be Replaced",                      "hard", 10000),
    lockedChapter(24, "The Unbreakable Phone",                                    "hard", 10000),
    lockedChapter(25, "The Horrible Phone",                                       "hard", 10000),
    lockedChapter(26, "The Car That Couldn't Go Through",                         "hard", 10000),
    lockedChapter(27, "The Dog That Ate the Phone",                               "hard", 10000),
    lockedChapter(28, "The Boy That Couldn't Get His Phone On",                   "hard", 10000),
    lockedChapter(29, "The Girl That Couldn't Get Her Pictures Back on the Phone", "hard", 10000),
    lockedChapter(30, "The Phone That Almost Killed People",                      "hard", 10000),
    lockedChapter(31, "The Phone That Couldn't Stop Blinking",                    "easy", 10000),
    lockedChapter(32, "The Phone and Tablet That Gave Everybody Wishes in Greer", "easy", 10000),
    lockedChapter(33, "The New Phone",                                            "easy", 10000),
    lockedChapter(34, "The Missing Numbers",                                      "easy", 10000),
    lockedChapter(35, "The Old Phone",                                            "easy", 10000),
    lockedChapter(36, "The Broken Screen",                                        "easy", 10000),
    lockedChapter(37, "The Ghost Phone",                                          "easy", 10000),
    lockedChapter(38, "The Owner Sickness",                                       "hard", 10000),
    lockedChapter(39, "The Legend Is Gone",                                       "hard", 39000)
];

/*--Helpers-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function lockedChapter(chapterID:number, title:string, difficulty:Difficulty, rewardMoney:number):ChapterInfo{
    return {
        chapterID:   chapterID,
        title:       title,
        description: null,
        difficulty:  difficulty,
        rewardMoney: rewardMoney,
        cardImage:   null,
        isFeatured:  false,
        isPlayable:  false
    };
};
export function getChapter(chapterID:number):ChapterInfo | null{
    const chapter = chapters.find((item)=>item.chapterID === chapterID);
    if(!chapter) return null;
    return chapter;
};
export function isChapterUnlocked(chapterID:number):boolean{
    const chapter = getChapter(chapterID);
    if(!chapter || !chapter.isPlayable) return false;
    if(chapterID === 1) return true;
    return isChapterComplete(chapterID - 1);
};
export function getLockLabel(chapterID:number):string{
    const chapter = getChapter(chapterID);
    if(!chapter || !chapter.isPlayable) return "Coming Soon";
    return `Complete Chapter ${chapterID - 1}`;
};