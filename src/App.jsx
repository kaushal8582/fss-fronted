import { useEffect, useState } from "react";
import Login from "./components/Login";
import DownloadApp from "./pages/DownloadApp";
import { checkAuth, logout, clearStoredToken } from "./api/client";

export default function App() {
  const [authenticated, setAuthenticated] = useState(null);

  useEffect(() => {
    checkAuth()
      .then(() => setAuthenticated(true))
      .catch(() => {
        clearStoredToken();
        setAuthenticated(false);
      });
  }, []);

  async function handleLogout() {
    await logout();
    setAuthenticated(false);
  }

  if (authenticated === null) {
    return <div className="login-page">Loading...</div>;
  }

  if (!authenticated) {
    return <Login onLogin={() => setAuthenticated(true)} />;
  }

  return (
    <>
      <header className="app-header">
        <h1>FSSAI PDF Download</h1>
        <button type="button" onClick={handleLogout}>
          Log out
        </button>
      </header>
      <DownloadApp />
    </>
  );
}
