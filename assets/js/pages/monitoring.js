//monitoring.js

(() => {
  "use strict";
  const app = window.SiKeMaSnt;
  if (!app?.active) return;

  const { data, saveData, setText, escapeHtml, formatDateTime, statusBadge, findRequest, confirmAction, toast } = app;
  const body = document.getElementById("monitoringBody");
  if (!body) return;

  function renderMonitoring() {
    const approved = data.requests.filter((request) => request.status === "Disetujui");
    setText("monitorApproved", approved.length);
    setText("monitorAway", approved.filter((request) => request.departureStatus === "Berangkat").length);
    setText("monitorReturned", data.requests.filter((request) => request.departureStatus === "Selesai").length);

    const query = (document.getElementById("monitorSearch")?.value || "").toLowerCase();
    const rows = approved.filter((request) => `${request.student} ${request.nis} ${request.id}`.toLowerCase().includes(query));

    body.innerHTML = rows.length ? rows.map((request) => `
      <tr>
        <td class="fw-semibold">${escapeHtml(request.id)}</td>
        <td>${escapeHtml(request.student)}<br><small class="text-secondary">${escapeHtml(request.nis)}</small></td>
        <td>Izin ${escapeHtml(request.type)}</td>
        <td>${formatDateTime(request.depart)}</td>
        <td>${formatDateTime(request.return)}</td>
        <td>${statusBadge(request.departureStatus || "Belum berangkat")}</td>
        <td class="text-nowrap">
          ${request.departureStatus === "Belum berangkat"
            ? `<button class="btn btn-sm btn-brand" data-depart="${escapeHtml(request.id)}">Catat Keluar</button>`
            : request.departureStatus === "Berangkat"
              ? `<button class="btn btn-sm btn-success" data-return="${escapeHtml(request.id)}">Catat Kembali</button>`
              : '<span class="text-secondary small">Selesai</span>'}
        </td>
      </tr>`).join("") : '<tr><td colspan="7"><div class="empty-state">Belum ada izin disetujui untuk dipantau.</div></td></tr>';

    body.querySelectorAll("[data-depart]").forEach((button) => {
      button.addEventListener("click", () => recordMovement(button.dataset.depart, "Berangkat"));
    });
    body.querySelectorAll("[data-return]").forEach((button) => {
      button.addEventListener("click", () => recordMovement(button.dataset.return, "Selesai"));
    });
  }

  async function recordMovement(id, status) {
    const request = findRequest(id);
    if (!request) return;

    const goingOut = status === "Berangkat";
    const result = await confirmAction({
      title: goingOut ? "Catat keberangkatan?" : "Catat kepulangan?",
      text: goingOut ? "Konfirmasi bahwa santri sudah keluar dari pondok." : "Konfirmasi bahwa santri sudah kembali ke pondok.",
      confirmText: "Ya, catat",
      icon: "question",
    });
    if (!result.isConfirmed) return;

    request.departureStatus = status;
    request[goingOut ? "actualDepart" : "actualReturn"] = new Date().toISOString();
    if (!goingOut) request.status = "Selesai";
    saveData();
    renderMonitoring();
    await toast(goingOut ? "Keberangkatan tercatat." : "Kepulangan tercatat.");
  }

  document.getElementById("monitorSearch")?.addEventListener("input", renderMonitoring);
  renderMonitoring();
})();
