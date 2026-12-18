/* =========================================================
   PERSETUJUAN-IZIN.JS
   Fungsi: menampilkan antrean pengajuan, membuka detail,
   dan memproses keputusan disetujui/ditolak.
========================================================= */
(() => {
  "use strict";
  const app = window.SiKeMaSnt;
  if (!app?.active) return;

  const { data, saveData, escapeHtml, formatDate, statusBadge, findRequest, bindDetailButtons, notify, toast } = app;
  const body = document.getElementById("approvalBody");
  if (!body) return;

  function renderApprovals() {
    const query = (document.getElementById("approvalSearch")?.value || "").toLowerCase();
    const status = document.getElementById("approvalStatus")?.value || "";
    const rows = data.requests.filter((request) => {
      const text = `${request.student} ${request.nis} ${request.id}`.toLowerCase();
      return (!status || request.status === status) && (!query || text.includes(query));
    });

    body.innerHTML = rows.length ? rows.map((request) => `
      <tr>
        <td class="fw-semibold">${escapeHtml(request.id)}</td>
        <td>${escapeHtml(request.student)}<br><small class="text-secondary">${escapeHtml(request.nis)} · ${escapeHtml(request.className)}</small></td>
        <td>Izin ${escapeHtml(request.type)}</td>
        <td>${escapeHtml(request.purpose)}</td>
        <td>${formatDate(request.depart)}</td>
        <td>${statusBadge(request.status)}</td>
        <td class="text-nowrap">
          <button class="btn btn-sm btn-outline-brand me-1" data-approval-detail="${escapeHtml(request.id)}"><i class="fa-regular fa-eye"></i></button>
          ${request.status === "Menunggu" ? `<button class="btn btn-sm btn-success me-1" data-approve="${escapeHtml(request.id)}" title="Setujui"><i class="fa-solid fa-check"></i></button><button class="btn btn-sm btn-danger" data-reject="${escapeHtml(request.id)}" title="Tolak"><i class="fa-solid fa-xmark"></i></button>` : ""}
        </td>
      </tr>`).join("") : '<tr><td colspan="7"><div class="empty-state"><i class="fa-regular fa-circle-check"></i>Tidak ada pengajuan untuk ditampilkan.</div></td></tr>';

    bindDetailButtons(body);
    body.querySelectorAll("[data-approve]").forEach((button) => {
      button.addEventListener("click", () => decideRequest(button.dataset.approve, "Disetujui"));
    });
    body.querySelectorAll("[data-reject]").forEach((button) => {
      button.addEventListener("click", () => decideRequest(button.dataset.reject, "Ditolak"));
    });
  }

  async function decideRequest(id, status) {
    const request = findRequest(id);
    if (!request) return;

    const result = await window.Swal.fire({
      title: status === "Disetujui" ? "Setujui pengajuan?" : "Tolak pengajuan?",
      text: status === "Disetujui" ? "Tambahkan catatan persetujuan bila diperlukan." : "Alasan penolakan wajib diisi.",
      input: "textarea",
      inputPlaceholder: status === "Disetujui" ? "Catatan untuk santri (opsional)" : "Tuliskan alasan penolakan",
      inputValidator: (value) => status === "Ditolak" && !value.trim() ? "Alasan penolakan wajib diisi." : undefined,
      icon: status === "Disetujui" ? "question" : "warning",
      showCancelButton: true,
      confirmButtonText: status === "Disetujui" ? "Setujui" : "Tolak pengajuan",
      cancelButtonText: "Batal",
      confirmButtonColor: status === "Disetujui" ? "#16834b" : "#b42318",
      cancelButtonColor: "#6c757d",
    });
    if (!result.isConfirmed) return;

    request.status = status;
    request.note = (result.value || "").trim() || (status === "Disetujui" ? "Pengajuan disetujui." : "Pengajuan ditolak.");
    saveData();
    renderApprovals();
    await toast(`Pengajuan ${status.toLowerCase()}.`);
  }

  ["approvalSearch", "approvalStatus"].forEach((id) => {
    const field = document.getElementById(id);
    field?.addEventListener("input", renderApprovals);
    field?.addEventListener("change", renderApprovals);
  });

  document.getElementById("approvalReset")?.addEventListener("click", () => {
    const search = document.getElementById("approvalSearch");
    const status = document.getElementById("approvalStatus");
    if (search) search.value = "";
    if (status) status.value = "";
    renderApprovals();
  });

  renderApprovals();
})();
