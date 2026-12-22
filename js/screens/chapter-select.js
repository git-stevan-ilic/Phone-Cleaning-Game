import { getMoney, getStars, isChapterComplete, onStateChange, formatMoney } from "../game-state.js";
import { chapters, difficultyLabels, isChapterUnlocked, getLockLabel } from "../chapter-data.js";
import { getElement, onScreenEnter } from "../screen-manager.js";
import { openMusicScreen } from "./music-screen.js";
import { playSfx } from "../audio-manager.js";
const cardButtons = new Map();
let selectedChapterID = 1;
let playHandler = null;
function createNode(tag, className, text = null) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== null)
        node.textContent = text;
    return node;
}
;
function createStar(className = "stat-icon star-icon") {
    return createNode("span", className);
}
;
function createFeaturedCard(chapter) {
    const card = createNode("button", "chapter-card featured-card");
    const art = createNode("img", "card-art");
    const top = createNode("div", "card-top");
    const bottom = createNode("div", "card-bottom");
    const meta = createNode("div", "card-meta");
    const reward = createNode("span", "card-reward", `Win: ${formatMoney(chapter.rewardMoney)} `);
    const lock = createNode("div", "card-lock");
    card.type = "button";
    card.dataset.chapterId = String(chapter.chapterID);
    art.src = chapter.cardImage ?? "";
    art.alt = "";
    top.append(createNode("span", "card-number", `Chapter ${chapter.chapterID}`), createNode("span", "card-title", chapter.title));
    reward.appendChild(createStar());
    meta.append(createNode("span", "card-difficulty", `Difficulty: ${difficultyLabels[chapter.difficulty]}`), reward);
    bottom.append(createNode("p", "card-description", chapter.description ?? ""), meta);
    lock.append(createNode("span", "lock-icon"), createNode("span", "card-lock-label", getLockLabel(chapter.chapterID)));
    card.append(art, createNode("div", "card-shade"), top, bottom, lock, createStar("card-complete-badge stat-icon star-icon"));
    return card;
}
;
function createSmallCard(chapter) {
    const card = createNode("button", "chapter-card small-card");
    const cardTop = createNode("div", "small-card-top");
    const reward = createNode("span", "small-card-reward", `${formatMoney(chapter.rewardMoney)} `);
    const difficulty = createNode("span", `difficulty-badge difficulty-${chapter.difficulty}`, difficultyLabels[chapter.difficulty]);
    card.type = "button";
    card.dataset.chapterId = String(chapter.chapterID);
    reward.appendChild(createStar());
    cardTop.append(reward, createNode("span", "lock-icon"), difficulty);
    card.append(cardTop, createNode("span", "small-card-number", `Chapter ${chapter.chapterID}`), createNode("span", "small-card-title", chapter.title));
    return card;
}
;
function createCard(chapter) {
    const card = chapter.isFeatured ? createFeaturedCard(chapter) : createSmallCard(chapter);
    card.addEventListener("click", () => handleCardClick(chapter));
    cardButtons.set(chapter.chapterID, card);
    return card;
}
;
function renderCards() {
    const featured = chapters.filter((chapter) => chapter.isFeatured);
    const locked = chapters.filter((chapter) => !chapter.isFeatured);
    cardButtons.clear();
    getElement("featured-chapters").replaceChildren(...featured.map((chapter) => createCard(chapter)));
    getElement("locked-chapters").replaceChildren(...locked.map((chapter) => createCard(chapter)));
}
;
function updateCards() {
    cardButtons.forEach((card, chapterID) => {
        const label = card.querySelector(".card-lock-label");
        card.classList.toggle("is-locked", !isChapterUnlocked(chapterID));
        card.classList.toggle("is-selected", chapterID === selectedChapterID);
        card.classList.toggle("is-complete", isChapterComplete(chapterID));
        if (label)
            label.textContent = getLockLabel(chapterID);
    });
    getElement("select-play-button").disabled = !isChapterUnlocked(selectedChapterID);
}
;
function updateStats() {
    getElement("stat-stars").textContent = String(getStars());
    getElement("stat-money").textContent = formatMoney(getMoney());
}
;
function pickDefaultChapter() {
    const next = chapters.find((chapter) => isChapterUnlocked(chapter.chapterID) && !isChapterComplete(chapter.chapterID));
    if (!next)
        return 1;
    return next.chapterID;
}
;
function refresh() {
    selectedChapterID = pickDefaultChapter();
    updateCards();
    updateStats();
}
;
function startChapter(chapterID) {
    if (!playHandler)
        return;
    playSfx("button-click");
    playHandler(chapterID);
}
;
function handleCardClick(chapter) {
    if (!isChapterUnlocked(chapter.chapterID))
        return;
    if (chapter.chapterID === selectedChapterID) {
        startChapter(chapter.chapterID);
        return;
    }
    selectedChapterID = chapter.chapterID;
    playSfx("button-click");
    updateCards();
}
;
export function initChapterSelect(onPlay) {
    playHandler = onPlay;
    renderCards();
    refresh();
    getElement("select-play-button").addEventListener("click", () => startChapter(selectedChapterID));
    getElement("select-music-button").addEventListener("click", () => {
        playSfx("button-click");
        openMusicScreen();
    });
    onScreenEnter("chapter-select", refresh);
    onStateChange(updateStats);
}
;
//# sourceMappingURL=chapter-select.js.map