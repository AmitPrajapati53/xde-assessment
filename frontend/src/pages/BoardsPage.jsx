import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import BoardCard from "../components/BoardCard";
import ErrorBanner from "../components/ErrorBanner";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";

export default function BoardsPage() {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [titleError, setTitleError] = useState("");
  const [formError, setFormError] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchBoards = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.get("/boards");
      setBoards(data);
    } catch (err) {
      setError(err.message || "Could not load your boards.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBoards();
  }, [fetchBoards]);

  function openCreateModal() {
    setTitle("");
    setDescription("");
    setTitleError("");
    setFormError("");
    setModalOpen(true);
  }

  async function handleCreateBoard(event) {
    event.preventDefault();
    const cleanedTitle = title.trim();
    if (!cleanedTitle) {
      setTitleError("Board title is required.");
      return;
    }
    if (cleanedTitle.length > 120) {
      setTitleError("Board title must be 120 characters or fewer.");
      return;
    }

    setTitleError("");
    setFormError("");
    setCreating(true);
    try {
      const created = await api.post("/boards", {
        title: cleanedTitle,
        description: description.trim(),
      });
      setBoards((prev) => [created, ...prev]);
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || "Could not create board.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Your Boards</h1>
          <p className="page-subtitle">
            Organize saved artworks into themed visual collections.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          + New Board
        </button>
      </div>

      <ErrorBanner message={error} onRetry={fetchBoards} />

      {loading ? (
        <LoadingSpinner label="Loading your boards..." />
      ) : boards.length === 0 && !error ? (
        <div className="empty-state">
          <h3>No mood boards yet</h3>
          <p>
            Create your first board, then search the Art Institute of Chicago collection
            to start pinning artworks.
          </p>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            Create your first board
          </button>
        </div>
      ) : (
        <div className="card-grid">
          {boards.map((board) => (
            <BoardCard key={board.id} board={board} />
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        title="Create a new board"
        onClose={() => !creating && setModalOpen(false)}
      >
        <form className="form-stack" onSubmit={handleCreateBoard} noValidate>
          <ErrorBanner message={formError} />

          <div className="field">
            <label htmlFor="board-title" className="field-label">
              Board title
            </label>
            <input
              id="board-title"
              type="text"
              className={`input${titleError ? " invalid" : ""}`}
              placeholder="e.g. Impressionist Light"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={creating}
            />
            {titleError && <span className="field-error">{titleError}</span>}
          </div>

          <div className="field">
            <label htmlFor="board-description" className="field-label">
              Description (optional)
            </label>
            <textarea
              id="board-description"
              className="textarea"
              placeholder="What mood, palette, or theme is this board exploring?"
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={creating}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
              disabled={creating}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? "Creating..." : "Create board"}
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
