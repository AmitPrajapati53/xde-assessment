import { useState } from "react";
import { api, resolveImageUrl } from "../api/client";

export default function PinCard({ pin, onPinUpdated, onPinRemoved }) {
  const [imgFailed, setImgFailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [noteDraft, setNoteDraft] = useState(pin.note || "");
  const [savingNote, setSavingNote] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const imageSrc = resolveImageUrl(pin.image_url);

  function startEditing() {
    setNoteDraft(pin.note || "");
    setErrorMsg("");
    setEditing(true);
  }

  function cancelEditing() {
    setNoteDraft(pin.note || "");
    setErrorMsg("");
    setEditing(false);
  }

  async function handleSaveNote(event) {
    event.preventDefault();
    if (noteDraft.length > 1000) {
      setErrorMsg("Note must be 1000 characters or fewer.");
      return;
    }

    setSavingNote(true);
    setErrorMsg("");
    try {
      const updated = await api.patch(`/pins/${pin.id}`, { note: noteDraft.trim() });
      onPinUpdated(updated);
      setEditing(false);
    } catch (err) {
      setErrorMsg(err.message || "Could not update note.");
    } finally {
      setSavingNote(false);
    }
  }

  async function handleRemove() {
    setRemoving(true);
    setErrorMsg("");
    try {
      await api.delete(`/pins/${pin.id}`);
      onPinRemoved(pin.id);
    } catch (err) {
      setErrorMsg(err.message || "Could not remove pin.");
      setRemoving(false);
    }
  }

  return (
    <article className="card">
      <div className="card-media">
        {imageSrc && !imgFailed ? (
          <img
            src={imageSrc}
            alt={pin.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="card-placeholder">Image unavailable</div>
        )}
      </div>

      <div className="card-body">
        <h3 className="card-title">{pin.title}</h3>
        <p className="card-subtitle">{pin.artist}</p>

        {editing ? (
          <form className="form-stack" onSubmit={handleSaveNote}>
            <textarea
              className="textarea"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Write a note about this artwork..."
              maxLength={1000}
              disabled={savingNote}
            />
            <div className="card-actions-row">
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={savingNote}
              >
                {savingNote ? "Saving..." : "Save note"}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={cancelEditing}
                disabled={savingNote}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="pin-note-box">
            {pin.note ? (
              pin.note
            ) : (
              <span className="pin-note-empty">No note added yet.</span>
            )}
          </div>
        )}

        {errorMsg && <span className="inline-status error">{errorMsg}</span>}

        {!editing && (
          <div className="card-footer">
            <div className="card-actions-row">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={startEditing}
                disabled={removing}
              >
                {pin.note ? "Edit note" : "Add note"}
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleRemove}
                disabled={removing}
              >
                {removing ? "Removing..." : "Remove"}
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
