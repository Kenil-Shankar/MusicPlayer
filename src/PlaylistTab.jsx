import React, { useState } from "react";
import './TabStyles.css';

const PlaylistTab = ({ 
  playlists, 
  selectedPlaylistIndex, 
  onSelectPlaylist, 
  currentSong, 
  onSelectSong, 
  onRemoveSong, 
  onCreatePlaylist,
  onPlayAll,
  onDeletePlaylist
}) => {

  const [viewMode, setViewMode] = useState('grid');

  const currentPlaylist =
    playlists[selectedPlaylistIndex];

  /* =========================
     HD THUMBNAIL FIX
  ========================= */

  const getThumbnail = (song) => {
    return (
      song?.snippet?.thumbnails?.maxres?.url ||
      song?.snippet?.thumbnails?.high?.url ||
      song?.snippet?.thumbnails?.medium?.url ||
      song?.snippet?.thumbnails?.default?.url
    );
  };

  const getPlaylistThumbnail = (playlist) => {

    if (
      playlist.songs &&
      playlist.songs.length > 0
    ) {

      return getThumbnail(
        playlist.songs[0]
      );
    }

    return null;
  };

  const handleSelectPlaylistCard = (idx) => {
    onSelectPlaylist(idx);

    setViewMode('detail');
  };

  const handleBackToGrid = () => {
    setViewMode('grid');
  };

  return (

    <div className="tab-container">

      {viewMode === 'grid' ? (

        <div className="playlist-header">

          <h2>Your Playlists 🎶</h2>

          <button
            className="create-playlist-btn"
            onClick={onCreatePlaylist}
          >
            + Create Playlist
          </button>

        </div>

      ) : (

        <div className="playlist-header playlist-header-detail">

          <h2>
            {currentPlaylist
              ? currentPlaylist.name
              : 'Playlist'}
          </h2>

        </div>

      )}

      {playlists.length === 0 ? (

        <div className="empty-playlists">
          <p>
            No playlists yet.
            Create your first one!
          </p>
        </div>

      ) : (

        <>
          {viewMode === 'grid' ? (

            /* =========================
               GRID VIEW
            ========================= */

            <div className="playlists-grid">

              {playlists.map((playlist, idx) => {

                const thumbnail =
                  getPlaylistThumbnail(playlist);

                return (

                  <div
                    key={idx}
                    className="playlist-card"
                    onClick={() =>
                      handleSelectPlaylistCard(idx)
                    }
                  >

                    <div className="playlist-card-image">

                      {thumbnail ? (

                        <img
                          src={thumbnail}
                          alt={playlist.name}
                          loading="lazy"
                        />

                      ) : (

                        <div className="playlist-card-placeholder">
                          🎵
                        </div>

                      )}

                    </div>

                    <div className="playlist-card-info">

                      <div className="playlist-card-header">

                        <h3 className="playlist-card-title">
                          {playlist.name}
                        </h3>

                        <button
                          className="playlist-delete-btn"
                          type="button"
                          onClick={(e) => {

                            e.stopPropagation();

                            onDeletePlaylist(idx);

                          }}
                          title="Delete playlist"
                        >
                          🗑
                        </button>

                      </div>

                      <p className="playlist-card-meta">

                        Playlist • {playlist.songs.length} song
                        {playlist.songs.length !== 1
                          ? 's'
                          : ''}

                      </p>

                    </div>

                  </div>
                );
              })}

            </div>

          ) : (

            /* =========================
               DETAIL VIEW
            ========================= */

            <>

              <div className="playlist-detail-header">

                <button
                  className="back-btn"
                  onClick={handleBackToGrid}
                >
                  ← Back to Playlists
                </button>

                {currentPlaylist &&
                  currentPlaylist.songs.length > 0 && (

                  <button
                    className="play-all-btn"
                    onClick={onPlayAll}
                  >
                    ▶ Play All
                  </button>

                )}

              </div>

              <div className="capsule-list">

                {currentPlaylist &&
                currentPlaylist.songs.length > 0 ? (

                  currentPlaylist.songs.map((song, index) => (

                    <div
                      className="capsule-song"
                      key={index}
                    >

                      <img
                        src={getThumbnail(song)}
                        alt="thumb"
                        loading="lazy"
                      />

                      <span
                        className={
                          currentSong === song.id.videoId
                            ? "playlist-now-playing"
                            : undefined
                        }
                      >
                        {song.snippet.title}
                      </span>

                      <div className="capsule-actions">

                        <button
                          onClick={() =>
                            onSelectSong(song.id.videoId)
                          }
                        >
                          ▶
                        </button>

                        <button
                          onClick={() =>
                            onRemoveSong(song.id.videoId)
                          }
                        >
                          🗑
                        </button>

                      </div>

                    </div>

                  ))

                ) : (

                  <p className="empty">
                    No songs in this playlist yet.
                  </p>

                )}

              </div>

            </>
          )}
        </>
      )}
    </div>
  );
};

export default PlaylistTab;