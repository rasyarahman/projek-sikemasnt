/* =========================================================
   DASHBOARD-SANTRI.JS
   Fungsi: menampilkan identitas, statistik, dan pengajuan terbaru
   milik santri yang sedang login.
========================================================= */
(() => {
  "use strict";
  const app = window.SiKeMaSnt;
  if (!app?.active) return;

  const { data, getCurrentStudent, setText, escapeHtml, formatDate, statusBadge } = app;
  const student = getCurrentStudent();
  const requests = student ? data.requests.filter((item) => item.studentId === student.id) : [];

  setText("studentTotal", requests.length);
  setText("studentPending", requests.filter((item) => item.status === "Menunggu").length);
  setText("studentApproved", requests.filter((item) => item.status === "Disetujui").length);
  setText("studentCompleted", requests.filter((item) => item.status === "Selesai").length);
  setText("dashboardStudentName", student?.name || "Santri");
  setText("dashboardStudentNis", student?.nis || "Belum terhubung");
  setText("dashboardStudentClass", student?.className || "Belum diisi");
  setText("dashboardStudentDorm", student?.dorm || "Belum diisi");

  const body = document.getElementById("studentDashboardBody");
  if (!body) return;

  body.innerHTML = requests.length
    ? requests.slice(0, 3).map((item) => `
        <tr>
          <td class="fw-semibold">${escapeHtml(item.id)}</td>
          <td>Izin ${escapeHtml(item.type)}</td>
          <td>${formatDate(item.submitted)}</td>
          <td>${statusBadge(item.status)}</td>
        </tr>`).join("")
    : '<tr><td colspan="4" class="text-center text-secondary py-4">Belum ada pengajuan izin.</td></tr>';
})();
