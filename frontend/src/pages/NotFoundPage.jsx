import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="auth-wrapper">
      <div className="empty-state" style={{ maxWidth: 460, width: "100%" }}>
        <h3>Page not found</h3>
        <p>The page you are looking for doesn&apos;t exist or has moved.</p>
        <Link to="/boards" className="btn btn-primary">
          Go to Boards
        </Link>
      </div>
    </div>
  );
}
