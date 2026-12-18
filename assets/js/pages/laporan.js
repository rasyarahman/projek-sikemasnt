//laporan.js
(() => {
  "use strict";
  const app = window.SiKeMaSnt;
  if (!app?.active) return;

  const { data, setText, escapeHtml, formatDate, statusBadge, notify, toast } = app;
  const body = document.getElementById("reportTableBody");
  if (!body) return;

  function getFilteredRows() {
    const from = document.getElementById("reportFrom")?.value || "";
    const to = document.getElementById("reportTo")?.value || "";
    return data.requests.filter((request) => (!from || request.submitted >= from) && (!to || request.submitted <= to));
  }

  function renderReport() {
    const rows = getFilteredRows();
    const total = rows.length;
    const approved = rows.filter((request) => request.status === "Disetujui" || request.status === "Selesai").length;
    const pending = rows.filter((request) => request.status === "Menunggu").length;
    const rejected = rows.filter((request) => request.status === "Ditolak").length;

    setText("reportTotal", total);
    setText("reportApproved", approved);
    setText("reportPending", pending);
    setText("reportRejected", rejected);
    setText("reportRate", total ? `${Math.round((approved / total) * 100)}%` : "0%");

    body.innerHTML = rows.length ? rows.map((request) => `
      <tr>
        <td>${escapeHtml(request.id)}</td>
        <td>${escapeHtml(request.student)}</td>
        <td>${escapeHtml(request.nis)}</td>
        <td>Izin ${escapeHtml(request.type)}</td>
        <td>${formatDate(request.submitted)}</td>
        <td>${statusBadge(request.status)}</td>
      </tr>`).join("") : '<tr><td colspan="6"><div class="empty-state">Belum ada data laporan.</div></td></tr>';

    const max = total || 1;
    [["approvedBar", approved], ["pendingBar", pending], ["rejectedBar", rejected]].forEach(([id, count]) => {
      const element = document.getElementById(id);
      if (element) element.style.width = `${(count / max) * 100}%`;
    });
  }

  ["reportFrom", "reportTo"].forEach((id) => {
    document.getElementById(id)?.addEventListener("change", renderReport);
  });
  document.getElementById("reportApply")?.addEventListener("click", renderReport);
  document.getElementById("reportReset")?.addEventListener("click", () => {
    ["reportFrom", "reportTo"].forEach((id) => {
      const field = document.getElementById(id);
      if (field) field.value = "";
    });
    renderReport();
  });

  document.getElementById("exportReport")?.addEventListener("click", async () => {
    const rows = getFilteredRows();
    if (!rows.length) {
      await notify("info", "Tidak ada data", "Belum ada data untuk diekspor pada periode yang dipilih.");
      return;
    }

    const headings = ["Nomor Pengajuan", "Nama Santri", "NIS", "Jenis Izin", "Tanggal Pengajuan", "Status", "Tujuan"];
    const csvRows = rows.map((request) => [request.id, request.student, request.nis, `Izin ${request.type}`, request.submitted, request.status, request.destination]);
    const csv = [headings, ...csvRows].map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const file = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "laporan-sikemasnt.csv";
    link.click();
    URL.revokeObjectURL(url);
    await toast("Laporan berhasil diekspor.");
  });

  renderReport();
})();
