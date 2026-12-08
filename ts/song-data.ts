/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export interface SongInfo{
    songID: number;
    title:  string;
    file:   string;
}

export const artistName = "Rechargeable xl350";
export const defaultSongID = 1;
export const songs:SongInfo[] = [
    {songID:1,  title:"Drama",          file:"assets/audio/music/song-01-drama.mp3"},
    {songID:2,  title:"Both Eyes",      file:"assets/audio/music/song-02-both-eyes.mp3"},
    {songID:3,  title:"Demons",         file:"assets/audio/music/song-03-demons.mp3"},
    {songID:4,  title:"Shadows",        file:"assets/audio/music/song-04-shadows.mp3"},
    {songID:5,  title:"I'm Out",        file:"assets/audio/music/song-05-im-out.mp3"},
    {songID:6,  title:"Let It Go",      file:"assets/audio/music/song-06-let-it-go.mp3"},
    {songID:7,  title:"On Fire",        file:"assets/audio/music/song-07-on-fire.mp3"},
    {songID:8,  title:"Life Is Poison", file:"assets/audio/music/song-08-life-is-poison.mp3"},
    {songID:9,  title:"Murderer",       file:"assets/audio/music/song-09-murderer.mp3"},
    {songID:10, title:"Hate Me",        file:"assets/audio/music/song-10-hate-me.mp3"}
];

/*--Lookup------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function getSong(songID:number):SongInfo | null{
    const song = songs.find((item)=>item.songID === songID);
    if(!song) return null;
    return song;
};
export function getNextSong(songID:number):SongInfo{
    const index     = songs.findIndex((item)=>item.songID === songID);
    const nextIndex = (index + 1) % songs.length;
    return songs[nextIndex] as SongInfo;
};