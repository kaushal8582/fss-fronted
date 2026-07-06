import { useEffect, useState } from "react";
import DownloadTab from "../components/DownloadTab";
import { fetchFssaiStatus } from "../api/client";

export default function DownloadApp() {
  const [activeTab, setActiveTab] = useState("registration");
  const [status, setStatus] = useState(null);
  const [statusError, setStatusError] = useState("");

  useEffect(() => {
    fetchFssaiStatus()
      .then(setStatus)
      .catch((err) => {
        setStatusError(err.response?.data?.error || "Could not load FSSAI token status");
      });
  }, []);

  function statusClassName() {
    if (!status?.tokenHealth) return "status-banner";
    if (status.tokenHealth.expired) return "status-banner error";
    if (status.tokenHealth.warning) return "status-banner warning";
    return "status-banner";
  }

  function statusMessage() {
    if (statusError) return statusError;
    if (!status) return "Checking FSSAI token status...";
    if (!status.hasBearerToken || !status.hasXAuthUserId) {
      return "FSSAI token not configured yet. You can paste it when a download returns unauthorized.";
    }
    return status.tokenHealth?.message || "FSSAI token looks valid.";
  }

  return (
    <div className="container">
      <div className={statusClassName()}>{statusMessage()}</div>

      <div className="tabs">
        <button
          type="button"
          className={`tab ${activeTab === "registration" ? "active" : ""}`}
          onClick={() => setActiveTab("registration")}
        >
          Registration
        </button>
        <button
          type="button"
          className={`tab ${activeTab === "license" ? "active" : ""}`}
          onClick={() => setActiveTab("license")}
        >
          License
        </button>
      </div>

      {activeTab === "registration" ? (
        <DownloadTab
          type="registration"
          title="Download registration PDF"
          description="Enter a 14-digit registration number, 13-digit prefix, or refId. The PDF will be saved to your device."
        />
      ) : (
        <DownloadTab
          type="license"
          title="Download license PDF"
          description="Enter a license certificate number, 13-digit prefix, or refId. The PDF will be saved to your device."
        />
      )}
    </div>
  );
}
