/* =========================================================
   RIWAYAT-SANTRI.JS
   Fungsi: menampilkan, mencari, memfilter, dan membuka detail
   riwayat izin milik santri yang sedang login.
========================================================= */
(() => {
  "use strict";
  const app = window.SiKeMaSnt;
  if (!app?.active) return;

  const { data, getCurrentStudent, escapeHtml, formatDate, statusBadge, bindDetailButtons } = app;
  const body = document.getElementById("studentHistoryBody");
  if (!body) return;

  function renderHistory() {
    const query = (document.getElementById("studentHistorySearch")?.value || "").toLowerCase();
    const type = document.getElementById("studentHistoryType")?.value || "";
    const status = document.getElementById("studentHistoryStatus")?.value || "";
    const student = getCurrentStudent();

    const rows = data.requests.filter((request) => {
      const text = `${request.id} ${request.destination} ${request.purpose}`.toLowerCase();
      return student && request.studentId === student.id &&
        (!query || text.includes(query)) && (!type || request.type === type) &&
        (!status || request.status === status);
    });

    body.innerHTML = rows.length ? rows.map((request, index) => `
      <tr>
        <td>${index + 1}</td>
        <td class="fw-semibold text-nowrap">${escapeHtml(request.id)}</td>
        <td>Izin ${escapeHtml(request.type)}</td>
        <td>${formatDate(request.submitted)}</td>
        <td>${formatDate(request.depart)}<br><small class="text-secondary">s.d. ${formatDate(request.return)}</small></td>
        <td>${escapeHtml(request.destination)}</td>
        <td>${statusBadge(request.status)}</td>
        <td><button class="btn btn-sm btn-outline-brand" data-request-detail="${escapeHtml(request.id)}"><i class="fa-regular fa-eye me-1"></i>Detail</button></td>
      </tr>`).join("") : '<tr><td colspan="8"><div class="empty-state"><i class="fa-regular fa-folder-open"></i>Belum ada riwayat pengajuan.</div></td></tr>';

    bindDetailButtons(body);
  }

  ["studentHistorySearch", "studentHistoryType", "studentHistoryStatus"].forEach((id) => {
    const field = document.getElementById(id);
    field?.addEventListener("input", renderHistory);
    field?.addEventListener("change", renderHistory);
  });

  document.getElementById("studentHistoryReset")?.addEventListener("click", () => {
    ["studentHistorySearch", "studentHistoryType", "studentHistoryStatus"].forEach((id) => {
      const field = document.getElementById(id);
      if (field) field.value = "";
    });
    renderHistory();
  });

  renderHistory();
})();
