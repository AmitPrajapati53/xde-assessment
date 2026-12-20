import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import ArtworkCard from "../components/ArtworkCard";
import ErrorBanner from "../components/ErrorBanner";
import LoadingSpinner from "../components/LoadingSpinner";

const PAGE_LIMIT = 12;

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeQuery = (searchParams.get("q") || "").trim();
  const parsedPage = Number.parseInt(searchParams.get("page") || "1", 10);
  const activePage = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
  const preferredBoardId = searchParams.get("boardId") || "";

  const [queryInput, setQueryInput] = useState(activeQuery);
  const [queryError, setQueryError] = useState("");

  const [boards, setBoards] = useState([]);
  const [boardsLoading, setBoardsLoading] = useState(true);
  const [selectedBoardId, setSelectedBoardId] = useState(preferredBoardId);

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    setQueryInput(activeQuery);
  }, [activeQuery]);

  // Load user's boards for the "Save to board" picker
  useEffect(() => {
    let active = true;
    async function loadBoards() {
      setBoardsLoading(true);
      try {
        const list = await api.get("/boards");
        if (!active) return;
        setBoards(list);
        if (list.length > 0) {
          const hasPreferred =
            preferredBoardId && list.some((b) => String(b.id) === String(preferredBoardId));
          setSelectedBoardId(hasPreferred ? String(preferredBoardId) : String(list[0].id));
        } else {
          setSelectedBoardId("");
        }
      } catch {
        if (active) setBoards([]);
      } finally {
        if (active) setBoardsLoading(false);
      }
    }
    loadBoards();
    return () => {
      active = false;
    };
  }, [preferredBoardId]);

  const runSearch = useCallback(async (query, page) => {
    if (!query) {
      setItems([]);
      setPagination(null);
      setSearchError("");
      return;
    }

    setSearching(true);
    setSearchError("");
    try {
      const params = new URLSearchParams({
        q: query,
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      const data = await api.get(`/search?${params.toString()}`);
      setItems(data.items);
      setPagination(data.pagination);
    } catch (err) {
      setItems([]);
      setPagination(null);
      setSearchError(err.message || "Artwork search failed. Please try again.");
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    runSearch(activeQuery, activePage);
  }, [activeQuery, activePage, runSearch]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    const cleaned = queryInput.trim();
    if (!cleaned) {
      setQueryError("Enter a keyword to search (e.g. monet, cats, landscape).");
      return;
    }
    setQueryError("");

    const next = new URLSearchParams();
    next.set("q", cleaned);
    next.set("page", "1");
    if (selectedBoardId) next.set("boardId", selectedBoardId);
    setSearchParams(next);
  }

  function goToPage(nextPage) {
    const next = new URLSearchParams();
    next.set("q", activeQuery);
    next.set("page", String(nextPage));
    if (selectedBoardId) next.set("boardId", selectedBoardId);
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Explore Art</h1>
          <p className="page-subtitle">
            Search the Art Institute of Chicago collection and pin works to your boards.
          </p>
        </div>
      </div>

      <div className="search-toolbar">
        <form className="field" onSubmit={handleSearchSubmit} noValidate>
          <label htmlFor="search-input" className="field-label">
            Search artworks
          </label>
          <div className="search-form">
            <input
              id="search-input"
              type="search"
              className={`input${queryError ? " invalid" : ""}`}
              placeholder="Try 'monet', 'cats', 'woodblock', 'impressionism'..."
              value={queryInput}
              onChange={(e) => {
                setQueryInput(e.target.value);
                if (queryError) setQueryError("");
              }}
            />
            <button type="submit" className="btn btn-primary" disabled={searching}>
              {searching ? "Searching..." : "Search"}
            </button>
          </div>
          {queryError && <span className="field-error">{queryError}</span>}
        </form>

        <div className="field board-picker">
          <label htmlFor="target-board" className="field-label">
            Save pins to board
          </label>
          {boardsLoading ? (
            <select id="target-board" className="select" disabled>
              <option>Loading boards...</option>
            </select>
          ) : boards.length === 0 ? (
            <Link to="/boards" className="btn btn-secondary">
              Create a board first
            </Link>
          ) : (
            <select
              id="target-board"
              className="select"
              value={selectedBoardId}
              onChange={(e) => setSelectedBoardId(e.target.value)}
            >
              {boards.map((board) => (
                <option key={board.id} value={String(board.id)}>
                  {board.title}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <ErrorBanner
        message={searchError}
        onRetry={activeQuery ? () => runSearch(activeQuery, activePage) : undefined}
      />

      {searching ? (
        <LoadingSpinner label={`Searching artworks for "${activeQuery}"...`} />
      ) : !activeQuery ? (
        <div className="empty-state">
          <h3>Find inspiration for your mood boards</h3>
          <p>
            Search by artist, subject, medium, or style. Your backend fetches curated
            artwork details and images from the Art Institute of Chicago.
          </p>
        </div>
      ) : items.length === 0 && !searchError ? (
        <div className="empty-state">
          <h3>No artworks found</h3>
          <p>
            No results matched &ldquo;{activeQuery}&rdquo;. Try a broader keyword like
            &ldquo;monet&rdquo;, &ldquo;portrait&rdquo;, or &ldquo;flowers&rdquo;.
          </p>
        </div>
      ) : (
        <>
          <div className="card-grid">
            {items.map((artwork) => (
              <ArtworkCard
                key={artwork.external_id}
                artwork={artwork}
                selectedBoardId={selectedBoardId}
                hasBoards={boards.length > 0}
              />
            ))}
          </div>

          {pagination && pagination.total_pages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={!pagination.has_prev}
                onClick={() => goToPage(pagination.page - 1)}
              >
                &larr; Previous
              </button>
              <span className="pagination-info">
                Page {pagination.page} of {pagination.total_pages} ({pagination.total} results)
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={!pagination.has_next}
                onClick={() => goToPage(pagination.page + 1)}
              >
                Next &rarr;
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
