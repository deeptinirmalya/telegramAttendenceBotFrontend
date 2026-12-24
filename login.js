document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("login-form");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const rememberMeInput = document.getElementById("remember-me");
  const togglePasswordBtn = document.getElementById("toggle-password");
  const submitBtn = document.getElementById("submit-btn");
  const statusMessage = document.getElementById("status-message");

  function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.remove("is-error", "is-success");
    statusMessage.classList.add("visible", isError ? "is-error" : "is-success");
  }

  function clearStatus() {
    statusMessage.textContent = "";
    statusMessage.classList.remove("visible", "is-error", "is-success");
  }

  togglePasswordBtn.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
    togglePasswordBtn.setAttribute(
      "aria-label",
      isHidden ? "Hide password" : "Show password"
    );
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearStatus();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    const remember_me = rememberMeInput.checked;

    if (username.length < 3 || username.length > 50) {
      showStatus("Username must be between 3 and 50 characters.", true);
      usernameInput.focus();
      return;
    }

    if (!password || password.length > 128) {
      showStatus("Password is required and must be at most 128 characters.", true);
      passwordInput.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Signing in...";

    try {
      const response = await apiRequest("admin/login", {
        method: "POST",
        body: JSON.stringify({
          username,
          password,
          remember_me,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (result.success) {
        if (result.data?.csrf_token) {
          localStorage.setItem(CONFIG.CSRF_COOKIE_NAME, result.data.csrf_token);
        }
        const role = result.data?.role ? ` (${result.data.role})` : "";
        showStatus(`${result.message || "Login successful"}${role}.`, false);
        window.location.href = "dashboard.html";
      } else {
        showStatus(result.message || result.error || "Login failed.", true);
      }
    } catch (error) {
      showStatus("Unable to reach the server. Please try again.", true);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Sign In";
    }
  });
});
