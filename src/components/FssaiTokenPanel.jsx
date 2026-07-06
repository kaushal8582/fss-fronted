import { useState } from "react";
import { updateFssaiCredentials } from "../api/client";

export default function FssaiTokenPanel({ onSaved, onCancel }) {
  const [bearerToken, setBearerToken] = useState("");
  const [xAuthUserId, setXAuthUserId] = useState("");
  const [cookie, setCookie] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await updateFssaiCredentials({
        bearerToken,
        xAuthUserId: xAuthUserId || undefined,
        cookie: cookie || undefined,
      });
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save FSSAI credentials");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="token-panel">
      <h3>FSSAI session expired</h3>
      <p>
        Paste a fresh Bearer token and x-auth-user-id from browser DevTools
        (Network tab on foscos.fssai.gov.in). Include the session Cookie too —
        license downloads usually need it.
      </p>
      {error && <div className="error">{error}</div>}
      <form onSubmit={handleSave}>
        <div className="form-row">
          <label htmlFor="bearerToken">Bearer token</label>
          <textarea
            id="bearerToken"
            value={bearerToken}
            onChange={(e) => setBearerToken(e.target.value)}
            placeholder="Paste JWT bearer token (with or without Bearer prefix)"
            required
          />
        </div>
        <div className="form-row">
          <label htmlFor="xAuthUserId">x-auth-user-id</label>
          <input
            id="xAuthUserId"
            value={xAuthUserId}
            onChange={(e) => setXAuthUserId(e.target.value)}
            placeholder="e.g. 30250112118764496"
          />
        </div>
        <div className="form-row">
          <label htmlFor="cookie">Cookie (recommended for license downloads)</label>
          <textarea
            id="cookie"
            value={cookie}
            onChange={(e) => setCookie(e.target.value)}
            placeholder="Paste Cookie header from foscos.fssai.gov.in DevTools"
          />
        </div>
        <div className="token-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Saving..." : "Save token & retry"}
          </button>
          {onCancel && (
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
