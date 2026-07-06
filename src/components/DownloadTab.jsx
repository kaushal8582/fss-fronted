import { useState } from "react";
import { downloadPdf } from "../api/client";
import FssaiTokenPanel from "./FssaiTokenPanel";

export default function DownloadTab({ type, title, description }) {
  const [number, setNumber] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showTokenPanel, setShowTokenPanel] = useState(false);
  const [pendingRetry, setPendingRetry] = useState(false);

  async function runDownload(retryAfterToken = false) {
    const trimmed = number.trim();
    if (!trimmed) {
      setError("Enter a registration or certificate number");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const result = await downloadPdf(type, trimmed);
      setShowTokenPanel(false);
      setPendingRetry(false);
      const details = [
        "PDF saved to your device.",
        result.refId ? `refId: ${result.refId}` : null,
        result.companyName ? `Company: ${result.companyName}` : null,
      ]
        .filter(Boolean)
        .join(" ");
      setSuccess(details);
    } catch (err) {
      if (err.authExpired) {
        setShowTokenPanel(true);
        setPendingRetry(retryAfterToken);
        setError(err.message || "FSSAI session expired. Update token below.");
      } else {
        setError(err.message || "Download failed");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleTokenSaved() {
    setShowTokenPanel(false);
    if (pendingRetry || number.trim()) {
      await runDownload(true);
    }
  }

  return (
    <div className="panel">
      <h2>{title}</h2>
      <p>{description}</p>

      {showTokenPanel && (
        <FssaiTokenPanel
          onSaved={handleTokenSaved}
          onCancel={() => setShowTokenPanel(false)}
        />
      )}

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div className="form-row">
        <label htmlFor={`${type}-number`}>Certificate / registration number</label>
        <input
          id={`${type}-number`}
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="14-digit number, 13-digit prefix, or refId"
        />
      </div>

      <button
        type="button"
        className="btn btn-primary"
        disabled={loading}
        onClick={() => runDownload(false)}
      >
        {loading ? "Downloading..." : "Download PDF"}
      </button>
    </div>
  );
}
