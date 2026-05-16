import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
  memo,
} from "react";

import YouTube from "react-youtube";

import "./MusicPlayer.css";

function MusicPlayer({
  videoId,
  songTitle,
  onNext,
  onPrev,
  onEnd,
}) {

  const playerRef = useRef(null);

  const progressIntervalRef = useRef(null);

  const recoveryIntervalRef = useRef(null);

  const durationCheckRef = useRef(null);

  const lastTimeRef = useRef(0);

  /* =========================================================
     STATES
  ========================================================= */

  const [volume, setVolume] = useState(100);

  const [playing, setPlaying] = useState(true);

  const [currentTime, setCurrentTime] = useState(0);

  const [duration, setDuration] = useState(0);

  const [seeking, setSeeking] = useState(false);

  const [fadeState, setFadeState] = useState("in");

  const [userPaused, setUserPaused] =
    useState(false);

  /* =========================================================
     YOUTUBE OPTIONS
  ========================================================= */

  const opts = {
    height: "0",
    width: "0",

    playerVars: {
      autoplay: 1,

      playsinline: 1,

      disablekb: 1,

      fs: 0,

      iv_load_policy: 3,

      modestbranding: 1,

      rel: 0,

      controls: 0,

      suggestedQuality: "small",
    },
  };

  /* =========================================================
     UPDATE PROGRESS
  ========================================================= */

  const startProgressUpdater =
    useCallback(() => {

      if (progressIntervalRef.current) {
        clearInterval(
          progressIntervalRef.current
        );
      }

      progressIntervalRef.current =
        setInterval(() => {

          if (
            !playerRef.current ||
            seeking
          ) {
            return;
          }

          try {

            const current =
              playerRef.current.getCurrentTime();

            const rounded =
              Math.floor(current);

            /* Prevent useless rerenders */

            if (
              rounded !==
              lastTimeRef.current
            ) {

              lastTimeRef.current =
                rounded;

              setCurrentTime(current);
            }

          } catch (err) {}

        }, 1000); // reduced updates

    }, [seeking]);

  /* =========================================================
     STOP PROGRESS
  ========================================================= */

  const stopProgressUpdater = () => {

    if (progressIntervalRef.current) {

      clearInterval(
        progressIntervalRef.current
      );

      progressIntervalRef.current = null;
    }
  };

  /* =========================================================
     PLAYER READY
  ========================================================= */

  const onReady = (event) => {

    playerRef.current = event.target;

    try {

      event.target.setVolume(volume);

      event.target.playVideo();

    } catch (err) {}

    setPlaying(true);

    /* Duration checker */

    durationCheckRef.current =
      setInterval(() => {

        if (!playerRef.current) return;

        try {

          const dur =
            playerRef.current.getDuration();

          if (dur && dur > 0) {

            setDuration(dur);

            clearInterval(
              durationCheckRef.current
            );
          }

        } catch (err) {}

      }, 500);

    startProgressUpdater();

    /* Media Session */

    if ("mediaSession" in navigator) {

      navigator.mediaSession.metadata =
        new MediaMetadata({
          title:
            songTitle ||
            "Music Player",

          artist: "YouTube",

          album: "Music Player",
        });

      navigator.mediaSession
        .setActionHandler(
          "play",
          () => {

            if (playerRef.current) {

              playerRef.current.playVideo();
            }
          }
        );

      navigator.mediaSession
        .setActionHandler(
          "pause",
          () => {

            if (playerRef.current) {

              playerRef.current.pauseVideo();
            }
          }
        );

      navigator.mediaSession
        .setActionHandler(
          "nexttrack",
          () => {

            if (onNext) onNext();
          }
        );

      navigator.mediaSession
        .setActionHandler(
          "previoustrack",
          () => {

            if (onPrev) onPrev();
          }
        );
    }
  };

  /* =========================================================
     PLAYER STATE
  ========================================================= */

  const onStateChange = (event) => {

    /* Playing */

    if (event.data === 1) {

      setPlaying(true);

      setUserPaused(false);

      startProgressUpdater();
    }

    /* Paused */

    else if (event.data === 2) {

      setPlaying(false);

      stopProgressUpdater();
    }

    /* Ended */

    else if (event.data === 0) {

      stopProgressUpdater();

      if (typeof onEnd === "function") {
        onEnd();
      }
    }
  };

  /* =========================================================
     VOLUME
  ========================================================= */

  useEffect(() => {

    if (
      playerRef.current &&
      typeof playerRef.current.setVolume
      === "function"
    ) {

      playerRef.current.setVolume(volume);
    }

  }, [volume]);

  const handleVolumeChange = (e) => {

    const v =
      parseInt(e.target.value, 10);

    setVolume(v);
  };

  /* =========================================================
     BACKGROUND RECOVERY
  ========================================================= */

  useEffect(() => {

    recoveryIntervalRef.current =
      setInterval(() => {

        if (
          !playerRef.current ||
          userPaused
        ) {
          return;
        }

        try {

          const state =
            playerRef.current
              .getPlayerState();

          if (
            state === 2 &&
            document.hidden
          ) {

            playerRef.current
              .playVideo();
          }

        } catch (err) {}

      }, 4000); // reduced checks

    return () => {

      if (
        recoveryIntervalRef.current
      ) {

        clearInterval(
          recoveryIntervalRef.current
        );
      }
    };

  }, [userPaused]);

  /* =========================================================
     SONG CHANGE
  ========================================================= */

  useEffect(() => {

    setFadeState("out");

    stopProgressUpdater();

    setCurrentTime(0);

    setDuration(0);

    const timeout =
      setTimeout(() => {

        setFadeState("in");

      }, 180);

    return () =>
      clearTimeout(timeout);

  }, [videoId]);

  /* =========================================================
     CLEANUP
  ========================================================= */

  useEffect(() => {

    return () => {

      stopProgressUpdater();

      if (durationCheckRef.current) {

        clearInterval(
          durationCheckRef.current
        );
      }

      if (recoveryIntervalRef.current) {

        clearInterval(
          recoveryIntervalRef.current
        );
      }
    };

  }, []);

  /* =========================================================
     PLAY / PAUSE
  ========================================================= */

  const handlePlayPause = () => {

    if (!playerRef.current) return;

    try {

      if (playing) {

        playerRef.current.pauseVideo();

        setUserPaused(true);

      } else {

        playerRef.current.playVideo();

        setUserPaused(false);
      }

    } catch (err) {}
  };

  /* =========================================================
     SEEK
  ========================================================= */

  const handleSeek = (e) => {

    setSeeking(true);

    setCurrentTime(
      parseFloat(e.target.value)
    );
  };

  const handleSeekMouseUp = (e) => {

    const value =
      parseFloat(e.target.value);

    if (playerRef.current) {

      try {

        playerRef.current.seekTo(
          value,
          true
        );

      } catch (err) {}
    }

    setCurrentTime(value);

    setSeeking(false);
  };

  /* =========================================================
     FORMAT TIME
  ========================================================= */

  const formatTime = (sec) => {

    if (!sec) return "0:00";

    const m =
      Math.floor(sec / 60);

    const s =
      Math.floor(sec % 60)
        .toString()
        .padStart(2, "0");

    return `${m}:${s}`;
  };

  /* =========================================================
     UI
  ========================================================= */

  return (

    <div
      className={`music-player fade-${fadeState}`}
    >

      <YouTube
        videoId={videoId}
        opts={opts}
        onReady={onReady}
        onStateChange={onStateChange}
      />

      <div className="music-player-controls">

        <div className="top-controls">

          <button
            onClick={onPrev}
            aria-label="Previous"
            className="control-button"
          >

            ⏮

          </button>

          <button
            onClick={handlePlayPause}
            aria-label={
              playing
                ? "Pause"
                : "Play"
            }
            className="play-pause-btn"
          >

            {playing ? "⏸" : "▶"}

          </button>

          <button
            onClick={onNext}
            aria-label="Next"
            className="control-button"
          >

            ⏭

          </button>

        </div>

        {songTitle && (

          <div
            className="song-title-below"
            title={songTitle}
          >

            🎵 {songTitle}

          </div>
        )}

        <div className="bottom-controls">

          <span className="time-label">

            {formatTime(currentTime)}

          </span>

          <div className="seek-bar-container">

            <input
              type="range"
              min={0}
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              onMouseUp={
                handleSeekMouseUp
              }
              onTouchEnd={
                handleSeekMouseUp
              }
              className="seek-bar"
            />

          </div>

          <span className="time-label">

            {formatTime(duration)}

          </span>

          <div className="volume-container">

            <span
              style={{
                marginRight: 6,
              }}
            >
              🔊
            </span>

            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={
                handleVolumeChange
              }
              className="volume-bar"
              aria-label="Volume"
            />

          </div>

        </div>

      </div>

    </div>
  );
}

export default memo(MusicPlayer);