import axios from "axios";

const TOKEN_KEY = "download_app_token";

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || "/api").trim(),
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function login(password) {
  const { data } = await api.post("/auth/login", { password });
  if (data.token) {
    localStorage.setItem(TOKEN_KEY, data.token);
  }
  return data;
}

export async function logout() {
  try {
    await api.post("/auth/logout");
  } finally {
    clearStoredToken();
  }
}

export async function checkAuth() {
  const { data } = await api.get("/auth/me");
  return data;
}

export async function fetchFssaiStatus() {
  const { data } = await api.get("/fssai/status");
  return data;
}

export async function updateFssaiCredentials(credentials) {
  const { data } = await api.put("/fssai/credentials", credentials);
  return data;
}

async function parseBlobError(err) {
  const blob = err.response?.data;
  if (blob instanceof Blob) {
    const text = await blob.text();
    try {
      return JSON.parse(text);
    } catch {
      return { error: text || "Download failed" };
    }
  }
  return err.response?.data || { error: err.message };
}

function savePdfBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function filenameFromHeaders(headers, fallback) {
  const disposition = headers["content-disposition"] || "";
  const match = disposition.match(/filename="([^"]+)"/);
  return match ? match[1] : fallback;
}

export async function downloadPdf(type, number) {
  const path = type === "license" ? "/download/license" : "/download/registration";

  try {
    const response = await api.post(
      path,
      { number },
      { responseType: "blob", timeout: 120000 }
    );
    const filename = filenameFromHeaders(
      response.headers,
      `${type}-${number}.pdf`
    );
    savePdfBlob(response.data, filename);
    return {
      ok: true,
      refId: response.headers["x-ref-id"],
      companyName: response.headers["x-company-name"]
        ? decodeURIComponent(response.headers["x-company-name"])
        : "",
    };
  } catch (err) {
    if (err.code === "ECONNABORTED") {
      const error = new Error(
        "Download timed out after 2 minutes. Try again — the server may have been waking up."
      );
      error.isTimeout = true;
      throw error;
    }
    if (!err.response) {
      const error = new Error(
        err.message || "Network error — check your connection and try again."
      );
      error.isNetworkError = true;
      throw error;
    }
    const parsed = await parseBlobError(err);
    const error = new Error(parsed.error || "Download failed");
    error.authExpired = parsed.authExpired === true;
    error.status = err.response?.status;
    throw error;
  }
}
