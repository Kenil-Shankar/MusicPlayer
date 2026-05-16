import React from "react";
import "./Playlist.css";

function Playlist({ playlist = [], onPlayFromPlaylist }) {
  return (
    <div className="playlist-container">
      <h3 className="playlist-title">My Playlist</h3>

      {playlist.length === 0 ? (
        <p className="empty">No songs added.</p>
      ) : (
        playlist.map((song, idx) => (
          <div
            key={idx}
            className="playlist-item"
          >
            <img
              src={song.thumbnail}
              alt={song.title}
            />

            <div className="info">
              <p className="title">
                {song.title}
              </p>

              <button
                onClick={() =>
                  onPlayFromPlaylist(song.videoId)
                }
              >
                ▶ Play
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default Playlist;