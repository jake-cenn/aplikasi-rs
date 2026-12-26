const patientForm = document.querySelector("#patient-form");
const patientList = document.querySelector("#patient-list");
const formFeedback = document.querySelector("#form-feedback");

const savedPatients = [];

function updateSummary() {
  const generalCount = savedPatients.filter((patient) => patient.clinic === "Poli Umum").length;
  const dentalCount = savedPatients.filter((patient) => patient.clinic === "Poli Gigi").length;

  document.querySelector("#total-patients").textContent = savedPatients.length;
  document.querySelector("#general-patients").textContent = generalCount;
  document.querySelector("#dental-patients").textContent = dentalCount;
  document.querySelector("#table-count").textContent = `${savedPatients.length} pasien`;
  document.querySelector("#footer-count").textContent = `Menampilkan ${savedPatients.length} data`;
}

function createPatientRow(patient) {
  const row = document.createElement("tr");
  const clinicClass = patient.clinic === "Poli Gigi" ? "dental" : "general";

  [patient.recordNumber, patient.name, patient.gender, patient.clinic].forEach((value, index) => {
    const cell = document.createElement("td");
    const label = document.createElement("span");
    label.textContent = value;

    if (index === 1) label.className = "patient-name";
    if (index === 2) label.className = "gender-tag";
    if (index === 3) label.className = `clinic-tag ${clinicClass}`;

    cell.append(label);
    row.append(cell);
  });

  const actionCell = document.createElement("td");
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-button";
  deleteButton.dataset.recordNumber = patient.recordNumber;
  deleteButton.textContent = "Hapus";
  deleteButton.setAttribute("aria-label", `Hapus data pasien ${patient.name}`);
  actionCell.append(deleteButton);
  row.append(actionCell);

  return row;
}

function showEmptyState() {
  if (savedPatients.length > 0) return;

  const row = document.createElement("tr");
  row.className = "empty-row";
  const cell = document.createElement("td");
  cell.colSpan = 5;

  const icon = document.createElement("span");
  icon.className = "empty-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "♧";

  const heading = document.createElement("strong");
  heading.textContent = "Belum ada data pasien";

  const description = document.createElement("span");
  description.textContent = "Pasien yang disimpan akan tampil di sini.";

  cell.append(icon, heading, description);
  row.append(cell);
  patientList.append(row);
}

patientForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(patientForm);
  const patient = {
    recordNumber: formData.get("medical-record").trim(),
    name: formData.get("full-name").trim(),
    birthDate: formData.get("birth-date"),
    gender: formData.get("gender"),
    clinic: formData.get("clinic"),
    complaint: formData.get("complaint").trim(),
  };

  const duplicateRecord = savedPatients.some(
    (savedPatient) => savedPatient.recordNumber.toLowerCase() === patient.recordNumber.toLowerCase(),
  );

  if (duplicateRecord) {
    formFeedback.textContent = "Nomor rekam medis sudah terdaftar.";
    patientForm.elements["medical-record"].focus();
    return;
  }

  patientList.querySelector(".empty-row")?.remove();
  patientList.prepend(createPatientRow(patient));
  savedPatients.unshift(patient);
  updateSummary();
  formFeedback.textContent = "Data pasien berhasil disimpan.";
  patientForm.reset();
});

patientList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-button");
  if (!deleteButton) return;

  const recordNumber = deleteButton.dataset.recordNumber;
  const patientIndex = savedPatients.findIndex((patient) => patient.recordNumber === recordNumber);
  if (patientIndex === -1) return;

  savedPatients.splice(patientIndex, 1);
  deleteButton.closest("tr").remove();
  showEmptyState();
  updateSummary();
  formFeedback.textContent = "Data pasien berhasil dihapus.";
});

document.querySelector("#today-date").textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date());
document.querySelector("#current-year").textContent = new Date().getFullYear();
