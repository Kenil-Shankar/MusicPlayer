import React from "react";
import './TabStyles.css';

const HistoryTab = ({ history, currentSong, onSelectSong, onClearHistory, onRemoveSong }) => {
  return (
    <div className="tab-container">
      <h2>Recently Played 🕘</h2>
      <button className="clear-btn" onClick={onClearHistory}>🧹 Clear All</button>
      <div className="capsule-list">
        {history.map((song, index) => (
          <div className="capsule-song" key={index}>
            <img src={song.snippet.thumbnails.default.url} alt="thumb" />
            <span className={currentSong === song.id.videoId ? "playlist-now-playing" : undefined}>
              {song.snippet.title}
            </span>
            <div className="capsule-actions">
              <button onClick={() => onSelectSong(song.id.videoId)}>▶</button>
              <button onClick={() => onRemoveSong(song.id.videoId)} title="Remove from history">🗑</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryTab;
