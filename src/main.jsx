import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App.jsx";

import "bootstrap/dist/css/bootstrap.min.css";

import "./index.css";
import "./App.css";
import "./MusicPlayer.css";
import "./SearchBar.css";
import "./SongList.css";
import "./TabStyles.css";
import "./Login.css";
import "./Playlist.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <div className="app-fade-in">
      <App />
    </div>
  </React.StrictMode>
);