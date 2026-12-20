export default function ErrorBanner({ message, onRetry, variant = "error" }) {
  if (!message) return null;
  const className = variant === "success" ? "banner banner-success" : "banner banner-error";

  return (
    <div className={className} role={variant === "success" ? "status" : "alert"}>
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
