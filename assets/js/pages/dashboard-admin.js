/* =========================================================
   DASHBOARD-ADMIN.JS
   Fungsi: ringkasan jumlah santri/pengajuan dan tombol reset
   seluruh riwayat perizinan.
========================================================= */
(() => {
  "use strict";
  const app = window.SiKeMaSnt;
  if (!app?.active) return;

  const { data, saveData, setText, escapeHtml, formatDate, statusBadge, confirmAction, notify, toast } = app;

  function renderDashboard() {
    setText("adminTotalStudents", data.students.filter((student) => student.status === "Aktif").length);
    setText("adminPending", data.requests.filter((request) => request.status === "Menunggu").length);
    setText("adminApproved", data.requests.filter((request) => request.status === "Disetujui").length);
    setText("adminAway", data.requests.filter((request) => request.departureStatus === "Berangkat").length);

    const body = document.getElementById("adminRecentBody");
    if (!body) return;

    body.innerHTML = data.requests.length ? data.requests.slice(0, 5).map((request) => `
      <tr>
        <td class="fw-semibold">${escapeHtml(request.student)}</td>
        <td>${escapeHtml(request.id)}</td>
        <td>Izin ${escapeHtml(request.type)}</td>
        <td>${formatDate(request.submitted)}</td>
        <td>${statusBadge(request.status)}</td>
        <td><a class="btn btn-sm btn-outline-brand" href="pengajuanadmin.html">Periksa</a></td>
      </tr>`).join("") : '<tr><td colspan="6"><div class="empty-state"><i class="fa-regular fa-folder-open"></i>Belum ada pengajuan perizinan.</div></td></tr>';
  }

  document.getElementById("resetAllHistory")?.addEventListener("click", async () => {
    if (!data.requests.length) {
      await notify("info", "Riwayat masih kosong", "Belum ada riwayat perizinan yang dapat direset.");
      return;
    }

    const result = await confirmAction({
      title: "Reset semua riwayat perizinan?",
      text: "Seluruh pengajuan, keputusan, dan catatan keberangkatan/kepulangan akan dihapus. Data santri dan akun tidak ikut dihapus.",
      confirmText: "Ya, hapus semua riwayat",
    });
    if (!result.isConfirmed) return;

    data.requests = [];
    saveData();
    renderDashboard();
    await toast("Semua riwayat perizinan berhasil direset.");
  });

  renderDashboard();
})();
