/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
import type { SpeakerExpressions, DialogueSequence, DialogueLine, SpeakerID } from "../../types/dialogue-types.js";

/*--Helpers-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function line<Speaker extends SpeakerID>(number:number, speaker:Speaker, expression:SpeakerExpressions[Speaker], text:string):DialogueLine{
    return {lineID:`ch1-${String(number).padStart(3, "0")}`, speaker:speaker, expression:expression, text:text} as DialogueLine;
};

/*--Scene 1 · A Knock at the Door-------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const knockDoorScript:Record<string, DialogueSequence> = {
    morning: [
        line(1,  "john",    "happy",     "Saturday morning, coffee's hot, nowhere to be. Can't beat that."),
        line(2,  "john",    "surprised", "Somebody's at the door this early? Coming!")
    ],
    arrival: [
        line(3,  "loretta", "worried",   "Morning, John. I'm sorry to bother you, baby. I didn't know who else to ask."),
        line(4,  "john",    "neutral",   "Ms. Loretta! You're never a bother. What's going on?"),
        line(5,  "loretta", "worried",   "It's this phone. It won't charge unless I hold the cord just right, and I can barely hear my grandbabies when they call."),
        line(6,  "loretta", "worried",   "And look at it. My great-nephew says it's \"crusty.\" I don't even want to know what that means."),
        line(7,  "john",    "thinking",  "Mind if I take a closer look?")
    ],
    screen: [
        line(8,  "john",    "thinking",  "Screen's covered in fingerprints and grease. Been a while since this saw a cloth.")
    ],
    port: [
        line(9,  "john",    "surprised", "Whoa. The charging port is packed with lint. That's why the cord won't stay in.")
    ],
    speaker: [
        line(10, "john",    "thinking",  "Speaker grille's clogged up too. No wonder the calls sound muffled.")
    ],
    case: [
        line(11, "john",    "neutral",   "And the case is sticky. Ms. Loretta, did this phone go swimming in sweet tea?"),
        line(12, "loretta", "laughing",  "Only a little! It was a big glass.")
    ],
    accept: [
        line(13, "john",    "happy",     "I can clean this up for you. Nothing's broken, it's just dirty."),
        line(14, "loretta", "happy",     "You'd do that? Oh, John, bless you. Take your time, I'll be home all day."),
        line(15, "john",    "neutral",   "Give me a few hours. I'll bring it right over when it's done.")
    ]
};

/*--Scene 2 · What Do I Need?-----------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const findSuppliesScript:Record<string, DialogueSequence> = {
    intro: [
        line(16, "john", "thinking",  "Okay. If I'm doing this, I'm doing it right."),
        line(17, "john", "thinking",  "I'll need gloves, a microfiber cloth, a soft brush and some cotton swabs. Let's see what I've got.")
    ],
    gloves: [
        line(18, "john", "happy",     "Gloves. Don't want my own fingerprints on it when I'm done.")
    ],
    cloth: [
        line(19, "john", "neutral",   "Microfiber cloth. Soft, no lint, won't scratch the screen.")
    ],
    brush: [
        line(20, "john", "happy",     "A brand-new soft toothbrush. Perfect for the speaker grille.")
    ],
    swabs: [
        line(21, "john", "neutral",   "Cotton swabs, for the tight spots around the camera and buttons.")
    ],
    cabinet: [
        line(22, "john", "thinking",  "Now I need something to cut through that grease without hurting the phone. Isopropyl alcohol, the strong stuff."),
        line(23, "john", "thinking",  "And a wooden toothpick for that port. Never metal. Metal can scratch the contacts."),
        line(24, "john", "surprised", "And I'm out of both. Looks like I'm taking a walk to Ray's.")
    ]
};

/*--Scene 3 · Ray's Hardware------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const hardwareStoreScript:Record<string, DialogueSequence> = {
    street: [
        line(25, "john", "happy",     "Main Street's quiet this morning. Ray should be open by now.")
    ],
    greeting: [
        line(26, "ray",  "happy",     "Well, look who it is. John Young, up before noon on a Saturday."),
        line(27, "john", "happy",     "Morning, Mr. Ray. I'm on a mission today."),
        line(28, "ray",  "neutral",   "A mission, huh? What kind of mission needs a hardware store?"),
        line(29, "john", "neutral",   "I'm cleaning Ms. Loretta's phone. I need 99 percent isopropyl alcohol and some wooden toothpicks."),
        line(30, "ray",  "neutral",   "Ninety-nine percent dries fast. Smart. Aisle three, bottom shelf. Toothpicks are right next to the matches.")
    ],
    windowCleaner: [
        line(31, "john", "thinking",  "Window cleaner? No way. That stuff can strip the coating right off a screen.")
    ],
    bleach: [
        line(32, "john", "thinking",  "Bleach? Not even close. Way too harsh.")
    ],
    ipa: [
        line(33, "john", "happy",     "There it is. 99 percent isopropyl.")
    ],
    toothpicks: [
        line(34, "john", "happy",     "And wooden toothpicks. Got everything.")
    ],
    checkout: [
        line(35, "ray",  "neutral",   "Alright, let me ring you up."),
        line(36, "john", "surprised", "Oh no. I left my wallet on the kitchen table."),
        line(37, "ray",  "happy",     "Tell you what. Take it. Pay me when you get paid."),
        line(38, "john", "surprised", "When I get paid? She's not paying me, Ray. I'm just helping her out."),
        line(39, "ray",  "happy",     "Mm-hmm. We'll see about that. Go on, get to work.")
    ]
};

/*--Scene 4 · Setting Up----------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const workbenchSetupScript:Record<string, DialogueSequence> = {
    towel: [
        line(40, "john", "thinking",  "Clean towel down first, so nothing gets scratched and nothing rolls away.")
    ],
    gloves: [
        line(41, "john", "neutral",   "Gloves on.")
    ],
    power: [
        line(42, "john", "thinking",  "Power it off. Never clean a phone while it's on, especially around the port.")
    ],
    caseOff: [
        line(43, "john", "neutral",   "Screen's dark. Now the case comes off.")
    ],
    crumbs: [
        line(44, "john", "surprised", "Ms. Loretta... there's a whole crumb buffet under here."),
        line(45, "john", "happy",     "That's okay. We're about to fix all of this.")
    ]
};

/*--Scene 5 · The Deep Clean------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const deepCleanScript:Record<string, DialogueSequence> = {
    intro: [
        line(46, "john", "thinking",  "Rule number one: never spray anything straight onto a phone. Liquid gets in the openings and does damage."),
        line(47, "john", "neutral",   "A little alcohol on the cloth, then wipe. That's the whole secret.")
    ],
    screenStart: [
        line(48, "john", "neutral",   "Screen first. Light dab of alcohol on the cloth, then gentle circles.")
    ],
    screenDone: [
        line(49, "john", "happy",     "Look at that shine. I can see my own face in it.")
    ],
    portStart: [
        line(50, "john", "thinking",  "Slow and gentle with the toothpick. Just scoop the lint out, don't dig.")
    ],
    portDone: [
        line(51, "john", "surprised", "That's a lot of lint for one little hole! No wonder the charger wouldn't stay in.")
    ],
    speakerStart: [
        line(52, "john", "neutral",   "Soft brush on the speaker. Dry only. Brush across the holes, not into them.")
    ],
    speakerDone: [
        line(53, "john", "happy",     "Grille's clear. She's going to hear those grandbabies loud and clear.")
    ],
    cameraStart: [
        line(54, "john", "neutral",   "Camera lens next. A swab with just a touch of alcohol.")
    ],
    cameraDone: [
        line(55, "john", "happy",     "Crystal clear. Her pictures are about to look brand new.")
    ],
    edgesStart: [
        line(56, "john", "thinking",  "Edges and buttons. This is where the grime hides.")
    ],
    edgesDone: [
        line(57, "john", "neutral",   "Buttons click clean now. No more sticky.")
    ],
    caseStart: [
        line(58, "john", "thinking",  "Last, the case. It's off the phone, so this one gets warm soapy water.")
    ],
    caseDone: [
        line(59, "john", "neutral",   "Rinse, dry it off and let it sit. It has to be completely dry before it goes back on.")
    ],
    outro: [
        line(60, "john", "happy",     "Every station's done. Now let's make sure I didn't miss anything.")
    ]
};
export const minigameWarnings = {
    spray:     "Not straight on the phone! Put it on the cloth first.",
    pressure:  "Easy! Too much pressure can bend the pins in there.",
    wrongTool: "That's not the right tool for this spot."
};

/*--Scene 6 · Quality Check-------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const qualityCheckScript:Record<string, DialogueSequence> = {
    intro: [
        line(61, "john", "thinking",  "A good job and a great job look the same from far away. Let me get close.")
    ],
    spotsDone: [
        line(62, "john", "happy",     "Got the last spot. Now we wait for everything to dry.")
    ],
    tidy: [
        line(63, "john", "neutral",   "Clean bench, clean work.")
    ],
    caseOn: [
        line(64, "john", "neutral",   "Case is dry. Back on it goes.")
    ],
    powerOn: [
        line(65, "john", "thinking",  "Moment of truth...")
    ],
    charging: [
        line(66, "john", "surprised", "It's charging! The cord clicks right in now.")
    ]
};

/*--Scene 7 · Returning the Phone-------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const returnPhoneScript:Record<string, DialogueSequence> = {
    arrival: [
        line(67, "john",    "happy",     "Ms. Loretta! Special delivery."),
        line(68, "loretta", "happy",     "Already? Let me see it... John! Is this even my phone?"),
        line(69, "john",    "happy",     "Same phone. Just a whole lot cleaner."),
        line(70, "loretta", "happy",     "It's charging with the cord just sitting there. And look at this screen!"),
        line(71, "loretta", "laughing",  "Let me play some music... I can hear every word! It sounds brand new."),
        line(72, "loretta", "neutral",   "Now you hold still. I'm paying you for this."),
        line(73, "john",    "surprised", "No ma'am. I did it to help."),
        line(74, "loretta", "neutral",   "And I'm paying you to say thank you. Here. One hundred dollars."),
        line(75, "john",    "surprised", "Ms. Loretta, that's way too much!"),
        line(76, "loretta", "laughing",  "Hush. You saved my phone and every picture on it. Take it before I get offended.")
    ],
    thanks: [
        line(77, "john",    "happy",     "Thank you, Ms. Loretta. Really."),
        line(78, "loretta", "happy",     "You know what? You should do this for the whole town. Everybody in Greer has a dirty phone."),
        line(79, "john",    "thinking",  "Guess I can pay Ray back after all.")
    ]
};

/*--Scene 8 · The Idea------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export const businessIdeaScript:Record<string, DialogueSequence> = {
    reflect: [
        line(80, "john", "thinking", "One phone. One morning. And she was so happy."),
        line(81, "john", "thinking", "\"Do this for the whole town\"... Maybe she's right. Maybe this is a real business.")
    ],
    name: [
        line(82, "john", "happy",    "John Young's Deep Cell Phone Cleaning Company. Yeah. That sounds right.")
    ],
    prices: [
        line(83, "john", "thinking", "Phones are the big job. Forty dollars for a phone deep clean."),
        line(84, "john", "thinking", "Tablets are simpler. Twenty dollars for a tablet.")
    ],
    flyerNumber: [
        line(85, "john", "neutral",  "Put the number big so folks can read it from across the street. 864-757-2704.")
    ],
    flyerDone: [
        line(86, "john", "happy",    "Greer, South Carolina. Established 2019. It's official.")
    ],
    finale: [
        line(87, "john", "happy",    "I'm just trying to do right by the town and get every phone sparkling clean."),
        line(88, "john", "happy",    "Tomorrow, I tell everybody I know.")
    ]
};