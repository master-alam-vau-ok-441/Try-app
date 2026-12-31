const profiles = [
  "Studio Webcam Feed",
  "OBS Virtual Monitor",
  "Mobile Preview Slot A",
  "Mobile Preview Slot B",
  "QA Test Stream"
];

let selectedProfile = null;
let selectedPreset = "Head Rotation";
let selectedMode = "Video Output";
let obsConnected = false;

const $ = (id) => document.getElementById(id);

function showScreen(name) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(`screen-${name}`).classList.add("active");
  $("btnBack").classList.toggle("hidden", name === "home");
}

document.querySelectorAll("[data-screen]").forEach((el) => {
  el.addEventListener("click", () => showScreen(el.dataset.screen));
});
$("btnBack").addEventListener("click", () => showScreen("home"));

function appendLog(line) {
  const box = $("camLog");
  const current = box.textContent.replace(/\nsystem@terminal:~# █$/, "");
  box.textContent = `${current}\n${line}\nsystem@terminal:~# █`;
}

// Profiles dropdown
function renderProfiles(filter = "") {
  const list = $("appList");
  const items = profiles.filter((p) => p.toLowerCase().includes(filter.toLowerCase()));
  list.innerHTML = items
    .map((p) => `<div class="app-item ${p === selectedProfile ? "active" : ""}" data-p="${p}"><span>${p}</span><span>○</span></div>`)
    .join("");
  list.querySelectorAll(".app-item").forEach((row) => {
    row.addEventListener("click", () => {
      selectedProfile = row.dataset.p;
      $("selectedAppLabel").textContent = selectedProfile;
      $("appDropdownPanel").classList.add("hidden");
      appendLog(`[INFO] Profile selected: ${selectedProfile}`);
    });
  });
}

$("btnAppDropdown").addEventListener("click", () => {
  $("appDropdownPanel").classList.toggle("hidden");
  renderProfiles($("appSearch").value);
});
$("appSearch").addEventListener("input", (e) => renderProfiles(e.target.value));

// Media pickers
function setMediaPreview(file, type) {
  if (!file) return;
  const url = URL.createObjectURL(file);
  $("camPreviewWrap").classList.remove("hidden");
  if (type === "image") {
    $("camPhotoName").textContent = file.name;
    $("camVideoPreview").classList.add("hidden");
    $("camImgPreview").src = url;
    $("camImgPreview").classList.remove("hidden");
  } else {
    $("camVideoName").textContent = file.name;
    $("camImgPreview").classList.add("hidden");
    $("camVideoPreview").src = url;
    $("camVideoPreview").classList.remove("hidden");
  }
  appendLog(`[LOADED] ${type}: ${file.name}`);
}

$("camPhotoInput").addEventListener("change", (e) => setMediaPreview(e.target.files[0], "image"));
$("camVideoInput").addEventListener("change", (e) => setMediaPreview(e.target.files[0], "video"));

$("btnInject").addEventListener("click", () => {
  if (!selectedProfile) {
    appendLog("[WARN] Select a profile first.");
    return;
  }
  $("pipeStatus").textContent = "ACTIVE";
  appendLog(`[STREAM] Loaded feed for ${selectedProfile}`);
});

// Deepfake AI
document.querySelectorAll("#presetChips .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("#presetChips .chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    selectedPreset = chip.dataset.preset;
  });
});

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedMode = btn.dataset.mode;
  });
});

$("faceInput").addEventListener("change", (e) => {
  if (e.target.files[0]) $("faceName").textContent = e.target.files[0].name;
});
$("targetInput").addEventListener("change", (e) => {
  if (e.target.files[0]) $("targetName").textContent = e.target.files[0].name;
});
$("aiPrompt").addEventListener("input", (e) => {
  $("aiCount").textContent = e.target.value.length;
});
$("btnGenerateAi").addEventListener("click", () => {
  const note = $("aiPrompt").value.trim() || "default";
  $("aiStatus").textContent = `Queued: ${selectedPreset} • ${selectedMode} (${note})`;
});

// OBS WebSocket
$("btnObsConnect").addEventListener("click", () => {
  const ip = $("obsIp").value.trim() || "127.0.0.1";
  const port = $("obsPort").value.trim() || "4455";
  $("obsBridgeText").textContent = `⏳ Connecting to ws://${ip}:${port}...`;
  const ws = new WebSocket(`ws://${ip}:${port}`);
  const timeout = setTimeout(() => {
    ws.close();
    $("obsBridgeText").textContent = `⚠️ Timeout on ${ip}:${port} (OBS not reachable)`;
  }, 2500);

  ws.onopen = () => {
    clearTimeout(timeout);
    obsConnected = true;
    $("obsBridgeText").textContent = `✅ Bridge Unlocked (${ip}:${port})`;
    $("obsStateSmall").textContent = "ONLINE";
    $("btnConnectFlow").disabled = false;
  };
  ws.onerror = () => {
    clearTimeout(timeout);
    $("obsBridgeText").textContent = `❌ Unreachable (${ip}:${port})`;
  };
});

// Demo Card export
$("docPhotoInput").addEventListener("change", (e) => {
  if (e.target.files[0]) $("docPhotoName").textContent = e.target.files[0].name;
});
$("btnCreateDoc").addEventListener("click", () => {
  const payload = {
    country: $("docCountry").value,
    type: $("docType").value,
    firstName: $("docFirst").value.trim(),
    lastName: $("docLast").value.trim(),
    dob: $("docDob").value,
    gender: $("docGender").value,
    docNumber: $("docNumber").value.trim(),
    nationality: $("docNationality").value.trim()
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "demo-card.json";
  a.click();
});

renderProfiles();
