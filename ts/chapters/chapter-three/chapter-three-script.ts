/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import type { SpeakerExpressions, DialogueSequence, DialogueLine, SpeakerID } from "../../types/dialogue-types.js";
import type { StationWarnings } from "../../cleaning/station-engine.js";
import type { AnswerOption } from "../../mechanics/answer-choices.js";

/*--Helpers-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function line<Speaker extends SpeakerID>(number:number, speaker:Speaker, expression:SpeakerExpressions[Speaker], text:string):DialogueLine{
    return {lineID:`ch3-${String(number).padStart(3, "0")}`, speaker:speaker, expression:expression, text:text} as DialogueLine;
};

/*--Scene 1 · The Empty Storefront------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const storefrontScript:Record<string, DialogueSequence> = {
    arrival: [
        line(1,  "john",   "thinking",  "Poinsett Street. Ms. Loretta said there was an empty storefront around here."),
        line(2,  "john",   "surprised", "There it is. \"For Lease.\" Somebody's waiting by the door.")
    ],
    walter: [
        line(3,  "walter", "neutral",   "You must be John Young. Walter Briggs. I own this building."),
        line(4,  "john",   "happy",     "Nice to meet you, Mr. Briggs. Ms. Loretta sent me."),
        line(5,  "walter", "happy",     "Loretta's been talking about you for a week. Come on, I'll show you inside.")
    ],
    counter: [
        line(6,  "john",   "thinking",  "Good counter. Dusty, but solid. Customers can drop phones off right here.")
    ],
    light: [
        line(7,  "john",   "thinking",  "That light's flickering. I need good light to see every speck.")
    ],
    shelves: [
        line(8,  "john",   "neutral",   "Empty shelves. Perfect for supplies, and bins for dirty and clean phones.")
    ],
    questionsIntro: [
        line(9,  "walter", "neutral",   "It needs work. Before I hand over a key, I have a few questions.")
    ],
    questionPlan: [
        line(10, "walter", "neutral",   "What exactly are you planning to do with my building?")
    ],
    answerPlan: [
        line(11, "john",   "happy",     "Clean phones and tablets, the right way. Deep cleans, done by hand, while folks wait or drop off.")
    ],
    questionClean: [
        line(12, "walter", "neutral",   "And who keeps the place looking nice?")
    ],
    answerClean: [
        line(13, "john",   "thinking",  "Me. A clean shop for a cleaning business. Anything less wouldn't make sense.")
    ],
    tryAgain: [
        line(14, "walter", "neutral",   "Hmm. Try that again, son.")
    ],
    key: [
        line(15, "walter", "happy",     "Good answers. The place is yours. Here's your key."),
        line(16, "john",   "happy",     "My own shop. On Poinsett Street.")
    ]
};
export const walterAnswers:Record<string, AnswerOption[]> = {
    plan: [
        {text:"Clean phones and tablets, the right way",   isCorrect:true},
        {text:"Something with phones, I'll figure it out", isCorrect:false},
        {text:"Sell used phones",                          isCorrect:false}
    ],
    clean: [
        {text:"I will, every day",                         isCorrect:true},
        {text:"The customers can tidy up",                 isCorrect:false},
        {text:"It doesn't really matter",                  isCorrect:false}
    ]
};

/*--Scene 2 · Fixing It Up--------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const fixingUpScript:Record<string, DialogueSequence> = {
    intro: [
        line(17, "john",    "thinking", "First, this place needs a cleaning of its own.")
    ],
    swept: [
        line(18, "john",    "happy",    "Better. Now let's make it look like a real shop.")
    ],
    shelf: [
        line(19, "john",    "neutral",  "Supplies on the shelf where I can reach them.")
    ],
    bins: [
        line(20, "john",    "neutral",  "Dirty phones on the left, clean and ready on the right. Same system as my kitchen.")
    ],
    board: [
        line(21, "john",    "happy",    "Services board by the door. Phone deep clean forty, tablet twenty.")
    ],
    signIntro: [
        line(22, "john",    "thinking", "Last thing. The sign.")
    ],
    sign: [
        line(23, "john",    "happy",    "John Young's Deep Cell Phone Cleaning Company. Greer, South Carolina.")
    ],
    loretta: [
        line(24, "loretta", "happy",    "Well, look at this! I walked by and had to come in."),
        line(25, "john",    "happy",    "Ms. Loretta! None of this happens without you."),
        line(26, "loretta", "laughing", "I know. Now go get some proper tools. A shop like this deserves them.")
    ]
};

/*--Scene 3 · Ray's Big Order-----------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const bigOrderScript:Record<string, DialogueSequence> = {
    greeting: [
        line(27, "ray",  "happy",     "If it isn't the man with a storefront. Word's out, John."),
        line(28, "john", "happy",     "Mr. Ray, I need real shop tools this time. But I've got a budget."),
        line(29, "ray",  "neutral",   "Then spend it on what does the job. Fancy doesn't clean phones.")
    ],
    magnifierLamp: [
        line(30, "john", "happy",     "A lighted magnifier. Now I can see every speck.")
    ],
    workMat: [
        line(31, "john", "happy",     "A silicone work mat. Soft, anti-static, nothing slides off.")
    ],
    brushKit: [
        line(32, "john", "happy",     "A precision brush kit. A brush for every port and grille.")
    ],
    uvBox: [
        line(33, "john", "thinking",  "A UV sanitizer box. Kills germs without a drop of liquid.")
    ],
    airCompressor: [
        line(34, "john", "thinking",  "A shop air compressor? Too much pressure. It can push dirt deeper and damage the speakers.")
    ],
    heatGun: [
        line(35, "john", "surprised", "A heat gun? Heat and phones don't mix. That's how screens get ruined.")
    ],
    checkout: [
        line(36, "ray",  "happy",     "Every dollar spent right. You're learning, John."),
        line(37, "john", "happy",     "Learned it from you, Mr. Ray.")
    ]
};

/*--Scene 4 · Hiring Help---------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const hiringScript:Record<string, DialogueSequence> = {
    intro: [
        line(38, "john",  "thinking",  "If this keeps up, I can't do it all alone. Time to hire some help.")
    ],
    kyle: [
        line(39, "kyle",  "happy",     "Hey! Kyle. I've been fixing my own phones for years. I'm basically an expert."),
        line(40, "john",  "neutral",   "Good to meet you, Kyle. How would you clean a sticky screen?"),
        line(41, "kyle",  "happy",     "Spray some window cleaner on it. Works on my car, works on a phone."),
        line(42, "john",  "thinking",  "Hmm. Thanks, Kyle. I'll be in touch.")
    ],
    andre: [
        line(43, "andre", "neutral",   "Hi, I'm Andre. I'm studying electronics at the community college."),
        line(44, "john",  "neutral",   "Nice to meet you, Andre. Same question. How would you clean a sticky screen?"),
        line(45, "andre", "neutral",   "Power it off, then a microfiber cloth with a little isopropyl. Never spray the phone."),
        line(46, "john",  "surprised", "That's exactly right."),
        line(47, "andre", "happy",     "And I'd ask before I touched anything I wasn't sure about.")
    ],
    wrongHire: [
        line(48, "john",  "thinking",  "Window cleaner on a screen? No. Let me think about that again.")
    ],
    hired: [
        line(49, "john",  "happy",     "Andre, you're hired. Welcome to the shop."),
        line(50, "andre", "surprised", "Really? Thank you, Mr. Young! When do I start?"),
        line(51, "john",  "happy",     "Tomorrow. Grand opening.")
    ]
};
export const hireChoices:AnswerOption[] = [
    {text:"Hire Andre", isCorrect:true},
    {text:"Hire Kyle",  isCorrect:false}
];

/*--Scene 5 · Grand Opening-------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const grandOpeningScript:Record<string, DialogueSequence> = {
    intro: [
        line(52, "john",    "happy",    "Doors open. Here we go."),
        line(53, "andre",   "neutral",  "Where do you want me, boss?"),
        line(54, "john",    "thinking", "Easy jobs to you, tricky ones to me. You'll learn fast.")
    ],
    loretta: [
        line(55, "loretta", "happy",    "First customer! My case could use a wipe, baby.")
    ],
    denise: [
        line(56, "denise",  "happy",    "Just a screen polish today. I have clients at noon.")
    ],
    earl: [
        line(57, "earl",    "neutral",  "Leather case again. Thirty-one years of barbershop hands now.")
    ],
    tasha: [
        line(58, "tasha",   "neutral",  "The tablet port's acting up. Crumbs, I think.")
    ],
    assigned: [
        line(59, "john",    "happy",    "Andre, take Ms. Loretta and Denise. I've got Earl and Tasha."),
        line(60, "andre",   "happy",    "On it!")
    ],
    earlDone: [
        line(61, "earl",    "laughing", "Still shining like a fresh fade. Proud of you, son.")
    ],
    tashaDone: [
        line(62, "tasha",   "happy",    "You opened a real shop! The truck crew is coming by next week.")
    ]
};
export const jobRequests = {
    loretta: "Case wipe",
    denise:  "Screen polish",
    earl:    "Leather case deep clean",
    tasha:   "Tablet port, crumbs"
};

/*--Scene 6 · Behind the Counter--------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const counterScript:Record<string, DialogueSequence> = {
    marcus: [
        line(63, "marcus", "happy",     "Hey, John! Saw your sign on my route. Can I drop this off and grab it after my shift?"),
        line(64, "john",   "happy",     "That's what the bins are for. Leave it with me.")
    ],
    dirtyBin: [
        line(65, "john",   "neutral",   "Into the dirty bin. Nothing gets mixed up.")
    ],
    cleanBin: [
        line(66, "john",   "happy",     "Clean and ready. Into the other bin.")
    ],
    handBack: [
        line(67, "marcus", "happy",     "Wow. I'm telling everyone on my route."),
        line(68, "andre",  "surprised", "Boss, that's a system. You could run ten phones at once like this."),
        line(69, "john",   "happy",     "That's the idea, Andre.")
    ]
};

/*--Scene 7 · The Toughest Phone Yet----------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const toughestScript:Record<string, DialogueSequence> = {
    intro: [
        line(70, "mike",  "worried",   "You the phone guy? Name's Mike. I run the garage on Main. My phone fell in an oil pan."),
        line(71, "john",  "surprised", "In an oil pan? Let me see that."),
        line(72, "andre", "surprised", "Whoa. I didn't know phones came in black."),
        line(73, "mike",  "worried",   "It's supposed to be white."),
        line(74, "john",  "thinking",  "Oil on the screen, grease in the port, gunk in every seam. This is a job for the new tools.")
    ],
    magnifier: [
        line(75, "john",  "thinking",  "Under the magnifier. One more pass.")
    ],
    done: [
        line(76, "john",  "happy",     "Done. Take a look."),
        line(77, "mike",  "happy",     "It's white! I forgot it was white!"),
        line(78, "mike",  "happy",     "Every mechanic at my garage is getting your number."),
        line(79, "andre", "happy",     "That was amazing, boss. Can you teach me that one?"),
        line(80, "john",  "happy",     "Tomorrow. Today, you watched. That's how it starts.")
    ]
};

/*--Scene 8 · Closing Time--------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const closingScript:Record<string, DialogueSequence> = {
    intro: [
        line(81, "john",    "thinking",  "First day at the shop. Let's count it up.")
    ],
    total: [
        line(82, "john",    "surprised", "Four hundred dollars. Our first day."),
        line(83, "andre",   "happy",     "Not bad for a grand opening, boss.")
    ],
    ray: [
        line(84, "ray",     "happy",     "Knock knock. Heard there was a grand opening.")
    ],
    earl: [
        line(85, "earl",    "happy",     "We had to see it with our own eyes.")
    ],
    loretta: [
        line(86, "loretta", "happy",     "Told you. Didn't I tell you?")
    ],
    finale: [
        line(87, "john",    "happy",     "You all told me. And you all showed up."),
        line(88, "earl",    "neutral",   "You know what folks are starting to call you around town?"),
        line(89, "john",    "thinking",  "The phone guy?"),
        line(90, "earl",    "laughing",  "Not anymore. The Sparkling Phone King."),
        line(91, "ray",     "happy",     "Better live up to it, John."),
        line(92, "john",    "happy",     "Then let's make every phone in Greer sparkle.")
    ]
};
export const earningsRows = [
    {customer:"Ms. Loretta", job:"Case wipe",          amount:40},
    {customer:"Denise",      job:"Screen polish",      amount:40},
    {customer:"Mr. Earl",    job:"Leather case",       amount:40},
    {customer:"Tasha",       job:"Tablet port",        amount:20},
    {customer:"Marcus",      job:"Drop-off",           amount:40},
    {customer:"Mike",        job:"Tough job + tip",    amount:80},
    {customer:"Andre",       job:"Walk-ins",           amount:140}
];

/*--Warnings----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const stationWarnings:StationWarnings = {
    spray:     "Not straight on the phone! Put it on the cloth first.",
    pressure:  "Easy! Too much pressure can bend the pins in there.",
    wrongTool: "That's not the right tool for this spot."
};