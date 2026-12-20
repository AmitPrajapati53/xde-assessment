import { useEffect, useState } from "react";
import { api, resolveImageUrl } from "../api/client";

export default function ArtworkCard({ artwork, selectedBoardId, hasBoards }) {
  const [imgFailed, setImgFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success" | "error", text: string }
  const imageSrc = resolveImageUrl(artwork.image_url);

  // Reset per-card save badge when user switches target board
  useEffect(() => {
    setStatus(null);
  }, [selectedBoardId]);

  async function handleSaveToBoard() {
    if (!selectedBoardId) return;

    setSaving(true);
    setStatus(null);
    try {
      await api.post(`/boards/${selectedBoardId}/pins`, {
        external_id: artwork.external_id,
        title: artwork.title,
        artist: artwork.artist,
        image_url: artwork.image_url || "",
        note: "",
      });
      setStatus({ type: "success", text: "Saved to board!" });
    } catch (err) {
      if (err.status === 409) {
        setStatus({ type: "error", text: "Already saved on this board." });
      } else {
        setStatus({ type: "error", text: err.message || "Could not save artwork." });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="card">
      <div className="card-media">
        {imageSrc && !imgFailed ? (
          <img
            src={imageSrc}
            alt={artwork.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="card-placeholder">Image unavailable</div>
        )}
      </div>

      <div className="card-body">
        <h3 className="card-title">{artwork.title}</h3>
        <p className="card-subtitle">{artwork.artist}</p>

        <div className="card-footer">
          {status && (
            <span className={`inline-status ${status.type}`}>{status.text}</span>
          )}
          <button
            type="button"
            className="btn btn-accent btn-sm btn-block"
            onClick={handleSaveToBoard}
            disabled={!hasBoards || !selectedBoardId || saving || status?.type === "success"}
          >
            {saving
              ? "Saving..."
              : status?.type === "success"
                ? "Saved"
                : "Save to board"}
          </button>
        </div>
      </div>
    </article>
  );
}
