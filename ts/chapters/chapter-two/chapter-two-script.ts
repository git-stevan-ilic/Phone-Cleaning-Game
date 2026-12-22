/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import type { SpeakerExpressions, DialogueSequence, DialogueLine, SpeakerID } from "../../types/dialogue-types.js";
import type { StationWarnings } from "../../cleaning/station-engine.js";
import type { AnswerOption } from "../../mechanics/answer-choices.js";

/*--Helpers-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function line<Speaker extends SpeakerID>(number:number, speaker:Speaker, expression:SpeakerExpressions[Speaker], text:string):DialogueLine{
    return {lineID:`ch2-${String(number).padStart(3, "0")}`, speaker:speaker, expression:expression, text:text} as DialogueLine;
};

/*--Scene 1 · The Phone Rings-----------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const phoneRingsScript:Record<string, DialogueSequence> = {
    morning: [
        line(1,  "john",   "happy",     "Morning, Greer. Flyer's still on the fridge, coffee's still hot."),
        line(2,  "john",   "surprised", "Already? Who's calling at eight in the morning?")
    ],
    denise: [
        line(3,  "denise", "worried",   "Hi, is this the phone cleaning man? Ms. Loretta gave me your number."),
        line(4,  "john",   "happy",     "That's me. John Young. What can I do for you?"),
        line(5,  "denise", "worried",   "I own a salon. Hairspray, makeup, you name it, it's on my phone. Can you fit me in this morning?")
    ],
    deniseBooked: [
        line(6,  "john",   "neutral",   "Come by at ten. I'll have it looking brand new.")
    ],
    tasha: [
        line(7,  "tasha",  "neutral",   "Hey, it's Tasha, the food truck by the market. Do you clean tablets? Mine takes all my orders and it's a greasy mess."),
        line(8,  "john",   "thinking",  "A tablet, huh? Never done one. But a screen's a screen."),
        line(9,  "tasha",  "happy",     "Can you take it at noon, before the lunch rush?")
    ],
    tashaBooked: [
        line(10, "john",   "happy",     "Noon it is. Bring it by.")
    ],
    marcus: [
        line(11, "marcus", "worried",   "Hi, sorry, I'm on my route. My charger won't stay in and I can't afford a dead phone today."),
        line(12, "john",   "neutral",   "Sounds like lint in the port. Can you swing by this afternoon?"),
        line(13, "marcus", "worried",   "Two o'clock? I'll only have a few minutes.")
    ],
    marcusBooked: [
        line(14, "john",   "neutral",   "Two o'clock. I'll be ready for you.")
    ],
    earl: [
        line(15, "earl",   "happy",     "John Young? Earl Washington, from the barbershop. Half my customers are talking about you."),
        line(16, "john",   "surprised", "Mr. Earl? The Mr. Earl who's been cutting hair in Greer forever?"),
        line(17, "earl",   "laughing",  "Forever is a strong word, son. Thirty years. Can you look at my phone after lunch?")
    ],
    earlBooked: [
        line(18, "john",   "happy",     "Three o'clock, Mr. Earl. See you then.")
    ],
    outro: [
        line(19, "john",   "thinking",  "Four jobs in one morning. I'm gonna need more supplies.")
    ]
};
export const callerRequests = {
    denise: "Wants: this morning",
    tasha:  "Wants: noon, before the lunch rush",
    marcus: "Wants: 2 o'clock, a quick stop",
    earl:   "Wants: after lunch, around 3"
};

/*--Scene 2 · Paying Ray Back-----------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const payingRayScript:Record<string, DialogueSequence> = {
    greeting: [
        line(20, "ray",  "happy",     "Well, if it isn't the phone man himself."),
        line(21, "john", "happy",     "Morning, Mr. Ray. I came to pay you back, like I said.")
    ],
    paid: [
        line(22, "ray",  "happy",     "Told you you'd get paid. Word travels fast around here."),
        line(23, "john", "surprised", "You heard already?"),
        line(24, "ray",  "neutral",   "Loretta was in here yesterday telling everybody. So what do you need today?"),
        line(25, "john", "thinking",  "Bigger everything. Gloves, cloths, alcohol and swabs. I've got four jobs lined up."),
        line(26, "ray",  "neutral",   "Same shelf. And John, read the labels. Not everything that cleans is safe for a screen.")
    ],
    paperTowels: [
        line(27, "john", "thinking",  "Paper towels? They feel soft, but they scratch a screen up over time.")
    ],
    nailPolish: [
        line(28, "john", "thinking",  "Nail polish remover. Acetone eats right through screen coatings. No way.")
    ],
    steelWool: [
        line(29, "john", "surprised", "Steel wool on a phone? Not in a million years.")
    ],
    glovesBox: [
        line(30, "john", "happy",     "A whole box of gloves. Good.")
    ],
    clothPack: [
        line(31, "john", "happy",     "A pack of microfiber cloths, one for every job.")
    ],
    ipaLarge: [
        line(32, "john", "happy",     "The big bottle of 99 percent. That'll last a while.")
    ],
    swabsBox: [
        line(33, "john", "happy",     "And a tub of swabs. That's everything.")
    ],
    checkout: [
        line(34, "ray",  "happy",     "This time you pay up front."),
        line(35, "john", "happy",     "This time I can.")
    ]
};

/*--Scene 3 · First Customer at the Door------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const firstCustomerScript:Record<string, DialogueSequence> = {
    arrival: [
        line(36, "denise", "happy",     "Hi! You must be John. I'm Denise."),
        line(37, "john",   "happy",     "Come on in, Denise. Let's see what we're working with."),
        line(38, "denise", "worried",   "Don't judge me. It's been through a lot of hairspray."),
        line(39, "john",   "thinking",  "Hairspray leaves a sticky film. Makeup gets into the edges. And the case is covered.")
    ],
    reminder: [
        line(40, "john",   "neutral",   "Remember: alcohol on the cloth, never on the phone.")
    ],
    done: [
        line(41, "john",   "happy",     "All done. Take a look."),
        line(42, "denise", "happy",     "Is that my phone? It looks like I just bought it!"),
        line(43, "denise", "happy",     "Here's forty, and twenty more for being so fast. I'm sending all my clients your way."),
        line(44, "john",   "surprised", "Twenty extra? Thank you, Denise!")
    ]
};

/*--Scene 4 · The First Tablet----------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const firstTabletScript:Record<string, DialogueSequence> = {
    intro: [
        line(45, "tasha", "neutral",   "Here it is. Every order, every greasy finger, all day long."),
        line(46, "john",  "thinking",  "Bigger screen, bigger job. Same rules, though."),
        line(47, "tasha", "surprised", "You're going to clean all of that in one lunch break?"),
        line(48, "john",  "happy",     "Watch me.")
    ],
    caseTip: [
        line(49, "john",  "thinking",  "Tablet cases have more corners for grease to hide in. Take your time.")
    ],
    done: [
        line(50, "john",  "happy",     "Done. Fryer grease never stood a chance."),
        line(51, "tasha", "surprised", "I can actually see the screen! My orders are going to fly."),
        line(52, "tasha", "happy",     "Twenty dollars, and come by the truck at the market Saturday. Lunch is on me."),
        line(53, "john",  "happy",     "I'll be there.")
    ]
};

/*--Scene 5 · Rush Hour-----------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const rushHourScript:Record<string, DialogueSequence> = {
    marcusIntro: [
        line(54, "marcus", "worried",   "I've got about ten minutes before my next stop. Can you do it?"),
        line(55, "john",   "neutral",   "Hand it over. Lint in the port, I'm guessing.")
    ],
    marcusDone: [
        line(56, "john",   "happy",     "There you go. Plug it in."),
        line(57, "marcus", "happy",     "It clicks in! You just saved my whole day. Here's forty, keep ten for the hurry."),
        line(58, "john",   "happy",     "Drive safe, Marcus.")
    ],
    earlIntro: [
        line(59, "earl",   "happy",     "Afternoon, John. I hear you're the man to see."),
        line(60, "john",   "happy",     "Mr. Earl, come on in."),
        line(61, "earl",   "neutral",   "Leather case, thirty years of barbershop hands. Do your worst.")
    ],
    earlDone: [
        line(62, "earl",   "laughing",  "Well, look at that. Shines like a fresh fade."),
        line(63, "earl",   "happy",     "Forty for the job, thirty for the show. And bring me some flyers. My shop's the best bulletin board in town."),
        line(64, "john",   "surprised", "Mr. Earl, that's too much."),
        line(65, "earl",   "laughing",  "Son, at my age I know a good business when I see one.")
    ]
};

/*--Scene 6 · Around Town---------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const aroundTownScript:Record<string, DialogueSequence> = {
    street: [
        line(66, "john", "happy",    "Earl's shop first. If the barbershop knows, the whole town knows.")
    ],
    board: [
        line(67, "earl", "happy",    "There he is. Put your flyer right up front on that board.")
    ],
    quizIntro: [
        line(68, "earl", "neutral",  "Now my customers have questions. Let's see if you know your stuff.")
    ],
    questionShirt: [
        line(69, "earl", "neutral",  "Can I just wipe my screen on my shirt?")
    ],
    answerShirt: [
        line(70, "john", "neutral",  "A microfiber cloth is better. Shirts can scratch, and they just move the grease around.")
    ],
    questionSpray: [
        line(71, "earl", "neutral",  "How about spraying cleaner right on the phone?")
    ],
    answerSpray: [
        line(72, "john", "thinking", "Never. Spray the cloth, not the phone. Liquid gets into the openings.")
    ],
    questionCharger: [
        line(73, "earl", "neutral",  "My charger keeps falling out. Do I need a new phone?")
    ],
    answerCharger: [
        line(74, "john", "happy",    "Probably not. It's usually lint in the port. A wooden toothpick, nice and gentle.")
    ],
    tryAgain: [
        line(75, "earl", "neutral",  "Hmm. That's not what I'd tell my customers. Try again.")
    ],
    outro: [
        line(76, "earl", "laughing", "He knows his stuff, y'all! Call the number on that flyer.")
    ]
};
export const quizAnswers:Record<string, AnswerOption[]> = {
    shirt: [
        {text:"Use a microfiber cloth",       isCorrect:true},
        {text:"Sure, any cloth works",        isCorrect:false},
        {text:"Only if it's a clean shirt",   isCorrect:false}
    ],
    spray: [
        {text:"Never, spray the cloth",       isCorrect:true},
        {text:"A quick spray is fine",        isCorrect:false},
        {text:"Only on the back",             isCorrect:false}
    ],
    charger: [
        {text:"It's probably lint in the port", isCorrect:true},
        {text:"Yes, the port is broken",        isCorrect:false},
        {text:"Dig it out with a paper clip",   isCorrect:false}
    ]
};

/*--Scene 7 · You're the Phone Guy------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const phoneGuyScript:Record<string, DialogueSequence> = {
    arrival: [
        line(77, "john",   "happy",     "Saturday market. Tasha said lunch is on her.")
    ],
    truck: [
        line(78, "tasha",  "happy",     "John! Everybody, this is the guy who cleaned my tablet!"),
        line(79, "denise", "happy",     "John! Half my salon already called you, right?"),
        line(80, "john",   "surprised", "Denise? Tasha? You two know each other?"),
        line(81, "tasha",  "happy",     "Everybody knows everybody in Greer. And everybody's talking about you.")
    ],
    flowerStall: [
        line(82, "john",   "happy",     "Morning! Phone deep clean, forty dollars. Number's right here.")
    ],
    produceStall: [
        line(83, "john",   "happy",     "If your phone's been in the garden as much as you have, give me a call.")
    ],
    honeyStall: [
        line(84, "john",   "happy",     "Sticky phone? Honey or sweet tea, I've seen it all.")
    ],
    outro: [
        line(85, "denise", "happy",     "You hear that? Everybody's calling you the phone guy now."),
        line(86, "john",   "thinking",  "The phone guy. I like the sound of that.")
    ]
};

/*--Scene 8 · Counting the Day----------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const countingDayScript:Record<string, DialogueSequence> = {
    intro: [
        line(87, "john",    "thinking", "What a day. Let's see how we did.")
    ],
    total: [
        line(88, "john",    "surprised", "Two hundred dollars. In one day.")
    ],
    system: [
        line(89, "john",    "thinking", "If this keeps up, I need a system. Dirty phones in one bin, clean and ready in the other.")
    ],
    loretta: [
        line(90, "loretta", "happy",    "I brought you a plate. Figured you've been too busy to eat."),
        line(91, "john",    "happy",    "Ms. Loretta, you're the reason I'm this busy."),
        line(92, "loretta", "laughing", "I know! Now look at this kitchen. You can't run a business out of here forever."),
        line(93, "john",    "thinking", "You're right. I need a real shop."),
        line(94, "loretta", "happy",    "There's an empty storefront on Poinsett Street. Just saying."),
        line(95, "john",    "happy",    "Poinsett Street, huh? Let's go take a look tomorrow.")
    ]
};
export const earningsRows = [
    {customer:"Denise", job:"Phone + tip",  amount:60},
    {customer:"Tasha",  job:"Tablet",       amount:20},
    {customer:"Marcus", job:"Phone + tip",  amount:50},
    {customer:"Earl",   job:"Phone + tip",  amount:70}
];

/*--Warnings----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const stationWarnings:StationWarnings = {
    spray:     "Not straight on the phone! Put it on the cloth first.",
    pressure:  "Easy! Too much pressure can bend the pins in there.",
    wrongTool: "That's not the right tool for this spot."
};