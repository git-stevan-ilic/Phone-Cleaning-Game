import { getCurrentSong, isMusicPaused, getMusicVolume, onMusicChange, playSong, toggleMusic, setMusicVolume } from "../audio-manager.js";
import { getElement, openOverlay, closeOverlay } from "../screen-manager.js";
import { songs } from "../song-data.js";
const songButtons = new Map();
function createSongItem(song) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    const number = document.createElement("span");
    const title = document.createElement("span");
    const equalizer = document.createElement("span");
    button.type = "button";
    button.className = "song-item";
    button.dataset.songId = String(song.songID);
    number.className = "song-number";
    number.textContent = String(song.songID).padStart(2, "0");
    title.className = "song-title";
    title.textContent = song.title;
    equalizer.className = "song-equalizer";
    equalizer.append(document.createElement("i"), document.createElement("i"), document.createElement("i"));
    button.append(number, title, equalizer);
    button.addEventListener("click", () => playSong(song.songID));
    item.appendChild(button);
    songButtons.set(song.songID, button);
    return item;
}
;
function renderSongList() {
    const list = getElement("song-list");
    list.replaceChildren(...songs.map((song) => createSongItem(song)));
}
;
function updateMusicState(song, isPaused) {
    const toggle = getElement("music-toggle-button");
    getElement("now-playing-title").textContent = song.title;
    toggle.textContent = isPaused ? "\u25B6" : "II";
    toggle.setAttribute("aria-label", isPaused ? "Play" : "Pause");
    getElement("music-screen").querySelector(".music-panel")?.classList.toggle("is-paused", isPaused);
    songButtons.forEach((button, songID) => button.classList.toggle("is-playing", songID === song.songID));
}
;
export function openMusicScreen() {
    updateMusicState(getCurrentSong(), isMusicPaused());
    openOverlay("music-screen");
}
;
export function initMusicScreen() {
    const volume = getElement("music-volume");
    renderSongList();
    volume.value = String(getMusicVolume());
    volume.addEventListener("input", () => setMusicVolume(Number(volume.value)));
    getElement("music-toggle-button").addEventListener("click", () => {
        toggleMusic();
    });
    getElement("music-close-button").addEventListener("click", () => closeOverlay("music-screen"));
    onMusicChange(updateMusicState);
    updateMusicState(getCurrentSong(), isMusicPaused());
}
;
//# sourceMappingURL=music-screen.js.map