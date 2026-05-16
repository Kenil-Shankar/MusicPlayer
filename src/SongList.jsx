import React from "react";
import './SongList.css';

function SongList({ songs, onSelectSong, onAddToPlaylist }) {
  return (
    <div className="song-list">
      {songs.map((song) => (
        <div
          key={song.id.videoId}
          className="song-card"
        >
          <div className="song-card-top" onClick={() => onSelectSong(song)}>
            <img
              src={song.snippet.thumbnails.medium.url}
              alt={song.snippet.title}
            />
            <p title={song.snippet.title}>{song.snippet.title}</p>
          </div>

          <button
            onClick={() => onSelectSong(song)}
            className="song-btn"
          >
            ▶ Play
          </button>

          {onAddToPlaylist && (
            <button
              onClick={() => onAddToPlaylist(song)}
              className="song-btn"
            >
              ＋ Add to Playlist
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default SongList;
