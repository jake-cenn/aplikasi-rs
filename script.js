const loginForm = document.querySelector("#login-form");
const loginScreen = document.querySelector("#login-screen");
const appShell = document.querySelector("#app-shell");
const loginFeedback = document.querySelector("#login-feedback");
const demoCredentials = { username: "admin", password: "RSCT2026!" };

const patientForm = document.querySelector("#patient-form");
const patientList = document.querySelector("#patient-list");
const outpatientForm = document.querySelector("#outpatient-form");
const inpatientForm = document.querySelector("#inpatient-form");

const patients = [];
const outpatientServices = [];
const inpatientServices = [];

const patientFeedback = document.querySelector("#form-feedback");

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(loginForm);
  const username = formData.get("username").trim();
  const password = formData.get("password");

  if (username !== demoCredentials.username || password !== demoCredentials.password) {
    loginFeedback.textContent = "Username atau password tidak sesuai.";
    return;
  }

  loginFeedback.textContent = "";
  loginForm.reset();
  loginScreen.hidden = true;
  appShell.hidden = false;
});

document.querySelector("#logout-button").addEventListener("click", () => {
  appShell.hidden = true;
  loginFeedback.textContent = "";
  loginScreen.hidden = false;
  loginForm.elements.username.focus();
});

function localDateValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function makeCell(row, text, className = "") {
  const cell = document.createElement("td");
  cell.textContent = text || "—";
  if (className) cell.className = className;
  row.append(cell);
  return cell;
}

function appendEmptyState(tbody, message, detail, columnCount) {
  const row = document.createElement("tr");
  row.className = "empty-row";
  const cell = document.createElement("td");
  cell.colSpan = columnCount;

  const icon = document.createElement("span");
  icon.className = "empty-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "♧";

  const heading = document.createElement("strong");
  heading.textContent = message;

  const description = document.createElement("span");
  description.textContent = detail;

  cell.append(icon, heading, description);
  row.append(cell);
  tbody.append(row);
}

function renderPatientOptions() {
  ["#outpatient-patient", "#inpatient-patient"].forEach((selector) => {
    const select = document.querySelector(selector);
    const selectedValue = select.value;
    select.replaceChildren(new Option("Pilih pasien", "", true, true));
    select.options[0].disabled = true;

    patients.forEach((patient) => {
      const option = new Option(`${patient.recordNumber} — ${patient.name}`, patient.recordNumber);
      select.add(option);
    });

    if (patients.some((patient) => patient.recordNumber === selectedValue)) {
      select.value = selectedValue;
    }

    if (patients.length === 0) {
      const option = new Option("Tambahkan pasien melalui Database Pasien", "");
      option.disabled = true;
      select.add(option);
    }
  });
}

function renderPatients() {
  patientList.replaceChildren();

  if (patients.length === 0) {
    appendEmptyState(patientList, "Belum ada data pasien", "Tambahkan pasien melalui formulir di samping.", 5);
  } else {
    patients.forEach((patient) => {
      const row = document.createElement("tr");
      makeCell(row, patient.recordNumber);
      makeCell(row, patient.name, "patient-name");
      makeCell(row, formatDate(patient.birthDate));
      const genderCell = makeCell(row, patient.gender);
      genderCell.replaceChildren();
      const genderTag = document.createElement("span");
      genderTag.className = "gender-tag";
      genderTag.textContent = patient.gender;
      genderCell.append(genderTag);

      const actionCell = document.createElement("td");
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "delete-button";
      deleteButton.dataset.recordNumber = patient.recordNumber;
      deleteButton.textContent = "Hapus";
      deleteButton.setAttribute("aria-label", `Hapus data pasien ${patient.name}`);
      actionCell.append(deleteButton);
      row.append(actionCell);
      patientList.append(row);
    });
  }

  document.querySelector("#table-count").textContent = `${patients.length} pasien`;
  document.querySelector("#footer-count").textContent = `Menampilkan ${patients.length} data`;
  renderPatientOptions();
}

function renderServiceTable(tbody, services, details, emptyMessage, emptyDetail) {
  tbody.replaceChildren();

  if (services.length === 0) {
    appendEmptyState(tbody, emptyMessage, emptyDetail, 4);
    return;
  }

  services.forEach((service) => {
    const row = document.createElement("tr");
    makeCell(row, formatDate(service.date));
    makeCell(row, service.recordNumber);
    makeCell(row, service.patientName, "patient-name");
    makeCell(row, details(service));
    tbody.append(row);
  });
}

function renderDashboard() {
  const allServices = [
    ...outpatientServices.map((service) => ({ ...service, type: "Rawat Jalan" })),
    ...inpatientServices.map((service) => ({ ...service, type: "Rawat Inap" })),
  ].sort((first, second) => second.createdAt - first.createdAt);

  document.querySelector("#total-services").textContent = allServices.length;
  document.querySelector("#outpatient-count").textContent = outpatientServices.length;
  document.querySelector("#inpatient-count").textContent = inpatientServices.length;
  document.querySelector("#service-count").textContent = `${allServices.length} pelayanan`;
  document.querySelector("#service-footer-count").textContent = `Menampilkan ${allServices.length} pelayanan`;

  const dashboardList = document.querySelector("#dashboard-service-list");
  dashboardList.replaceChildren();

  if (allServices.length === 0) {
    appendEmptyState(
      dashboardList,
      "Belum ada pelayanan",
      "Catat pelayanan melalui menu Rawat Jalan atau Rawat Inap.",
      5,
    );
    return;
  }

  allServices.forEach((service) => {
    const row = document.createElement("tr");
    makeCell(row, formatDate(service.date));
    const typeCell = makeCell(row, "");
    const typeTag = document.createElement("span");
    typeTag.className = `service-tag ${service.type === "Rawat Inap" ? "inpatient" : "outpatient"}`;
    typeTag.textContent = service.type;
    typeCell.append(typeTag);
    makeCell(row, service.recordNumber);
    makeCell(row, service.patientName, "patient-name");
    makeCell(row, service.detail);
    dashboardList.append(row);
  });
}

function renderAllServices() {
  renderDashboard();
  renderServiceTable(
    document.querySelector("#outpatient-list"),
    outpatientServices,
    (service) => service.clinic,
    "Belum ada kunjungan",
    "Kunjungan rawat jalan akan tampil di sini.",
  );
  renderServiceTable(
    document.querySelector("#inpatient-list"),
    inpatientServices,
    (service) => service.room,
    "Belum ada pasien rawat inap",
    "Perawatan rawat inap akan tampil di sini.",
  );
  document.querySelector("#outpatient-table-count").textContent = `${outpatientServices.length} kunjungan`;
  document.querySelector("#inpatient-table-count").textContent = `${inpatientServices.length} pasien`;
}

document.querySelectorAll("[data-page-target]").forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.dataset.pageTarget;
    const targetPage = document.getElementById(targetId);
    if (!targetPage) return;

    document.querySelectorAll(".page-view").forEach((page) => {
      page.hidden = page !== targetPage;
    });
    document.querySelectorAll("[data-page-target]").forEach((navButton) => {
      const isActive = navButton === button;
      navButton.classList.toggle("is-active", isActive);
      if (isActive) navButton.setAttribute("aria-current", "page");
      else navButton.removeAttribute("aria-current");
    });
    document.querySelector("#breadcrumb-current").textContent = targetPage.dataset.page;
  });
});

patientForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(patientForm);
  const patient = {
    recordNumber: formData.get("medical-record").trim(),
    name: formData.get("full-name").trim(),
    birthDate: formData.get("birth-date"),
    gender: formData.get("gender"),
  };
  const isDuplicate = patients.some(
    (savedPatient) => savedPatient.recordNumber.toLowerCase() === patient.recordNumber.toLowerCase(),
  );

  if (isDuplicate) {
    patientFeedback.textContent = "Nomor rekam medis sudah terdaftar.";
    patientForm.elements["medical-record"].focus();
    return;
  }

  patients.unshift(patient);
  renderPatients();
  patientForm.reset();
  patientFeedback.textContent = "Data pasien berhasil disimpan.";
});

patientList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-button");
  if (!deleteButton) return;

  const recordNumber = deleteButton.dataset.recordNumber;
  const hasServiceHistory = outpatientServices.some((service) => service.recordNumber === recordNumber)
    || inpatientServices.some((service) => service.recordNumber === recordNumber);

  if (hasServiceHistory) {
    patientFeedback.textContent = "Pasien memiliki riwayat pelayanan dan tidak dapat dihapus.";
    return;
  }

  const patientIndex = patients.findIndex((patient) => patient.recordNumber === recordNumber);
  if (patientIndex === -1) return;

  patients.splice(patientIndex, 1);
  renderPatients();
  patientFeedback.textContent = "Data pasien berhasil dihapus.";
});

outpatientForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(outpatientForm);
  const patient = patients.find((item) => item.recordNumber === formData.get("patient"));
  const feedback = document.querySelector("#outpatient-feedback");
  if (!patient) {
    feedback.textContent = "Pilih pasien yang sudah terdaftar di Database Pasien.";
    return;
  }

  outpatientServices.unshift({
    recordNumber: patient.recordNumber,
    patientName: patient.name,
    date: formData.get("service-date"),
    clinic: formData.get("clinic"),
    detail: formData.get("clinic"),
    complaint: formData.get("complaint").trim(),
    createdAt: Date.now(),
  });
  renderAllServices();
  outpatientForm.reset();
  outpatientForm.elements["service-date"].value = localDateValue();
  feedback.textContent = "Pelayanan rawat jalan berhasil dicatat.";
});

inpatientForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(inpatientForm);
  const patient = patients.find((item) => item.recordNumber === formData.get("patient"));
  const feedback = document.querySelector("#inpatient-feedback");
  if (!patient) {
    feedback.textContent = "Pilih pasien yang sudah terdaftar di Database Pasien.";
    return;
  }

  inpatientServices.unshift({
    recordNumber: patient.recordNumber,
    patientName: patient.name,
    date: formData.get("service-date"),
    room: formData.get("room"),
    detail: formData.get("room"),
    notes: formData.get("notes").trim(),
    createdAt: Date.now(),
  });
  renderAllServices();
  inpatientForm.reset();
  inpatientForm.elements["service-date"].value = localDateValue();
  feedback.textContent = "Pelayanan rawat inap berhasil dicatat.";
});

document.querySelectorAll(".today-date").forEach((element) => {
  element.textContent = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
});
document.querySelector("#current-year").textContent = new Date().getFullYear();
document.querySelectorAll('input[type="date"]').forEach((input) => {
  input.value = localDateValue();
});

renderPatients();
renderAllServices();
