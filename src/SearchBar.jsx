import React, { useEffect, useRef, useState } from "react";
import "./SearchBar.css";

function SearchBar({
  onSearch,
  searchHistory = [],
  onDeleteHistory,
  onShowClearConfirm,
}) {
  const [query, setQuery] = useState("");
  const [showHistory, setShowHistory] = useState(false);

  const wrapperRef = useRef(null);

  /* =========================================
     SEARCH SUBMIT
  ========================================= */

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmed = query.trim();

    if (trimmed) {
      onSearch(trimmed);

      setShowHistory(false);
    }
  };

  /* =========================================
     HISTORY CLICK
  ========================================= */

  const handleHistoryClick = (historyQuery) => {
    setQuery(historyQuery);

    onSearch(historyQuery);

    setShowHistory(false);
  };

  /* =========================================
     DELETE HISTORY ITEM
  ========================================= */

  const handleDeleteItem = (e, historyQuery) => {
    e.stopPropagation();

    onDeleteHistory(historyQuery);
  };

  /* =========================================
     CLEAR HISTORY
  ========================================= */

  const handleClearClick = () => {
    onShowClearConfirm();
  };

  /* =========================================
     OUTSIDE CLICK
  ========================================= */

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target)
      ) {
        setShowHistory(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener(
      "touchstart",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "touchstart",
        handleOutsideClick
      );
    };
  }, []);

  return (
    <div
      className="search-bar-wrapper"
      ref={wrapperRef}
    >
      <form
        onSubmit={handleSubmit}
        className="search-bar"
      >
        <input
          type="text"
          placeholder="Search for a song..."
          value={query}
          onChange={(e) =>
            setQuery(e.target.value)
          }
          onFocus={() =>
            setShowHistory(true)
          }
          onClick={() =>
            setShowHistory(true)
          }
        />

        <button type="submit">
          Search
        </button>
      </form>

      {showHistory &&
        searchHistory.length > 0 && (
          <div className="search-history-dropdown">
            {searchHistory.map(
              (item, index) => (
                <div
                  key={index}
                  className="history-item"
                >
                  <div
                    className="history-text"
                    onClick={() =>
                      handleHistoryClick(item)
                    }
                  >
                    <span className="history-icon">
                      🕐
                    </span>

                    <span className="history-query">
                      {item}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="history-delete-btn"
                    title="Delete"
                    onClick={(e) =>
                      handleDeleteItem(
                        e,
                        item
                      )
                    }
                  >
                    ✕
                  </button>
                </div>
              )
            )}

            <div className="history-clear">
              <button
                type="button"
                className="clear-all-btn"
                onClick={handleClearClick}
              >
                Clear all history
              </button>
            </div>
          </div>
        )}
    </div>
  );
}

export default SearchBar;