/* =========================================================
   PROFIL.JS
   Fungsi: mengisi profil Admin/Santri, mengubah data yang
   diizinkan, menyimpan perubahan, dan mengganti password.
   File yang sama dipakai profiladmin.html dan profiluser.html.
========================================================= */
(() => {
  "use strict";
  const app = window.SiKeMaSnt;
  if (!app?.active) return;

  const { data, session, getCurrentStudent, saveData, formatDateTime, toast, notify } = app;
  const form = document.getElementById("profileForm");

  // Isi form profil Admin dari akun Admin yang sedang login.
  function fillAdminProfile() {
    if (!form || session?.role !== "admin") return;

    const profile = data.accounts.admin.profile || {};
    const username = document.getElementById("adminUsername");
    const lastLogin = document.getElementById("adminLastLogin");
    if (username) username.value = data.accounts.admin.username || "";
    if (lastLogin) lastLogin.value = formatDateTime(data.accounts.admin.lastLogin);

    form.querySelectorAll("[data-profile-key]").forEach((field) => {
      field.value = profile[field.dataset.profileKey] || "";
    });

    const name = profile.name || "Administrator";
    const heroName = document.getElementById("profileHeroName");
    const avatar = document.getElementById("profileAvatarInitial");
    if (heroName) heroName.textContent = name;
    if (avatar) avatar.textContent = name === "Administrator" ? "AD" : name.trim().slice(0, 2).toUpperCase();
  }

  // Isi form profil Santri dari data yang terhubung dengan username login.
  function fillStudentProfile() {
    if (!form || session?.role !== "santri") return;

    const student = getCurrentStudent();
    const values = {
      studentName: student?.name || "",
      studentNis: student?.nis || "",
      studentBirth: student?.birth || "",
      studentGender: student?.gender || "",
      studentPhone: student?.phone || "",
      studentEmail: student?.email || "",
      studentAddress: student?.address || "",
      guardianName: student?.guardian || "",
      guardianRelation: student?.guardianRelation || "",
      guardianPhone: student?.guardianPhone || "",
      guardianAddress: student?.guardianAddress || "",
      studentClass: student?.className || "",
      studentDorm: student?.dorm || "",
      studentMentor: student?.mentor || "",
      studentStatus: student?.status || "",
    };

    Object.entries(values).forEach(([id, value]) => {
      const field = document.getElementById(id);
      if (field) field.value = value;
    });

    const name = student?.name || "Santri";
    const heroName = document.getElementById("profileHeroName");
    const heroMeta = document.getElementById("profileHeroMeta");
    const avatar = document.getElementById("profileAvatarInitial");
    if (heroName) heroName.textContent = name;
    if (heroMeta) heroMeta.textContent = `NIS: ${student?.nis || "Belum terhubung"} · Kelas ${student?.className || "-"}`;
    if (avatar) avatar.textContent = student?.name ? student.name.trim().slice(0, 2).toUpperCase() : "S";
  }

  fillAdminProfile();
  fillStudentProfile();

  // Aktifkan tombol edit, batal, dan simpan profil.
  if (form) {
    const fields = form.querySelectorAll("[data-profile-editable]");
    const editButton = document.getElementById("profileEdit");
    const cancelButton = document.getElementById("profileCancel");
    const saveButton = document.getElementById("profileSave");
    let originalValues = [];

    function setEditMode(enabled) {
      fields.forEach((field) => { field.disabled = !enabled; });
      if (editButton) editButton.hidden = enabled;
      if (cancelButton) cancelButton.hidden = !enabled;
      if (saveButton) saveButton.hidden = !enabled;
    }

    editButton?.addEventListener("click", () => {
      originalValues = [...fields].map((field) => field.value);
      setEditMode(true);
    });

    cancelButton?.addEventListener("click", () => {
      fields.forEach((field, index) => { field.value = originalValues[index] || ""; });
      setEditMode(false);
      fillAdminProfile();
      fillStudentProfile();
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      if (session.role === "santri") {
        const student = getCurrentStudent();
        if (!student) {
          await notify("error", "Data santri tidak ditemukan", "Hubungi Admin untuk memeriksa hubungan username dengan data santri.");
          return;
        }
        fields.forEach((field) => {
          const key = field.dataset.profileKey || field.id;
          student[key] = field.value.trim();
        });
      } else {
        const profile = data.accounts.admin.profile || {};
        fields.forEach((field) => {
          const key = field.dataset.profileKey || field.id;
          profile[key] = field.value.trim();
        });
        data.accounts.admin.profile = profile;
      }

      saveData();
      setEditMode(false);
      fillAdminProfile();
      fillStudentProfile();

      const currentName = session.role === "admin"
        ? data.accounts.admin.profile.name || "Administrator"
        : getCurrentStudent()?.name || "Santri";
      document.querySelectorAll("[data-session-name]").forEach((element) => {
        element.textContent = currentName;
      });
      await toast("Profil berhasil disimpan.");
    });
  }

  // Validasi dan simpan password untuk akun yang sedang login.
  const passwordForm = document.getElementById("profilePasswordForm");
  passwordForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!passwordForm.reportValidity() || !session) return;

    const currentPassword = passwordForm.elements.currentPassword.value;
    const newPassword = passwordForm.elements.newPassword.value;
    const confirmPassword = passwordForm.elements.confirmPassword.value;
    const account = data.accounts[session.role];
    const student = session.role === "santri" ? getCurrentStudent() : null;

    if (session.role === "santri" && !student) {
      await notify("error", "Data santri tidak ditemukan", "Hubungi Admin untuk menghubungkan username dengan data santri.");
      return;
    }

    const savedPassword = student ? (student.password || account.password) : account.password;
    if (currentPassword !== savedPassword) {
      await notify("error", "Password saat ini salah", "Periksa kembali password yang sedang digunakan.");
      return;
    }
    if (newPassword !== confirmPassword) {
      await notify("warning", "Konfirmasi tidak cocok", "Password baru dan konfirmasi harus sama.");
      return;
    }
    if (newPassword === currentPassword) {
      await notify("warning", "Password belum berubah", "Gunakan password baru yang berbeda dari password saat ini.");
      return;
    }

    if (student) student.password = newPassword;
    else account.password = newPassword;

    saveData();
    passwordForm.reset();
    await notify("success", "Password diperbarui", "Gunakan password baru pada login berikutnya.");
  });
})();
