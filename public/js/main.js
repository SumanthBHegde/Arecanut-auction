// Shared logic
const API_URL = "/api";

// Check auth on protected pages
function requireAuth(role) {
  const token = localStorage.getItem("token");
  if (!token) window.location.href = "login.html";

  const user = JSON.parse(localStorage.getItem("user"));
  if (role && user.role !== role) {
    alert("Unauthorized access");
    window.location.href = "index.html";
  }
  return user;
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "index.html";
}

async function fetchWithAuth(url, options = {}) {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  if (res.status === 401 || res.status === 403) {
    alert("Session expired or unauthorized");
    logout();
  }
  return res;
}
