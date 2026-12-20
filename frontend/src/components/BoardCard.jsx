import { useState } from "react";
import { Link } from "react-router-dom";
import { resolveImageUrl } from "../api/client";

export default function BoardCard({ board }) {
  const [imgFailed, setImgFailed] = useState(false);
  const countLabel = `${board.pin_count} ${board.pin_count === 1 ? "pin" : "pins"}`;
  const coverSrc = resolveImageUrl(board.cover_image_url);

  return (
    <Link to={`/boards/${board.id}`} className="card">
      <div className="card-media">
        {coverSrc && !imgFailed ? (
          <img
            src={coverSrc}
            alt={board.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="card-placeholder">No pins yet</div>
        )}
        <span className="card-badge">{countLabel}</span>
      </div>

      <div className="card-body">
        <h2 className="card-title">{board.title}</h2>
        <p className="card-description">
          {board.description || "No description added yet."}
        </p>
      </div>
    </Link>
  );
}
