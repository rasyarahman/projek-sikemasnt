/* =========================================================
   RIWAYAT-ADMIN.JS
   Fungsi: menampilkan dan memfilter seluruh riwayat izin
   yang tercatat di sistem, serta membuka detailnya.
========================================================= */
(() => {
  "use strict";
  const app = window.SiKeMaSnt;
  if (!app?.active) return;

  const { data, escapeHtml, formatDate, statusBadge, bindDetailButtons } = app;
  const body = document.getElementById("adminHistoryBody");
  if (!body) return;

  function renderHistory() {
    const query = (document.getElementById("adminHistorySearch")?.value || "").toLowerCase();
    const status = document.getElementById("adminHistoryStatus")?.value || "";
    const type = document.getElementById("adminHistoryType")?.value || "";

    const rows = data.requests.filter((request) => {
      const text = `${request.student} ${request.id} ${request.nis} ${request.destination}`.toLowerCase();
      return (!status || request.status === status) && (!type || request.type === type) && (!query || text.includes(query));
    });

    body.innerHTML = rows.length ? rows.map((request) => `
      <tr>
        <td>${escapeHtml(request.id)}</td>
        <td>${escapeHtml(request.student)}<br><small class="text-secondary">${escapeHtml(request.nis)}</small></td>
        <td>Izin ${escapeHtml(request.type)}</td>
        <td>${formatDate(request.submitted)}</td>
        <td>${formatDate(request.depart)}</td>
        <td>${escapeHtml(request.destination)}</td>
        <td>${statusBadge(request.status)}</td>
        <td><button class="btn btn-sm btn-outline-brand" data-admin-history-detail="${escapeHtml(request.id)}">Detail</button></td>
      </tr>`).join("") : '<tr><td colspan="8"><div class="empty-state">Belum ada riwayat perizinan.</div></td></tr>';

    bindDetailButtons(body);
  }

  ["adminHistorySearch", "adminHistoryStatus", "adminHistoryType"].forEach((id) => {
    const field = document.getElementById(id);
    field?.addEventListener("input", renderHistory);
    field?.addEventListener("change", renderHistory);
  });

  document.getElementById("adminHistoryReset")?.addEventListener("click", () => {
    ["adminHistorySearch", "adminHistoryStatus", "adminHistoryType"].forEach((id) => {
      const field = document.getElementById(id);
      if (field) field.value = "";
    });
    renderHistory();
  });

  renderHistory();
})();
