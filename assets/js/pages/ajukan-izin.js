/* =========================================================
   AJUKAN-IZIN.JS
   Fungsi: mengisi identitas santri, menampilkan pilihan izin,
   memvalidasi jadwal, dan menyimpan pengajuan izin.
========================================================= */
(() => {
  "use strict";
  const app = window.SiKeMaSnt;
  if (!app?.active) return;

  const { data, getCurrentStudent, saveData, notify } = app;
  const choices = document.getElementById("permissionChoices");
  const formsArea = document.getElementById("permissionForms");
  const outgoingForm = document.getElementById("izinKeluarForm");
  const homeForm = document.getElementById("izinPulangForm");

  // Nama otomatis berasal dari data santri yang terhubung ke username login.
  function fillApplicantIdentity() {
    const student = getCurrentStudent();
    [outgoingForm, homeForm].filter(Boolean).forEach((form) => {
      const nameInput = form.querySelector("[data-applicant-name]");
      const nisInput = form.querySelector("[data-applicant-nis]");
      if (nameInput) nameInput.value = student?.name || "";
      if (nisInput) nisInput.value = student?.nis || "";

      // Data wali hanya ditampilkan dan digunakan pada formulir Izin Pulang.
      if (form === homeForm) {
        if (form.elements.guardian && !form.elements.guardian.value) {
          form.elements.guardian.value = student?.guardian || "";
        }
        if (form.elements.guardianPhone && !form.elements.guardianPhone.value) {
          form.elements.guardianPhone.value = student?.guardianPhone || "";
        }
      }
    });
  }

  function openForm(type) {
    choices?.classList.add("d-none");
    formsArea?.classList.remove("d-none");

    document.querySelectorAll("[data-permission-form]").forEach((section) => {
      section.classList.toggle("d-none", section.dataset.permissionForm !== type);
    });

    const title = document.getElementById("formTitle");
    if (title) title.textContent = type === "pulang" ? "Form Izin Pulang" : "Form Izin Keluar";
    fillApplicantIdentity();
  }

  document.querySelectorAll("[data-open-permission]").forEach((button) => {
    button.addEventListener("click", () => openForm(button.dataset.openPermission));
  });

  document.querySelectorAll("[data-back-permission]").forEach((button) => {
    button.addEventListener("click", () => {
      formsArea?.classList.add("d-none");
      choices?.classList.remove("d-none");
    });
  });

  async function submitApplication(form, type) {
    if (!form) return;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const student = getCurrentStudent();
      if (!student?.name?.trim() || !student?.nis?.trim()) {
        await notify("warning", "Data santri belum lengkap", "Hubungi Ustadz/Admin agar username akunmu terhubung dengan data santri.");
        return;
      }

      const values = new FormData(form);
      const departDate = type === "Keluar" ? values.get("depart") : values.get("departDate");
      const returnDate = type === "Keluar" ? values.get("return") : values.get("returnDate");
      const departTime = type === "Keluar" ? values.get("departTime") : "08:00";
      const returnTime = type === "Keluar" ? values.get("returnTime") : "17:00";

      const jadwalTidakValid = !departDate || !returnDate || returnDate < departDate ||
        (returnDate === departDate && returnTime < departTime);
      if (jadwalTidakValid) {
        await notify("warning", "Jadwal tidak valid", "Tanggal dan waktu kembali harus sama atau setelah jadwal keberangkatan.");
        return;
      }

      const now = new Date();
      const destination = values.get("destination") || values.get("address") || "";
      const request = {
        id: `IZN-${now.getFullYear()}-${now.getTime().toString().slice(-7)}`,
        studentId: student.id,
        student: student.name,
        nis: student.nis,
        className: student.className || "",
        type,
        purpose: values.get("purpose") || "",
        destination: String(destination).trim(),
        submitted: now.toISOString().slice(0, 10),
        depart: `${departDate}T${departTime}`,
        return: `${returnDate}T${returnTime}`,
        reason: String(values.get("reason") || "").trim(),
        guardian: type === "Pulang" ? String(values.get("guardian") || "").trim() : "",
        guardianPhone: type === "Pulang" ? String(values.get("guardianPhone") || "").trim() : "",
        confirmation: type === "Keluar"
          ? Boolean(form.elements.confirmKeluar?.checked)
          : Boolean(form.elements.confirmPulang?.checked),
        status: "Menunggu",
        note: "",
        departureStatus: "Belum berangkat",
      };

      data.requests.unshift(request);
      if (type === "Pulang") {
        if (values.get("guardian")) student.guardian = String(values.get("guardian")).trim();
        if (values.get("guardianPhone")) student.guardianPhone = String(values.get("guardianPhone")).trim();
      }

      saveData();
      form.reset();
      fillApplicantIdentity();
      await notify("success", "Pengajuan tersimpan", `Nomor pengajuan: ${request.id}`);
      window.location.href = "riwayatIzin.html";
    });
  }

  fillApplicantIdentity();
  submitApplication(outgoingForm, "Keluar");
  submitApplication(homeForm, "Pulang");
})();
