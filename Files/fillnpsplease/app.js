// ---- CONFIG: replace these two before you share the link ----
const CONFIG = {
  // Paste the "Web app" URL you get after deploying Code.gs (see setup steps in that file).
  APPS_SCRIPT_URL: "PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE",
  // Paste the Google Drive folder link with the event photos.
  DRIVE_LINK: "PASTE_YOUR_GOOGLE_DRIVE_FOLDER_LINK_HERE",
};

const screens = {
  gate: document.getElementById("screen-gate"),
  form: document.getElementById("screen-form"),
  success: document.getElementById("screen-success"),
};

function showScreen(name) {
  Object.values(screens).forEach((el) => (el.hidden = true));
  screens[name].hidden = false;
}

// Build the 0-10 NPS scale
const scale = document.getElementById("scale");
let selectedScore = null;
for (let i = 0; i <= 10; i++) {
  const id = `score-${i}`;
  const input = document.createElement("input");
  input.type = "radio";
  input.name = "score";
  input.id = id;
  input.value = String(i);
  const label = document.createElement("label");
  label.setAttribute("for", id);
  label.textContent = String(i);
  scale.append(input, label);
}

const submitBtn = document.getElementById("btn-submit");
scale.addEventListener("change", (e) => {
  if (e.target.name === "score") {
    selectedScore = e.target.value;
    submitBtn.disabled = false;
  }
});

document.getElementById("btn-fill").addEventListener("click", () => showScreen("form"));

document.getElementById("btn-already").addEventListener("click", () => {
  document.getElementById("btn-drive").href = CONFIG.DRIVE_LINK;
  showScreen("success");
});

const npsForm = document.getElementById("nps-form");
const hiddenIframe = document.getElementById("hidden_target");
const inputScore = document.getElementById("input-score");
const inputComment = document.getElementById("input-comment");
let awaitingSubmit = false;

submitBtn.addEventListener("click", () => {
  if (selectedScore === null) return;
  npsForm.action = CONFIG.APPS_SCRIPT_URL;
  inputScore.value = selectedScore;
  inputComment.value = document.getElementById("comment").value;
  submitBtn.disabled = true;
  submitBtn.textContent = "Bhej rahe hain...";
  awaitingSubmit = true;
  npsForm.submit();
});

// The hidden iframe navigates once the Apps Script POST completes.
hiddenIframe.addEventListener("load", () => {
  if (!awaitingSubmit) return;
  awaitingSubmit = false;
  document.getElementById("btn-drive").href = CONFIG.DRIVE_LINK;
  showScreen("success");
});

// Ambient falling petals
const petalHost = document.getElementById("petals");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!prefersReducedMotion) {
  const PETAL_COUNT = 14;
  for (let i = 0; i < PETAL_COUNT; i++) {
    const petal = document.createElement("div");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.animationDuration = `${8 + Math.random() * 10}s`;
    petal.style.animationDelay = `${Math.random() * 10}s`;
    petal.style.opacity = String(0.3 + Math.random() * 0.4);
    petalHost.append(petal);
  }
}
