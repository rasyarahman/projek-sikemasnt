/* =========================================================
   CORE APLIKASI SIKEMASNT
   Fungsi: localStorage, sesi login, keamanan halaman,
   notifikasi, format data, navigasi, dan detail pengajuan.
   File ini dipakai bersama oleh halaman Santri dan Admin.
========================================================= */
(() => {
  "use strict";

  const STORAGE_KEY = "sikemasnt_app_data_v2";
  const SESSION_KEY = "sikemasnt_session_v1";
  const LEGACY_KEYS = ["sikemasnt_demo_data_v1"];

  const makeEmptyState = () => ({
    accounts: {
      admin: {
        username: "admin",
        password: "bismillah123",
        role: "admin",
        profile: {},
        lastLogin: "",
      },
      santri: {
        username: "",
        password: "santri12345",
        role: "santri",
        profile: {},
        lastLogin: "",
      },
    },
    students: [],
    requests: [],
  });

  LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));

  function loadData() {
    const defaults = makeEmptyState();

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
        return defaults;
      }

      const state = {
        accounts: {
          admin: {
            ...defaults.accounts.admin,
            ...(saved.accounts?.admin || {}),
            profile: { ...(saved.accounts?.admin?.profile || {}) },
          },
          santri: {
            ...defaults.accounts.santri,
            ...(saved.accounts?.santri || {}),
            username: "",
            password: defaults.accounts.santri.password,
            profile: { ...(saved.accounts?.santri?.profile || {}) },
          },
        },
        students: Array.isArray(saved.students) ? saved.students : [],
        requests: Array.isArray(saved.requests) ? saved.requests : [],
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return state;
    } catch (error) {
      console.error("Gagal membaca data SiKeMaSnt:", error);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }
  }

  const data = loadData();
  let session = readSession();
  let active = true;

  function readSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function setSession(nextSession) {
    session = nextSession;
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
  }

  function clearSession() {
    session = null;
    localStorage.removeItem(SESSION_KEY);
  }

  function normalizeUsername(value) {
    return String(value || "").trim().toLowerCase();
  }

  function getCurrentStudent() {
    if (!session || session.role !== "santri") return null;
    const username = normalizeUsername(session.username);
    if (!username) return null;

    return data.students.find(
      (student) => normalizeUsername(student.username) === username,
    ) || null;
  }

  // SweetAlert2 helpers untuk semua pesan aplikasi.
  function notify(icon, title, text = "") {
    if (window.Swal) {
      return window.Swal.fire({
        icon,
        title,
        text,
        confirmButtonText: "Mengerti",
        confirmButtonColor: "#0877c9",
      });
    }

    console.warn(`${title}: ${text}`);
    return Promise.resolve({ isConfirmed: false });
  }

  function toast(title, icon = "success") {
    if (window.Swal) {
      const popup = window.Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2600,
        timerProgressBar: true,
      });
      return popup.fire({ icon, title });
    }

    console.info(title);
    return Promise.resolve();
  }

  function confirmAction({
    title,
    text,
    confirmText = "Ya, lanjutkan",
    icon = "warning",
  }) {
    if (!window.Swal) return Promise.resolve({ isConfirmed: false });

    return window.Swal.fire({
      icon,
      title,
      text,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: "Batal",
      confirmButtonColor: "#0877c9",
      cancelButtonColor: "#6c757d",
      reverseButtons: true,
    });
  }

  function escapeHtml(value) {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return String(value ?? "").replace(/[&<>"']/g, (char) => entities[char]);
  }

  function formatDate(value) {
    if (!value) return "-";
    const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function formatDateTime(value) {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const statusClasses = {
    Menunggu: "status-menunggu",
    Disetujui: "status-disetujui",
    Ditolak: "status-ditolak",
    Berangkat: "status-berangkat",
    Selesai: "status-selesai",
    Aktif: "status-aktif",
    Nonaktif: "status-nonaktif",
  };

  function statusBadge(status) {
    const className = statusClasses[status] || "status-menunggu";
    return `<span class="status-badge ${className}">${escapeHtml(status || "-")}</span>`;
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value ?? "";
  }

  function findRequest(id) {
    return data.requests.find((request) => request.id === id);
  }

  // Cegah halaman Admin/Santri dibuka tanpa sesi yang benar.
  const requiredRole = document.body.dataset.role;
  if (requiredRole) {
    const allowed =
      session &&
      session.role === requiredRole &&
      data.accounts[requiredRole] &&
      (requiredRole !== "santri" || getCurrentStudent()?.status === "Aktif");

    if (!allowed) {
      active = false;
      window.location.replace("authentication/login.html");
    }
  }

  // Tampilkan nama akun di header.
  function getDisplayName() {
    if (!session) return "";
    if (session.role === "admin") {
      return data.accounts.admin.profile.name || "Administrator";
    }
    return getCurrentStudent()?.name || data.accounts.santri.profile.name || "Santri";
  }

  if (active) {
    document.querySelectorAll("[data-session-name]").forEach((element) => {
      element.textContent = getDisplayName();
    });

    document.querySelectorAll("[data-session-role]").forEach((element) => {
      element.textContent = session?.role === "admin" ? "Administrator" : "Santri";
    });

    document.querySelectorAll("[data-sidebar-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        document.body.classList.toggle("sidebar-open");
      });
    });

    document.querySelectorAll(".mobile-overlay").forEach((overlay) => {
      overlay.addEventListener("click", () => {
        document.body.classList.remove("sidebar-open");
      });
    });

    document.querySelectorAll("[data-logout]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        clearSession();
        window.location.href = link.href;
      });
    });
  }

  // Detail pengajuan dipakai di halaman riwayat dan persetujuan.
  const detailModal = document.getElementById("requestDetailModal");

  function showRequestDetail(request) {
    if (!request || !detailModal || !window.bootstrap) return;

    const fields = {
      modalRequestId: request.id,
      modalStudent: request.student,
      modalNis: request.nis,
      modalType: `Izin ${request.type}`,
      modalPurpose: request.purpose,
      modalDestination: request.destination,
      modalSubmitted: formatDate(request.submitted),
      modalDepart: formatDateTime(request.depart),
      modalReturn: formatDateTime(request.return),
      modalReason: request.reason,
      modalNote: request.note || "Belum ada catatan admin.",
      modalStatusText: request.status,
    };

    Object.entries(fields).forEach(([id, value]) => setText(id, value || "-"));
    window.bootstrap.Modal.getOrCreateInstance(detailModal).show();
  }

  function bindDetailButtons(root = document) {
    const selectors = [
      "[data-request-detail]",
      "[data-approval-detail]",
      "[data-admin-history-detail]",
    ].join(",");

    root.querySelectorAll(selectors).forEach((button) => {
      if (button.dataset.detailBound) return;
      button.dataset.detailBound = "1";

      button.addEventListener("click", () => {
        const id =
          button.dataset.requestDetail ||
          button.dataset.approvalDetail ||
          button.dataset.adminHistoryDetail;
        showRequestDetail(findRequest(id));
      });
    });
  }

  if (active) bindDetailButtons();

  // Fungsi bersama yang dipakai file JavaScript tiap halaman.
  window.SiKeMaSnt = {
    get active() { return active; },
    get data() { return data; },
    get session() { return session; },
    saveData,
    setSession,
    clearSession,
    normalizeUsername,
    getCurrentStudent,
    notify,
    toast,
    confirmAction,
    escapeHtml,
    formatDate,
    formatDateTime,
    statusBadge,
    setText,
    findRequest,
    bindDetailButtons,
  };
})();
