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
