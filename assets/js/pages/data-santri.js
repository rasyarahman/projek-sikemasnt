/* =========================================================
   DATA-SANTRI.JS
   Fungsi: menambah, mengubah, menghapus, mencari, dan memfilter
   data santri yang disimpan di localStorage.
========================================================= */
(() => {
  "use strict";
  const app = window.SiKeMaSnt;
  if (!app?.active) return;

  const { data, saveData, normalizeUsername, escapeHtml, statusBadge, confirmAction, notify, toast } = app;
  const tableBody = document.getElementById("studentTableBody");
  const form = document.getElementById("studentForm");
  let editingId = null;

  if (!tableBody) return;

  function updateClassFilter() {
    const filter = document.getElementById("studentClassFilter");
    if (!filter) return;

    const selected = filter.value;
    const classes = [...new Set(data.students.map((student) => student.className).filter(Boolean))].sort();
    filter.innerHTML = '<option value="">Semua Kelas</option>' +
      classes.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("");
    filter.value = classes.includes(selected) ? selected : "";
  }

  function renderStudents() {
    updateClassFilter();
    const query = (document.getElementById("studentSearch")?.value || "").toLowerCase();
    const className = document.getElementById("studentClassFilter")?.value || "";
    const status = document.getElementById("studentStatusFilter")?.value || "";

    const rows = data.students.filter((student) => {
      const text = `${student.name} ${student.nis} ${student.id} ${student.username || ""}`.toLowerCase();
      return (!query || text.includes(query)) && (!className || student.className === className) &&
        (!status || student.status === status);
    });

    tableBody.innerHTML = rows.length ? rows.map((student, index) => `
      <tr>
        <td>${index + 1}</td>
        <td class="fw-semibold">${escapeHtml(student.nis)}</td>
        <td>${escapeHtml(student.name)}</td>
        <td>${escapeHtml(student.className)}</td>
        <td>${escapeHtml(student.dorm)}</td>
        <td>${escapeHtml(student.phone)}</td>
        <td>${statusBadge(student.status)}</td>
        <td class="text-nowrap">
          <button class="btn btn-sm btn-outline-brand me-1" data-student-edit="${escapeHtml(student.id)}" title="Ubah"><i class="fa-regular fa-pen-to-square"></i></button>
          <button class="btn btn-sm btn-outline-danger" data-student-delete="${escapeHtml(student.id)}" title="Hapus"><i class="fa-regular fa-trash-can"></i></button>
        </td>
      </tr>`).join("") : '<tr><td colspan="8"><div class="empty-state"><i class="fa-regular fa-folder-open"></i>Belum ada data santri.</div></td></tr>';

    tableBody.querySelectorAll("[data-student-edit]").forEach((button) => {
      button.addEventListener("click", () => editStudent(button.dataset.studentEdit));
    });

    tableBody.querySelectorAll("[data-student-delete]").forEach((button) => {
      button.addEventListener("click", () => deleteStudent(button.dataset.studentDelete));
    });
  }

  function editStudent(id) {
    const student = data.students.find((item) => item.id === id);
    if (!student || !form) return;

    editingId = id;
    Object.entries(student).forEach(([key, value]) => {
      const field = form.elements.namedItem(key);
      if (field && "value" in field) field.value = value ?? "";
    });
    window.bootstrap.Modal.getOrCreateInstance(document.getElementById("studentModal")).show();
  }

  async function deleteStudent(id) {
    const student = data.students.find((item) => item.id === id);
    if (!student) return;

    const result = await confirmAction({
      title: "Hapus data santri?",
      text: `Data ${student.name} akan dihapus dari daftar santri. Riwayat izin yang sudah tercatat tetap disimpan.`,
      confirmText: "Hapus data",
    });
    if (!result.isConfirmed) return;

    data.students = data.students.filter((item) => item.id !== id);
    saveData();
    renderStudents();
    await toast("Data santri berhasil dihapus.");
  }

  document.getElementById("addStudentBtn")?.addEventListener("click", () => {
    editingId = null;
    form?.reset();
  });

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const values = Object.fromEntries(new FormData(form).entries());
      values.username = normalizeUsername(values.username);

      const duplicateNis = data.students.some((student) => student.nis === values.nis && student.id !== editingId);
      const duplicateUsername = values.username && data.students.some((student) =>
        normalizeUsername(student.username) === values.username && student.id !== editingId);

      if (duplicateUsername) {
        await notify("warning", "Username sudah terhubung", "Satu akun hanya dapat dihubungkan ke satu data santri.");
        return;
      }
      if (duplicateNis) {
        await notify("warning", "NIS sudah digunakan", "Gunakan NIS yang berbeda untuk setiap santri.");
        return;
      }

      if (editingId) {
        const index = data.students.findIndex((student) => student.id === editingId);
        if (index >= 0) {
          data.students[index] = {
            ...data.students[index],
            ...values,
            password: data.students[index].password || data.accounts.santri.password,
          };
        }
      } else {
        values.id = `SNT-${Date.now().toString().slice(-8)}`;
        values.password = data.accounts.santri.password;
        data.students.push(values);
      }

      saveData();
      renderStudents();
      window.bootstrap.Modal.getInstance(document.getElementById("studentModal"))?.hide();
      form.reset();
      await toast("Data santri berhasil disimpan.");
    });
  }

  ["studentSearch", "studentClassFilter", "studentStatusFilter"].forEach((id) => {
    const field = document.getElementById(id);
    field?.addEventListener("input", renderStudents);
    field?.addEventListener("change", renderStudents);
  });

  renderStudents();
})();
