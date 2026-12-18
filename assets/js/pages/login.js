//login.js
(() => {
  "use strict";
  const app = window.SiKeMaSnt;
  if (!app?.active) return;

  const { data, saveData, setSession, normalizeUsername, notify, toast } = app;
  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const role = document.getElementById("loginRole")?.value || "santri";
    const username = normalizeUsername(
      document.getElementById("loginEmail")?.value,
    );
    const password = document.getElementById("loginPassword")?.value || "";
    const account = data.accounts[role];
    let student = null;

    if (role === "admin") {
      const valid =
        username === normalizeUsername(account.username) &&
        password === account.password;
      if (!valid) {
        await notify(
          "error",
          "Login gagal",
          "Username atau password Admin tidak sesuai.",
        );
        return;
      }
    } else if (role === "santri") {
      student = data.students.find(
        (item) => normalizeUsername(item.username) === username,
      );

      if (!username || !student) {
        await notify(
          "error",
          "Username belum terhubung",
          "Gunakan username yang telah dibuat Ustadz/Admin pada Data Santri.",
        );
        return;
      }
      if (student.status !== "Aktif") {
        await notify(
          "warning",
          "Akun tidak aktif",
          "Hubungi Admin atau Ustadz untuk mengaktifkan data santri.",
        );
        return;
      }

      const savedPassword = student.password || account.password;
      if (password !== savedPassword) {
        await notify(
          "error",
          "Login gagal",
          "Password tidak sesuai dengan akun Santri ini.",
        );
        return;
      }
    } else {
      await notify(
        "error",
        "Peran tidak valid",
        "Pilih jenis akun yang tersedia.",
      );
      return;
    }

    const now = new Date().toISOString();
    account.lastLogin = now;
    if (student) student.lastLogin = now;
    saveData();
    setSession({ username, role, loggedInAt: now });

    await toast("Login berhasil.");
    window.location.href =
      role === "admin" ? "../admin/dashboardadmin.html" : "../dashboarduser.html";
  });

  // Tombol tampil/sembunyikan password.
  const toggle = document.querySelector("[data-password-toggle]");
  toggle?.addEventListener("click", () => {
    const input = document.getElementById(toggle.dataset.passwordToggle);
    if (!input) return;

    input.type = input.type === "password" ? "text" : "password";
    toggle.innerHTML =
      input.type === "password"
        ? '<i class="fa-regular fa-eye"></i>'
        : '<i class="fa-regular fa-eye-slash"></i>';
  });
})();
