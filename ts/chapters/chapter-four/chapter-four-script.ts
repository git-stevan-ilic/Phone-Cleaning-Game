/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import type { SpeakerExpressions, DialogueSequence, DialogueLine, SpeakerID } from "../../types/dialogue-types.js";
import type { StationWarnings } from "../../cleaning/station-engine.js";
import type { AnswerOption } from "../../mechanics/answer-choices.js";

/*--Helpers-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function line<Speaker extends SpeakerID>(number:number, speaker:Speaker, expression:SpeakerExpressions[Speaker], text:string):DialogueLine{
    return {lineID:`ch4-${String(number).padStart(3, "0")}`, speaker:speaker, expression:expression, text:text} as DialogueLine;
};

/*--Scene 1 · The Line Out the Door-----------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const lineScript:Record<string, DialogueSequence> = {
    opening: [
        line(1,  "andre",  "surprised", "Boss, look outside. There's a line down Poinsett Street."),
        line(2,  "john",   "surprised", "A line? It's not even nine o'clock."),
        line(3,  "john",   "happy",     "Alright, Andre. Let's take them in order. Who's in the biggest hurry?")
    ],
    marcus: [
        line(4,  "marcus", "worried",   "John! My route starts in twenty minutes and my screen's a mess.")
    ],
    tasha: [
        line(5,  "tasha",  "neutral",   "I need the tablet back before the lunch rush, if you can.")
    ],
    earl: [
        line(6,  "earl",   "happy",     "No rush on mine, son. I'll pick it up after my last haircut.")
    ],
    ordered: [
        line(7,  "john",   "thinking",  "Marcus first, then Tasha, then Mr. Earl. Andre, bin them in that order."),
        line(8,  "andre",  "happy",     "Dirty bin, in order. Got it.")
    ],
    marcusDone: [
        line(9,  "marcus", "happy",     "Twenty minutes to spare. You're the best, John."),
        line(10, "john",   "happy",     "Go on, your route's waiting.")
    ]
};
export const priorityRequests = {
    marcus: "Route starts in 20 minutes",
    tasha:  "Before the lunch rush",
    earl:   "After his last haircut"
};

/*--Scene 2 · Training Andre------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const trainingScript:Record<string, DialogueSequence> = {
    intro: [
        line(11, "andre", "neutral",  "Can I take Tasha's tablet, boss? I've been watching you all week."),
        line(12, "john",  "happy",    "Go ahead. I'll watch. Speak up if you're unsure."),
        line(13, "john",  "thinking", "Hold on. Watch what he's about to do.")
    ],
    spray: [
        line(14, "andre", "neutral",  "A quick spray of alcohol right on the screen should do it.")
    ],
    answerSpray: [
        line(15, "john",  "neutral",  "Stop. Alcohol goes on the cloth, never on the screen.")
    ],
    pin: [
        line(16, "andre", "neutral",  "This port's packed. I'll use a metal pin to dig it out faster.")
    ],
    answerPin: [
        line(17, "john",  "thinking", "No metal. A wooden toothpick, slow and gentle. Metal scratches the contacts.")
    ],
    damp: [
        line(18, "andre", "neutral",  "The case is still a little damp, but I'll put it back on.")
    ],
    answerDamp: [
        line(19, "john",  "neutral",  "Wait till it's completely dry. Trapped moisture is the enemy.")
    ],
    tryAgain: [
        line(20, "john",  "thinking", "Hmm. Look again. What's the real problem?")
    ],
    learned: [
        line(21, "andre", "happy",    "Cloth, toothpick, dry. I've got it now."),
        line(22, "john",  "happy",    "That's how I learned it, one mistake at a time. Now finish Tasha's tablet.")
    ],
    tashaDone: [
        line(23, "tasha", "happy",    "Andre did this? It's perfect. You've got a good one, John.")
    ]
};
export const trainingAnswers:Record<string, AnswerOption[]> = {
    spray: [
        {text:"He's spraying the screen",          isCorrect:true},
        {text:"He's using too little alcohol",     isCorrect:false},
        {text:"Nothing, that's fine",              isCorrect:false}
    ],
    pin: [
        {text:"Metal can scratch the contacts",    isCorrect:true},
        {text:"The pin is too short",              isCorrect:false},
        {text:"Nothing, that's faster",            isCorrect:false}
    ],
    damp: [
        {text:"The case must be fully dry",        isCorrect:true},
        {text:"The case is the wrong color",       isCorrect:false},
        {text:"Nothing, it'll dry on the phone",   isCorrect:false}
    ]
};

/*--Scene 3 · The Phone Nobody Could Fix------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const nobodyScript:Record<string, DialogueSequence> = {
    intro: [
        line(24, "renee", "worried",   "Is this the Sparkling Phone King? I drove all the way from Spartanburg."),
        line(25, "john",  "surprised", "The what? I mean, yes ma'am. What can I do for you?"),
        line(26, "renee", "worried",   "Another shop said my phone was too far gone. Sticky, cloudy camera, speaker barely works. I'm a nurse, I need it."),
        line(27, "john",  "thinking",  "Too far gone? Let me be the judge of that."),
        line(28, "andre", "surprised", "Boss, I've never seen a camera this cloudy."),
        line(29, "john",  "neutral",   "It's not broken. It's buried. Every part, one at a time.")
    ],
    cleared: [
        line(30, "john",  "thinking",  "Camera's clear. Speaker's clear. Port's clear.")
    ],
    done: [
        line(31, "john",  "happy",     "Here you go, Ms. Coleman. Good as new."),
        line(32, "renee", "happy",     "I can hear it ring! And the camera is crystal clear!"),
        line(33, "renee", "happy",     "I'm telling every nurse at my hospital about you."),
        line(34, "john",  "happy",     "Drive safe. And tell that other shop not to give up so easy.")
    ]
};

/*--Scene 4 · The Big Order-------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const bigOrderScript:Record<string, DialogueSequence> = {
    intro: [
        line(35, "mike",  "happy",     "John! Told you I'd send the guys. I brought the whole garage."),
        line(36, "john",  "surprised", "That's a whole box of phones!"),
        line(37, "mike",  "neutral",   "Eight mechanics, eight greasy phones. Can you have them done by closing?"),
        line(38, "john",  "thinking",  "Andre, you take screens. I'll take ports and cases. Let's move.")
    ],
    halfway: [
        line(39, "andre", "happy",     "Halfway there, boss!"),
        line(40, "john",  "happy",     "Keep it steady. Fast is good. Clean is better.")
    ],
    done: [
        line(41, "mike",  "happy",     "Eight phones, all shining. Every one of the guys owes you a thank-you."),
        line(42, "mike",  "happy",     "I'm hanging your flyer by the register. Biggest spot in the shop.")
    ]
};

/*--Scene 5 · The Beach Phone-----------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const beachScript:Record<string, DialogueSequence> = {
    intro: [
        line(43, "denise", "worried",   "John, please tell me you can save this. Myrtle Beach. The phone fell in the sand."),
        line(44, "john",   "thinking",  "Sand. That's the worst. It hides in every hole, and it scratches if you push it."),
        line(45, "andre",  "surprised", "So we can't just wipe it?"),
        line(46, "john",   "neutral",   "Wiping grinds it into the screen. Brush it out first. Light hands only.")
    ],
    easy: [
        line(47, "john",   "thinking",  "Easy now. Let the brush do the work.")
    ],
    done: [
        line(48, "john",   "happy",     "Not one grain left."),
        line(49, "denise", "happy",     "You really are the Sparkling Phone King. My whole salon calls you that."),
        line(50, "john",   "surprised", "Your whole salon?"),
        line(51, "denise", "happy",     "And half of Greer. Get used to it.")
    ]
};

/*--Scene 6 · Festival Booth------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const boothScript:Record<string, DialogueSequence> = {
    intro: [
        line(52, "john",    "happy",     "The Greer festival. Our first booth."),
        line(53, "andre",   "happy",     "We've got cloths, swabs, alcohol, and a line already, boss.")
    ],
    loretta: [
        line(54, "loretta", "happy",     "Look at you, with a booth! Clean my phone like it's your first one."),
        line(55, "john",    "happy",     "For you, Ms. Loretta, always.")
    ],
    ray: [
        line(56, "ray",     "happy",     "Figured I'd see what all the fuss is about. Make it shine.")
    ],
    walter: [
        line(57, "walter",  "happy",     "My tenant has a booth. I had to see it. My phone's seen better days."),
        line(58, "john",    "happy",     "Mr. Briggs! Have a seat. This one's on the house.")
    ],
    paper: [
        line(59, "andre",   "surprised", "Boss, someone from the paper is asking for you.")
    ]
};

/*--Scene 7 · The Newspaper Visit-------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const newspaperScript:Record<string, DialogueSequence> = {
    intro: [
        line(60, "grace", "neutral",   "Grace Holloway, from the Greer paper. Everyone I talk to mentions you."),
        line(61, "john",  "surprised", "The paper? Me?"),
        line(62, "grace", "happy",     "Mind if I watch you do a full deep clean? Readers want to know the secret."),
        line(63, "john",  "happy",     "No secret. Just care. Watch.")
    ],
    toothpick: [
        line(64, "grace", "neutral",   "Why the toothpick? Why not something faster?"),
        line(65, "john",  "thinking",  "Faster isn't better. A toothpick won't scratch the pins. I'd rather take a minute than hurt a phone.")
    ],
    spray: [
        line(66, "grace", "neutral",   "And no spray on the phone itself?"),
        line(67, "john",  "neutral",   "Never. Liquid gets inside. A little alcohol on the cloth does it right.")
    ],
    done: [
        line(68, "grace", "surprised", "That's spotless. I've never seen my phone like this."),
        line(69, "grace", "happy",     "Front page, John. Saturday edition."),
        line(70, "andre", "surprised", "Front page, boss!")
    ]
};

/*--Scene 8 · The Sparkling Phone King--------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const crownScript:Record<string, DialogueSequence> = {
    intro: [
        line(71, "john",    "thinking",  "Saturday. Let's see what she wrote.")
    ],
    headline: [
        line(72, "grace",   "happy",     "\"Greer's Sparkling Phone King: One Clean Phone at a Time.\""),
        line(73, "andre",   "happy",     "That's you, boss! Front page!")
    ],
    stage: [
        line(74, "earl",    "happy",     "Come on up here, son. The whole town's waiting.")
    ],
    crown: [
        line(75, "loretta", "happy",     "Hold still, baby. Every king needs a crown."),
        line(76, "john",    "surprised", "Ms. Loretta, a crown?"),
        line(77, "loretta", "laughing",  "Paper, but it fits!")
    ],
    speech: [
        line(78, "ray",     "happy",     "From the man who forgot his wallet to the king of Greer."),
        line(79, "tasha",   "happy",     "Speech! Speech!"),
        line(80, "john",    "happy",     "Not long ago, I cleaned one phone for my neighbor."),
        line(81, "john",    "thinking",  "I didn't know it would turn into all this."),
        line(82, "john",    "happy",     "Mr. Ray, Mr. Earl, Mr. Briggs, Andre, every one of you who brought me a phone. Thank you."),
        line(83, "john",    "happy",     "I'm just trying to do right by the town and get every phone sparkling clean.")
    ],
    finale: [
        line(84, "earl",    "laughing",  "Long live the Sparkling Phone King!"),
        line(85, "denise",  "happy",     "Now can you look at my phone? I dropped it in the punch bowl."),
        line(86, "john",    "happy",     "Of course I can. Andre, grab the cloths.")
    ]
};

/*--Warnings----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const stationWarnings:StationWarnings = {
    spray:     "Not straight on the phone! Put it on the cloth first.",
    pressure:  "Easy! Sand scratches if you press too hard.",
    wrongTool: "That's not the right tool for this spot."
};