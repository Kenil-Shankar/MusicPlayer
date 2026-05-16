import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  memo,
} from "react";

import SearchBar from "./SearchBar.jsx";
import SongList from "./SongList.jsx";
import MusicPlayer from "./MusicPlayer.jsx";
import HistoryTab from "./HistoryTab.jsx";
import PlaylistTab from "./PlaylistTab.jsx";
import Login from "./Login.jsx";

import "./App.css";

import { auth, db } from "./firebase";

import {
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

import {
  doc,
  setDoc,
  getDoc,
} from "firebase/firestore";

const MemoSongList = memo(SongList);

const MemoHistoryTab = memo(HistoryTab);

const MemoPlaylistTab = memo(PlaylistTab);

const MemoSearchBar = memo(SearchBar);

const MemoMusicPlayer = memo(MusicPlayer);

function App() {

  /* =========================================================
     STATES
  ========================================================= */

  const [toast, setToast] =
    useState(null);

  const [user, setUser] =
    useState(null);

  const [authLoading,
    setAuthLoading] =
    useState(true);

  const [firebaseLoaded,
    setFirebaseLoaded] =
    useState(false);

  const [songs, setSongs] =
    useState([]);

  const [currentSong,
    setCurrentSong] =
    useState(null);

  const [history,
    setHistory] =
    useState([]);

  const [playlists,
    setPlaylists] =
    useState([]);

  const [selectedPlaylistIndex,
    setSelectedPlaylistIndex] =
    useState(0);

  const [showTab,
    setShowTab] =
    useState("search");

  const [searchQuery,
    setSearchQuery] =
    useState("");

  const [loading,
    setLoading] =
    useState(false);

  const [showClearHistoryConfirm,
    setShowClearHistoryConfirm] =
    useState(false);

  const [showPlaylistSelectModal,
    setShowPlaylistSelectModal] =
    useState(false);

  const [songToAdd,
    setSongToAdd] =
    useState(null);

  const [newPlaylistName,
    setNewPlaylistName] =
    useState("");

  const [showCreatePlaylistModal,
    setShowCreatePlaylistModal] =
    useState(false);

  const [playAllActive,
    setPlayAllActive] =
    useState(false);

  const [showUserMenu,
    setShowUserMenu] =
    useState(false);

  const [showLogoutConfirm,
    setShowLogoutConfirm] =
    useState(false);

  const [playlistToDeleteIndex,
    setPlaylistToDeleteIndex] =
    useState(null);

  const [showDeletePlaylistConfirm,
    setShowDeletePlaylistConfirm] =
    useState(false);

  const [showClearSearchHistoryConfirm,
    setShowClearSearchHistoryConfirm] =
    useState(false);

  const [searchHistory,
    setSearchHistory] =
    useState(() => {

      try {

        const h =
          localStorage.getItem(
            "musicplayer_searchHistory"
          );

        return h
          ? JSON.parse(h)
          : [];

      } catch {

        return [];
      }
    });

  /* =========================================================
     TOAST
  ========================================================= */

  const showToast =
    useCallback((msg) => {

      setToast(msg);

      setTimeout(() => {

        setToast(null);

      }, 1800);

    }, []);

  /* =========================================================
     AUTH
  ========================================================= */

  useEffect(() => {

    const unsubscribe =
      onAuthStateChanged(
        auth,
        async (currentUser) => {

          if (currentUser) {

            setUser(currentUser);

            try {

              const historyRef =
                doc(
                  db,
                  "history",
                  currentUser.uid
                );

              const playlistRef =
                doc(
                  db,
                  "playlists",
                  currentUser.uid
                );

              const [
                historySnap,
                playlistSnap
              ] =
                await Promise.all([
                  getDoc(historyRef),
                  getDoc(playlistRef),
                ]);

              setHistory(
                historySnap.exists()
                  ? historySnap.data()
                      .songs || []
                  : []
              );

              setPlaylists(
                playlistSnap.exists()
                  ? playlistSnap.data()
                      .playlists || []
                  : []
              );

              setFirebaseLoaded(true);

            } catch (err) {

              console.log(err);

              setHistory([]);

              setPlaylists([]);
            }

          } else {

            setFirebaseLoaded(false);

            setUser(null);

            setHistory([]);

            setPlaylists([]);
          }

          setAuthLoading(false);
        }
      );

    return () =>
      unsubscribe();

  }, []);

  /* =========================================================
     SAVE HISTORY
  ========================================================= */

  useEffect(() => {

    if (
      !user ||
      !firebaseLoaded
    ) {
      return;
    }

    const timeout =
      setTimeout(async () => {

        try {

          await setDoc(
            doc(
              db,
              "history",
              user.uid
            ),
            {
              songs: history,
            }
          );

        } catch (err) {

          console.log(err);
        }

      }, 700);

    return () =>
      clearTimeout(timeout);

  }, [
    history,
    user,
    firebaseLoaded
  ]);

  /* =========================================================
     SAVE PLAYLISTS
  ========================================================= */

  useEffect(() => {

    if (
      !user ||
      !firebaseLoaded
    ) {
      return;
    }

    const timeout =
      setTimeout(async () => {

        try {

          await setDoc(
            doc(
              db,
              "playlists",
              user.uid
            ),
            {
              playlists,
            }
          );

        } catch (err) {

          console.log(err);
        }

      }, 700);

    return () =>
      clearTimeout(timeout);

  }, [
    playlists,
    user,
    firebaseLoaded
  ]);

  /* =========================================================
     SAVE SEARCH HISTORY
  ========================================================= */

  useEffect(() => {

    localStorage.setItem(
      "musicplayer_searchHistory",
      JSON.stringify(
        searchHistory
      )
    );

  }, [searchHistory]);

  /* =========================================================
     MEMOIZED SONG COLLECTION
  ========================================================= */

  const allSongs =
    useMemo(() => {

      return [

        ...songs,

        ...history,

        ...playlists.flatMap(
          (playlist) =>
            playlist.songs
        )

      ];

    }, [
      songs,
      history,
      playlists
    ]);

  const currentSongObject =
    useMemo(() => {

      return allSongs.find(
        (song) =>
          song.id.videoId ===
          currentSong
      );

    }, [
      allSongs,
      currentSong
    ]);

  const currentSongTitle =
    useMemo(() => {

      return currentSongObject
        ? currentSongObject
            .snippet.title
        : "Unknown Song";

    }, [currentSongObject]);

  /* =========================================================
     SEARCH
  ========================================================= */

  const handleSearch =
    useCallback(
      async (query) => {

        const trimmed =
          query.trim();

        if (!trimmed) return;

        setSearchQuery(trimmed);

        setSearchHistory(
          (prev) => {

            const filtered =
              prev.filter(
                (q) =>
                  q !== trimmed
              );

            return [
              trimmed,
              ...filtered,
            ].slice(0, 10);
          }
        );

        setLoading(true);

        try {

          const encodedQuery =
            encodeURIComponent(
              trimmed
            );

          const res =
            await fetch(
              `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodedQuery}&key=AIzaSyBS4u8y55JyE0Byapqw58QdHxvVCuQ53Do&type=video&videoCategoryId=10&maxResults=10`
            );

          const data =
            await res.json();

          setSongs(
            data.items || []
          );

        } catch (err) {

          setSongs([]);

        } finally {

          setLoading(false);
        }

      },
      []
    );

  /* =========================================================
     SONG SELECT
  ========================================================= */

  const handleSelectSong =
    useCallback(
      (song) => {

        setCurrentSong(
          song.id.videoId
        );

        setHistory(
          (prev) => {

            const exists =
              prev.find(
                (s) =>
                  s.id.videoId ===
                  song.id.videoId
              );

            if (exists) {

              return [

                song,

                ...prev.filter(
                  (s) =>
                    s.id.videoId !==
                    song.id.videoId
                ),
              ];
            }

            return [
              song,
              ...prev,
            ];
          }
        );

      },
      []
    );

  /* =========================================================
     PLAYLIST CREATE
  ========================================================= */

  const createPlaylist =
    useCallback(() => {

      if (
        !newPlaylistName.trim()
      ) {

        showToast(
          "Playlist name cannot be empty"
        );

        return;
      }

      setPlaylists(
        (prev) => [

          ...prev,

          {
            name:
              newPlaylistName,
            songs: [],
          },

        ]
      );

      setShowCreatePlaylistModal(
        false
      );

      setNewPlaylistName("");

      showToast(
        "Playlist created ✅"
      );

    }, [
      newPlaylistName,
      showToast
    ]);

  /* =========================================================
     PLAYLIST ADD
  ========================================================= */

  const addSongToPlaylist =
    useCallback(
      (playlistIndex) => {

        if (!songToAdd)
          return;

        setPlaylists(
          (prev) => {

            return prev.map(
              (
                playlist,
                index
              ) => {

                if (
                  index !==
                  playlistIndex
                ) {
                  return playlist;
                }

                const alreadyExists =
                  playlist.songs.find(
                    (s) =>
                      s.id.videoId ===
                      songToAdd.id
                        .videoId
                  );

                if (
                  alreadyExists
                ) {

                  showToast(
                    "Already in playlist"
                  );

                  return playlist;
                }

                return {

                  ...playlist,

                  songs: [
                    ...playlist.songs,
                    songToAdd,
                  ],

                };
              }
            );
          }
        );

        showToast(
          "Added to playlist ✅"
        );

        setShowPlaylistSelectModal(
          false
        );

        setSongToAdd(null);

      },
      [songToAdd, showToast]
    );

  /* =========================================================
     SONG LIST LOOKUP
  ========================================================= */

  const getSongListForCurrent =
    useCallback(() => {

      if (
        songs.find(
          (s) =>
            s.id.videoId ===
            currentSong
        )
      ) {
        return songs;
      }

      if (
        history.find(
          (s) =>
            s.id.videoId ===
            currentSong
        )
      ) {
        return history;
      }

      for (const playlist of playlists) {

        if (
          playlist.songs.find(
            (s) =>
              s.id.videoId ===
              currentSong
          )
        ) {
          return playlist.songs;
        }
      }

      return [];

    }, [
      songs,
      history,
      playlists,
      currentSong
    ]);

  /* =========================================================
     NEXT SONG
  ========================================================= */

  const playNextSong =
    useCallback(() => {

      const list =
        getSongListForCurrent();

      if (
        !list.length ||
        !currentSong
      ) {
        return;
      }

      const idx =
        list.findIndex(
          (s) =>
            s.id.videoId ===
            currentSong
        );

      if (
        idx <
        list.length - 1
      ) {

        setCurrentSong(
          list[idx + 1]
            .id.videoId
        );
      }

    }, [
      getSongListForCurrent,
      currentSong
    ]);

  /* =========================================================
     PREV SONG
  ========================================================= */

  const playPrevSong =
    useCallback(() => {

      const list =
        getSongListForCurrent();

      if (
        !list.length ||
        !currentSong
      ) {
        return;
      }

      const idx =
        list.findIndex(
          (s) =>
            s.id.videoId ===
            currentSong
        );

      if (idx > 0) {

        setCurrentSong(
          list[idx - 1]
            .id.videoId
        );
      }

    }, [
      getSongListForCurrent,
      currentSong
    ]);

      /* =========================================================
     LOGOUT
  ========================================================= */

  const confirmLogout =
    useCallback(async () => {

      setShowLogoutConfirm(
        false
      );

      try {

        await signOut(auth);

      } catch (err) {

        console.log(err);
      }

    }, []);

  /* =========================================================
     CLEAR HISTORY
  ========================================================= */

  const confirmClearHistory =
    useCallback(() => {

      setHistory([]);

      setShowClearHistoryConfirm(
        false
      );

    }, []);

  const cancelClearHistory =
    useCallback(() => {

      setShowClearHistoryConfirm(
        false
      );

    }, []);

  /* =========================================================
     DELETE PLAYLIST
  ========================================================= */

  const confirmDeletePlaylist =
    useCallback(() => {

      if (
        playlistToDeleteIndex ===
        null
      ) {

        setShowDeletePlaylistConfirm(
          false
        );

        return;
      }

      setPlaylists(
        (prev) => {

          const next =
            prev.filter(
              (_, idx) =>
                idx !==
                playlistToDeleteIndex
            );

          setSelectedPlaylistIndex(
            (
              currentIndex
            ) => {

              if (
                next.length === 0
              ) {
                return 0;
              }

              if (
                currentIndex ===
                playlistToDeleteIndex
              ) {

                return Math.max(
                  0,
                  Math.min(
                    currentIndex,
                    next.length - 1
                  )
                );
              }

              if (
                currentIndex >
                playlistToDeleteIndex
              ) {

                return (
                  currentIndex - 1
                );
              }

              return currentIndex;
            }
          );

          return next;
        }
      );

      setShowDeletePlaylistConfirm(
        false
      );

      setPlaylistToDeleteIndex(
        null
      );

      showToast(
        "Playlist deleted"
      );

    }, [
      playlistToDeleteIndex,
      showToast
    ]);

  const cancelDeletePlaylist =
    useCallback(() => {

      setShowDeletePlaylistConfirm(
        false
      );

      setPlaylistToDeleteIndex(
        null
      );

    }, []);

  /* =========================================================
     CLEAR SEARCH HISTORY
  ========================================================= */

  const confirmClearSearchHistory =
    useCallback(() => {

      setSearchHistory([]);

      setShowClearSearchHistoryConfirm(
        false
      );

      showToast(
        "Search history cleared"
      );

    }, [showToast]);

  /* =========================================================
     MORE SONGS
  ========================================================= */

  const handleMoreSongs =
    useCallback(async () => {

      if (!searchQuery)
        return;

      setLoading(true);

      try {

        const res =
          await fetch(
            `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(searchQuery)}&key=AIzaSyBS4u8y55JyE0Byapqw58QdHxvVCuQ53Do&type=video&videoCategoryId=10&maxResults=20`
          );

        const data =
          await res.json();

        setSongs(
          data.items || []
        );

        showToast(
          "Loaded more songs"
        );

      } catch (e) {

        setSongs([]);

      } finally {

        setLoading(false);
      }

    }, [
      searchQuery,
      showToast
    ]);

  /* =========================================================
     PLAY ALL
  ========================================================= */

  const handlePlayAll =
    useCallback(() => {

      const currentPlaylist =
        playlists[
          selectedPlaylistIndex
        ];

      if (
        currentPlaylist &&
        currentPlaylist.songs
          .length > 0
      ) {

        setSongs(
          currentPlaylist.songs
        );

        setCurrentSong(
          currentPlaylist.songs[0]
            .id.videoId
        );

        setPlayAllActive(true);
      }

    }, [
      playlists,
      selectedPlaylistIndex
    ]);

  /* =========================================================
     SONG END
  ========================================================= */

  const handleSongEnd =
    useCallback(() => {

      if (!playAllActive)
        return;

      const currentPlaylist =
        playlists[
          selectedPlaylistIndex
        ];

      if (!currentPlaylist)
        return;

      const idx =
        currentPlaylist.songs.findIndex(
          (s) =>
            s.id.videoId ===
            currentSong
        );

      if (
        idx !== -1 &&
        idx <
          currentPlaylist.songs
            .length - 1
      ) {

        setCurrentSong(
          currentPlaylist.songs[
            idx + 1
          ].id.videoId
        );

      } else {

        setPlayAllActive(
          false
        );
      }

    }, [
      playAllActive,
      playlists,
      selectedPlaylistIndex,
      currentSong
    ]);

  /* =========================================================
     LOADING
  ========================================================= */

  if (authLoading) {

    return (

      <div className="loading-screen">

        Loading...

      </div>

    );
  }

  if (!user) {

    return (
      <Login
        onAuth={setUser}
      />
    );
  }

  /* =========================================================
     UI
  ========================================================= */

  return (

    <div className="main-wrapper">

      {toast && (

        <div className="toast-notification">

          {toast}

        </div>
      )}

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="top-header">

        <div className="header-left" />

        <h1 className="title">

          Kenil Music Player

        </h1>

        <div className="header-right">

          <button
            className="user-icon-btn"
            type="button"
            onClick={() =>
              setShowUserMenu(
                (prev) => !prev
              )
            }
          >

            👤

          </button>

          {showUserMenu && (

            <div className="user-dropdown">

              <div className="user-dropdown-item">

                Signed in as

                <strong>

                  {user.email}

                </strong>

              </div>

              <button
                className="logout-btn"
                onClick={() => {

                  setShowUserMenu(
                    false
                  );

                  setShowLogoutConfirm(
                    true
                  );
                }}
              >

                Logout

              </button>

            </div>
          )}

        </div>

      </div>

      {/* =====================================================
          TABS
      ===================================================== */}

      <div className="tab-bar">

        <button
          className={
            showTab === "search"
              ? "active"
              : ""
          }
          onClick={() =>
            setShowTab(
              "search"
            )
          }
        >

          Search

        </button>

        <button
          className={
            showTab === "history"
              ? "active"
              : ""
          }
          onClick={() =>
            setShowTab(
              "history"
            )
          }
        >

          History

        </button>

        <button
          className={
            showTab === "playlist"
              ? "active"
              : ""
          }
          onClick={() =>
            setShowTab(
              "playlist"
            )
          }
        >

          Playlist

        </button>

      </div>

      {/* =====================================================
          SEARCH TAB
      ===================================================== */}

      {showTab === "search" && (

        <>

          <MemoSearchBar
            onSearch={
              handleSearch
            }
            searchHistory={
              searchHistory
            }
            onDeleteHistory={(
              query
            ) => {

              setSearchHistory(
                (prev) =>
                  prev.filter(
                    (q) =>
                      q !==
                      query
                  )
              );
            }}
            onShowClearConfirm={() =>
              setShowClearSearchHistoryConfirm(
                true
              )
            }
          />

          {loading ? (

            <div className="loading-screen">

              Loading songs...

            </div>

          ) : (

            <>

              <MemoSongList
                songs={songs}
                onSelectSong={
                  handleSelectSong
                }
                onAddToPlaylist={(
                  song
                ) => {

                  setSongToAdd(
                    song
                  );

                  setShowPlaylistSelectModal(
                    true
                  );
                }}
              />

              {searchQuery && (

                <div className="more-songs-wrap">

                  <p className="search-note">

                    Want more songs?

                  </p>

                  <button
                    className="more-songs-btn"
                    onClick={
                      handleMoreSongs
                    }
                  >

                    More Songs

                  </button>

                </div>
              )}

            </>

          )}

        </>

      )}

      {/* =====================================================
          HISTORY TAB
      ===================================================== */}

      {showTab === "history" && (

        <MemoHistoryTab
          history={history}
          currentSong={
            currentSong
          }
          onSelectSong={(
            videoId
          ) =>
            setCurrentSong(
              videoId
            )
          }
          onClearHistory={() =>
            setShowClearHistoryConfirm(
              true
            )
          }
          onRemoveSong={(
            videoId
          ) => {

            setHistory(
              (prev) =>
                prev.filter(
                  (s) =>
                    s.id.videoId !==
                    videoId
                )
            );
          }}
        />

      )}

      {/* =====================================================
          PLAYLIST TAB
      ===================================================== */}

      {showTab === "playlist" && (

        <MemoPlaylistTab
          playlists={
            playlists
          }
          selectedPlaylistIndex={
            selectedPlaylistIndex
          }
          onSelectPlaylist={
            setSelectedPlaylistIndex
          }
          currentSong={
            currentSong
          }
          onSelectSong={(
            videoId
          ) =>
            setCurrentSong(
              videoId
            )
          }
          onRemoveSong={(
            videoId
          ) => {

            setPlaylists(
              (prev) => {

                return prev.map(
                  (
                    playlist,
                    index
                  ) => {

                    if (
                      index !==
                      selectedPlaylistIndex
                    ) {

                      return playlist;
                    }

                    return {

                      ...playlist,

                      songs:
                        playlist.songs.filter(
                          (
                            s
                          ) =>
                            s.id.videoId !==
                            videoId
                        ),

                    };
                  }
                );
              }
            );
          }}
          onCreatePlaylist={() =>
            setShowCreatePlaylistModal(
              true
            )
          }
          onPlayAll={
            handlePlayAll
          }
          onDeletePlaylist={(
            index
          ) => {

            setPlaylistToDeleteIndex(
              index
            );

            setShowDeletePlaylistConfirm(
              true
            );
          }}
        />

      )}

      {/* =====================================================
          CREATE PLAYLIST MODAL
      ===================================================== */}

      {showCreatePlaylistModal && (

        <div className="confirm-modal-backdrop">

          <div className="confirm-modal">

            <h3>

              Create New Playlist

            </h3>

            <input
              type="text"
              placeholder="Enter playlist name..."
              value={
                newPlaylistName
              }
              onChange={(e) =>
                setNewPlaylistName(
                  e.target.value
                )
              }
              className="playlist-name-input"
            />

            <div className="confirm-modal-actions">

              <button
                className="cancel-btn"
                onClick={() => {

                  setShowCreatePlaylistModal(
                    false
                  );

                  setNewPlaylistName(
                    ""
                  );
                }}
              >

                Cancel

              </button>

              <button
                className="confirm-btn"
                onClick={
                  createPlaylist
                }
              >

                Create

              </button>

            </div>

          </div>

        </div>

      )}

            {/* =====================================================
          ADD TO PLAYLIST MODAL
      ===================================================== */}

      {showPlaylistSelectModal &&
        songToAdd && (

        <div className="confirm-modal-backdrop">

          <div className="confirm-modal">

            <h3>

              Add to Playlist

            </h3>

            <p className="select-playlist-note">

              Select playlist

            </p>

            <div className="playlist-select-list">

              {playlists.length === 0 ? (

                <p className="empty-note">

                  No playlists available

                </p>

              ) : (

                playlists.map(
                  (
                    playlist,
                    idx
                  ) => (

                    <button
                      key={idx}
                      className="playlist-select-item"
                      onClick={() =>
                        addSongToPlaylist(
                          idx
                        )
                      }
                    >

                      {playlist.name}

                    </button>

                  )
                )

              )}

            </div>

            <div className="confirm-modal-actions">

              <button
                className="cancel-btn"
                onClick={() => {

                  setShowPlaylistSelectModal(
                    false
                  );

                  setSongToAdd(
                    null
                  );
                }}
              >

                Cancel

              </button>

            </div>

          </div>

        </div>

      )}

      {/* =====================================================
          CLEAR HISTORY MODAL
      ===================================================== */}

      {showClearHistoryConfirm && (

        <div className="confirm-modal-backdrop">

          <div className="confirm-modal">

            <h3>

              Clear History?

            </h3>

            <p>

              This will remove all recently played songs.

            </p>

            <div className="confirm-modal-actions">

              <button
                className="cancel-btn"
                onClick={
                  cancelClearHistory
                }
              >

                Cancel

              </button>

              <button
                className="confirm-btn"
                onClick={
                  confirmClearHistory
                }
              >

                Clear

              </button>

            </div>

          </div>

        </div>

      )}

      {/* =====================================================
          LOGOUT MODAL
      ===================================================== */}

      {showLogoutConfirm && (

        <div className="confirm-modal-backdrop">

          <div className="confirm-modal">

            <h3>

              Confirm Logout

            </h3>

            <p>

              Are you sure you want to logout from

              <strong>

                {" "}
                {user.email}

              </strong>

              ?

            </p>

            <div className="confirm-modal-actions">

              <button
                className="cancel-btn"
                onClick={() =>
                  setShowLogoutConfirm(
                    false
                  )
                }
              >

                Cancel

              </button>

              <button
                className="confirm-btn"
                onClick={
                  confirmLogout
                }
              >

                Logout

              </button>

            </div>

          </div>

        </div>

      )}

      {/* =====================================================
          DELETE PLAYLIST MODAL
      ===================================================== */}

      {showDeletePlaylistConfirm && (

        <div className="confirm-modal-backdrop">

          <div className="confirm-modal">

            <h3>

              Delete Playlist?

            </h3>

            <p>

              Are you sure you want to permanently delete

              <strong>

                {" "}
                {playlists[
                  playlistToDeleteIndex
                ]?.name ||
                  "this playlist"}

              </strong>

              ?

            </p>

            <div className="confirm-modal-actions">

              <button
                className="cancel-btn"
                onClick={
                  cancelDeletePlaylist
                }
              >

                Cancel

              </button>

              <button
                className="confirm-btn"
                onClick={
                  confirmDeletePlaylist
                }
              >

                Delete

              </button>

            </div>

          </div>

        </div>

      )}

      {/* =====================================================
          CLEAR SEARCH HISTORY MODAL
      ===================================================== */}

      {showClearSearchHistoryConfirm && (

        <div className="confirm-modal-backdrop">

          <div className="confirm-modal">

            <h3>

              Clear Search History?

            </h3>

            <p>

              Are you sure you want to delete all search history?

            </p>

            <div className="confirm-modal-actions">

              <button
                className="cancel-btn"
                onClick={() =>
                  setShowClearSearchHistoryConfirm(
                    false
                  )
                }
              >

                Cancel

              </button>

              <button
                className="confirm-btn"
                onClick={
                  confirmClearSearchHistory
                }
              >

                Clear

              </button>

            </div>

          </div>

        </div>

      )}

      {/* =====================================================
          MUSIC PLAYER
      ===================================================== */}

      {currentSong && (

        <MemoMusicPlayer

          videoId={
            currentSong
          }

          songTitle={
            currentSongTitle
          }

          onNext={
            playNextSong
          }

          onPrev={
            playPrevSong
          }

          onEnd={
            handleSongEnd
          }

        />

      )}

    </div>

  );

}

export default App;