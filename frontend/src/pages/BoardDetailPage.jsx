import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import ErrorBanner from "../components/ErrorBanner";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import PinCard from "../components/PinCard";

export default function BoardDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editTitleError, setEditTitleError] = useState("");
  const [editError, setEditError] = useState("");
  const [savingBoard, setSavingBoard] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deletingBoard, setDeletingBoard] = useState(false);

  const fetchBoard = useCallback(async () => {
    setLoading(true);
    setError("");
    setAccessDenied(false);
    try {
      const data = await api.get(`/boards/${id}`);
      setBoard(data);
    } catch (err) {
      if (err.status === 403 || err.status === 404) {
        setAccessDenied(true);
      }
      setError(err.message || "Could not load this board.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBoard();
  }, [fetchBoard]);

  function openEditModal() {
    if (!board) return;
    setEditTitle(board.title);
    setEditDescription(board.description || "");
    setEditTitleError("");
    setEditError("");
    setEditOpen(true);
  }

  async function handleUpdateBoard(event) {
    event.preventDefault();
    const cleanedTitle = editTitle.trim();
    if (!cleanedTitle) {
      setEditTitleError("Board title is required.");
      return;
    }
    if (cleanedTitle.length > 120) {
      setEditTitleError("Board title must be 120 characters or fewer.");
      return;
    }

    setEditTitleError("");
    setEditError("");
    setSavingBoard(true);
    try {
      const updated = await api.put(`/boards/${board.id}`, {
        title: cleanedTitle,
        description: editDescription.trim(),
      });
      setBoard((prev) => ({
        ...prev,
        title: updated.title,
        description: updated.description,
      }));
      setEditOpen(false);
    } catch (err) {
      setEditError(err.message || "Could not update board.");
    } finally {
      setSavingBoard(false);
    }
  }

  async function handleDeleteBoard() {
    if (!board) return;
    setDeletingBoard(true);
    setDeleteError("");
    try {
      await api.delete(`/boards/${board.id}`);
      navigate("/boards", { replace: true });
    } catch (err) {
      setDeleteError(err.message || "Could not delete board.");
      setDeletingBoard(false);
    }
  }

  function handlePinUpdated(updatedPin) {
    setBoard((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        pins: prev.pins.map((p) => (p.id === updatedPin.id ? updatedPin : p)),
      };
    });
  }

  function handlePinRemoved(pinId) {
    setBoard((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        pins: prev.pins.filter((p) => p.id !== pinId),
      };
    });
  }

  if (loading) {
    return <LoadingSpinner label="Loading board..." />;
  }

  if (accessDenied || !board) {
    return (
      <section>
        <Link to="/boards" className="breadcrumb-link">
          &larr; Back to Boards
        </Link>
        <div className="empty-state">
          <h3>Board unavailable</h3>
          <p>{error || "This board could not be found or you do not have access to it."}</p>
          <div className="header-actions" style={{ justifyContent: "center" }}>
            <Link to="/boards" className="btn btn-primary">
              Go to your boards
            </Link>
            {!accessDenied && (
              <button type="button" className="btn btn-secondary" onClick={fetchBoard}>
                Retry
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section>
      <Link to="/boards" className="breadcrumb-link">
        &larr; Back to Boards
      </Link>

      <div className="page-header">
        <div>
          <h1 className="page-title">{board.title}</h1>
          <p className="page-subtitle">
            {board.description || "No description added yet."} &middot;{" "}
            {board.pins.length} {board.pins.length === 1 ? "pin" : "pins"}
          </p>
        </div>

        <div className="header-actions">
          <Link to={`/search?boardId=${board.id}`} className="btn btn-accent">
            + Add Artworks
          </Link>
          <button type="button" className="btn btn-secondary" onClick={openEditModal}>
            Edit board
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setDeleteError("");
              setDeleteOpen(true);
            }}
          >
            Delete
          </button>
        </div>
      </div>

      {board.pins.length === 0 ? (
        <div className="empty-state">
          <h3>This board has no pins yet</h3>
          <p>Search the Art Institute of Chicago collection and pin artworks here.</p>
          <Link to={`/search?boardId=${board.id}`} className="btn btn-primary">
            Explore Artworks
          </Link>
        </div>
      ) : (
        <div className="card-grid">
          {board.pins.map((pin) => (
            <PinCard
              key={pin.id}
              pin={pin}
              onPinUpdated={handlePinUpdated}
              onPinRemoved={handlePinRemoved}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={editOpen}
        title="Edit board"
        onClose={() => !savingBoard && setEditOpen(false)}
      >
        <form className="form-stack" onSubmit={handleUpdateBoard} noValidate>
          <ErrorBanner message={editError} />

          <div className="field">
            <label htmlFor="edit-board-title" className="field-label">
              Board title
            </label>
            <input
              id="edit-board-title"
              type="text"
              className={`input${editTitleError ? " invalid" : ""}`}
              maxLength={120}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              disabled={savingBoard}
            />
            {editTitleError && <span className="field-error">{editTitleError}</span>}
          </div>

          <div className="field">
            <label htmlFor="edit-board-description" className="field-label">
              Description (optional)
            </label>
            <textarea
              id="edit-board-description"
              className="textarea"
              maxLength={2000}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              disabled={savingBoard}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setEditOpen(false)}
              disabled={savingBoard}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={savingBoard}>
              {savingBoard ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={deleteOpen}
        title="Delete this board?"
        onClose={() => !deletingBoard && setDeleteOpen(false)}
      >
        <div className="form-stack">
          <ErrorBanner message={deleteError} />
          <p style={{ margin: 0, color: "var(--text-muted)" }}>
            This will permanently delete <strong>{board.title}</strong> and all{" "}
            {board.pins.length} saved {board.pins.length === 1 ? "pin" : "pins"} inside it.
          </p>
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setDeleteOpen(false)}
              disabled={deletingBoard}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDeleteBoard}
              disabled={deletingBoard}
            >
              {deletingBoard ? "Deleting..." : "Delete board"}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
