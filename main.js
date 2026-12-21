const TEAM_DATA = [
    { name: "Arsenal", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/359.png", abbr: "ARS", color: "#EF0107", aliases: "gunners afc" },
    { name: "Aston Villa", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/362.png", abbr: "AVL", color: "#670E36", aliases: "villa avfc" },
    { name: "Bournemouth", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/349.png", abbr: "BOU", color: "#DA291C", aliases: "cherries afcb" },
    { name: "Brentford", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/337.png", abbr: "BRE", color: "#E30613", aliases: "bees" },
    { name: "Brighton", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/331.png", abbr: "BHA", color: "#0057B8", aliases: "seagulls hove albion" },
    { name: "Chelsea", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/363.png", abbr: "CHE", color: "#034694", aliases: "blues cfc" },
    { name: "Coventry City", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/388.png", abbr: "COV", color: "#27A9E1", aliases: "sky blues" },
    { name: "Crystal Palace", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/384.png", abbr: "CRY", color: "#1B458F", aliases: "eagles cpfc" },
    { name: "Everton", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/368.png", abbr: "EVE", color: "#003399", aliases: "toffees efc" },
    { name: "Fulham", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/370.png", abbr: "FUL", color: "#111111", aliases: "cottagers ffc" },
    { name: "Hull City", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/306.png", abbr: "HUL", color: "#F5A12D", aliases: "tigers" },
    { name: "Ipswich Town", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/373.png", abbr: "IPS", color: "#0044A9", aliases: "tractor boys" },
    { name: "Leeds United", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/357.png", abbr: "LEE", color: "#1D428A", aliases: "whites lufc" },
    { name: "Liverpool", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/364.png", abbr: "LIV", color: "#C8102E", aliases: "reds lfc" },
    { name: "Manchester City", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/382.png", abbr: "MCI", color: "#6CABDD", aliases: "man city mcfc sky blues" },
    { name: "Manchester United", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/360.png", abbr: "MUN", color: "#DA291C", aliases: "man utd united mufc red devils" },
    { name: "Newcastle United", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/361.png", abbr: "NEW", color: "#241F20", aliases: "magpies toon nufc" },
    { name: "Nottingham Forest", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/393.png", abbr: "NFO", color: "#DD0000", aliases: "forest nffc" },
    { name: "Sunderland", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/366.png", abbr: "SUN", color: "#EB172B", aliases: "black cats safc" },
    { name: "Tottenham Hotspur", logo: "https://a.espncdn.com/i/teamlogos/soccer/500/367.png", abbr: "TOT", color: "#132257", aliases: "spurs thfc" }
];

const teamMap = new Map(TEAM_DATA.map(team => [team.name, team]));
const totalSlots = TEAM_DATA.length;

// EmailJS configuration
const EMAILJS_ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";
const EMAILJS_SERVICE_ID = "service_3kyhnbm";
const EMAILJS_TEMPLATE_ID = "template_kej6d6a";
const EMAILJS_PUBLIC_KEY = "Qe0kcRZ6lNlIe3ThC";

// Paste your deployed Google Apps Script Web App URL here for global cross-device name blocking:
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwgp9SwSzZGVII3ANt6hwIwaZpV3OID7gSq4DS0Squ5OmlDyjz6ydVK4ndlnlUxEzcEUQ/exec";
const SUBMITTED_NAMES_KEY = "pl_predictor_submitted_names_v1";

function isGlobalBackendEnabled() {
    return (
        typeof APPS_SCRIPT_URL === "string" &&
        APPS_SCRIPT_URL.startsWith("https://script.google.com/")
    );
}

async function sendEmailNotification(playerName, formattedTable) {
    const response = await fetch(EMAILJS_ENDPOINT, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            service_id: EMAILJS_SERVICE_ID,
            template_id: EMAILJS_TEMPLATE_ID,
            user_id: EMAILJS_PUBLIC_KEY,
            template_params: {
                from_name: playerName,
                reply_to: "amr547976@gmail.com",
                subject: `New PL Prediction from ${playerName}`,
                message: formattedTable
            }
        })
    });

    if (!response.ok) {
        const detail = await response.text().catch(() => "");
        throw new Error(detail || `HTTP ${response.status}`);
    }
}

// State
const predictions = new Array(totalSlots).fill(null);
let activeSlotIndex = null;
let focusedOptionIndex = 0;
let filteredTeams = [];
let draggedIndex = null;
let resetTimer = null;
let isResetConfirming = false;
let autofillTimers = [];

// Elements
const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2");
const startForm = document.getElementById("startForm");
const startBtn = document.getElementById("startBtn");
const userNameInput = document.getElementById("userName");
const nameError = document.getElementById("nameError");
const displayName = document.getElementById("displayName");
const backBtn = document.getElementById("backBtn");
const logoMarquee = document.getElementById("logoMarquee");

const inputsContainer = document.getElementById("inputsContainer");
const predictionForm = document.getElementById("predictionForm");
const autofillBtn = document.getElementById("autofillBtn");
const resetBtn = document.getElementById("resetBtn");
const copyDraftBtn = document.getElementById("copyDraftBtn");
const submitBtn = document.getElementById("submitBtn");
const errorMessage = document.getElementById("errorMessage");
const progressCount = document.getElementById("progressCount");
const progressFill = document.getElementById("progressFill");

const pickerOverlay = document.getElementById("pickerOverlay");
const pickerPosBadge = document.getElementById("pickerPosBadge");
const pickerTitle = document.getElementById("pickerTitle");
const pickerSubtitle = document.getElementById("pickerSubtitle");
const pickerSearch = document.getElementById("pickerSearch");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const pickerList = document.getElementById("pickerList");
const pickerEmpty = document.getElementById("pickerEmpty");
const pickerRemoveBtn = document.getElementById("pickerRemoveBtn");
const closePickerBtn = document.getElementById("closePickerBtn");

const successOverlay = document.getElementById("successOverlay");
const successMessage = document.getElementById("successMessage");
const summaryGrid = document.getElementById("summaryGrid");
const copySummaryBtn = document.getElementById("copySummaryBtn");
const newPredictionBtn = document.getElementById("newPredictionBtn");

const toastContainer = document.getElementById("toastContainer");
const confettiCanvas = document.getElementById("confettiCanvas");

// Helpers
function getZoneMeta(position) {
    if (position === 1) return { cls: "zone-champ", rowCls: "zone-champ-row", label: "Champion" };
    if (position <= 4) return { cls: "zone-ucl", rowCls: "", label: "Champions League" };
    if (position === 5) return { cls: "zone-uel", rowCls: "", label: "Europa League" };
    if (position === 6) return { cls: "zone-uecl", rowCls: "", label: "Conference League" };
    if (position >= 18) return { cls: "zone-rel", rowCls: "zone-rel-row", label: "Relegation Zone" };
    return { cls: "zone-mid", rowCls: "", label: "" };
}

function createLogoElement(team) {
    const img = document.createElement("img");
    img.src = team.logo;
    img.alt = `${team.name} logo`;
    img.className = "team-logo-img";
    img.decoding = "async";
    img.onerror = () => {
        const fallback = document.createElement("span");
        fallback.className = "crest-fallback";
        fallback.style.background = team.color;
        fallback.textContent = team.abbr;
        img.replaceWith(fallback);
    };
    return img;
}

function preloadLogos() {
    TEAM_DATA.forEach(team => {
        const img = new Image();
        img.decoding = "async";
        img.src = team.logo;
    });
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("d-none");
}

function hideError() {
    errorMessage.textContent = "";
    errorMessage.classList.add("d-none");
}

function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast${type === "error" ? " toast-error" : ""}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.classList.add("toast-out");
        setTimeout(() => toast.remove(), 260);
    }, 2600);
}

// Duplicate Name Tracking (case-insensitive, whitespace-normalized)
function normalizeName(name) {
    return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function getSubmittedNames() {
    try {
        const raw = localStorage.getItem(SUBMITTED_NAMES_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function isNameTaken(name) {
    const normalized = normalizeName(name);
    if (!normalized) return false;
    return getSubmittedNames().includes(normalized);
}

function saveSubmittedName(name) {
    const normalized = normalizeName(name);
    if (!normalized) return;
    try {
        const names = getSubmittedNames();
        if (!names.includes(normalized)) {
            names.push(normalized);
            localStorage.setItem(SUBMITTED_NAMES_KEY, JSON.stringify(names));
        }
    } catch {
        // Ignore storage quota/privacy-mode errors
    }
}

function showNameError(message) {
    nameError.textContent = message;
    nameError.classList.remove("d-none");
    userNameInput.classList.remove("has-error");
    void userNameInput.offsetWidth;
    userNameInput.classList.add("has-error");
    userNameInput.focus();
}

// Global cross-device API helpers (Google Sheets + Apps Script)
async function checkNameGlobally(name) {
    if (!isGlobalBackendEnabled()) {
        return isNameTaken(name);
    }

    const url = `${APPS_SCRIPT_URL}?action=check&name=${encodeURIComponent(normalizeName(name))}`;
    const response = await fetch(url, { method: "GET", cache: "no-store" });
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    return Boolean(data.exists);
}

async function reserveAndSaveGlobally(name, tableString) {
    if (!isGlobalBackendEnabled()) {
        if (isNameTaken(name)) {
            return { ok: false, error: "duplicate" };
        }
        return { ok: true, mode: "local" };
    }

    // Use text/plain to avoid CORS preflight with Google Apps Script Web Apps
    const response = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
            action: "save",
            name,
            table: tableString
        })
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
}

// Step 1 Marquee
function initMarquee() {
    const items = [...TEAM_DATA, ...TEAM_DATA];
    const frag = document.createDocumentFragment();
    items.forEach(team => {
        const box = document.createElement("div");
        box.className = "marquee-item";
        box.title = team.name;
        box.appendChild(createLogoElement(team));
        frag.appendChild(box);
    });
    logoMarquee.appendChild(frag);
}

// Step Navigation
startForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = userNameInput.value.trim();

    if (!name) {
        showNameError("Please enter your name to start predicting.");
        return;
    }

    if (!isGlobalBackendEnabled() && isNameTaken(name)) {
        showNameError(`The name "${name}" has already been used. Please enter a different name.`);
        return;
    }

    const btnText = startBtn.querySelector(".btn-text");
    const btnSpinner = startBtn.querySelector(".btn-spinner");
    const btnArrow = startBtn.querySelector(".btn-arrow");

    if (isGlobalBackendEnabled()) {
        startBtn.disabled = true;
        btnText.textContent = "Checking name...";
        btnSpinner.classList.remove("d-none");
        btnArrow.classList.add("d-none");
    }

    try {
        const exists = await checkNameGlobally(name);
        if (exists) {
            saveSubmittedName(name);
            showNameError(`The name "${name}" has already been used. Please enter a different name.`);
            return;
        }
    } catch (error) {
        console.error("Name check error:", error);
        showNameError("Could not verify this name right now. Please check your internet connection and try again.");
        return;
    } finally {
        startBtn.disabled = false;
        btnText.textContent = "Start Predicting";
        btnSpinner.classList.add("d-none");
        btnArrow.classList.remove("d-none");
    }

    nameError.classList.add("d-none");
    userNameInput.classList.remove("has-error");
    displayName.textContent = name;

    step1.classList.add("d-none");
    step2.classList.remove("d-none", "step-enter");
    void step2.offsetWidth;
    step2.classList.add("step-enter");

    if (inputsContainer.children.length === 0) {
        renderTable();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
});

userNameInput.addEventListener("input", () => {
    if (userNameInput.value.trim()) {
        nameError.classList.add("d-none");
        userNameInput.classList.remove("has-error");
    }
});

backBtn.addEventListener("click", () => {
    step2.classList.add("d-none");
    step1.classList.remove("d-none", "step-enter");
    void step1.offsetWidth;
    step1.classList.add("step-enter");
    userNameInput.focus();
});

// Build Table Grid
function renderTable(animatedPopIndex = null) {
    inputsContainer.innerHTML = "";
    const frag = document.createDocumentFragment();

    for (let i = 0; i < totalSlots; i++) {
        const position = i + 1;
        const zone = getZoneMeta(position);
        const teamName = predictions[i];
        const team = teamName ? teamMap.get(teamName) : null;

        const slot = document.createElement("div");
        slot.className = `team-slot ${zone.rowCls}${team ? " is-filled" : ""}${animatedPopIndex === i ? " pop-in" : ""}`;
        slot.dataset.index = String(i);
        slot.setAttribute("role", "button");
        slot.setAttribute("tabindex", "0");
        slot.setAttribute("draggable", team ? "true" : "false");
        slot.setAttribute("aria-label", team ? `Position ${position}: ${team.name}` : `Position ${position}: Select team`);
        slot.style.animationDelay = animatedPopIndex === null ? `${Math.min(i * 18, 280)}ms` : "0ms";

        // Position Badge
        const posBadge = document.createElement("span");
        posBadge.className = `pos-badge ${zone.cls}`;
        posBadge.textContent = String(position);

        // Crest Container
        const crestBox = document.createElement("div");
        crestBox.className = "slot-crest-box";
        if (team) {
            crestBox.appendChild(createLogoElement(team));
        } else {
            crestBox.innerHTML = `
                <svg class="placeholder-shield" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
            `;
        }

        // Info
        const info = document.createElement("div");
        info.className = "slot-info";

        const nameEl = document.createElement("span");
        nameEl.className = `slot-team-name${team ? "" : " is-placeholder"}`;
        nameEl.textContent = team ? team.name : "Select team...";
        info.appendChild(nameEl);

        if (zone.label) {
            const tag = document.createElement("span");
            tag.className = "slot-zone-tag";
            tag.textContent = zone.label;
            info.appendChild(tag);
        }

        // Controls
        const controls = document.createElement("div");
        controls.className = "slot-controls";

        if (team) {
            const clearBtn = document.createElement("button");
            clearBtn.type = "button";
            clearBtn.className = "slot-clear";
            clearBtn.title = `Remove ${team.name}`;
            clearBtn.setAttribute("aria-label", `Remove ${team.name}`);
            clearBtn.textContent = "×";
            clearBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                predictions[i] = null;
                hideError();
                updateSlot(i);
                updateProgress();
            });
            controls.appendChild(clearBtn);

            const grip = document.createElement("span");
            grip.className = "drag-grip";
            grip.title = "Drag to swap position";
            grip.setAttribute("aria-hidden", "true");
            grip.innerHTML = `
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                    <circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/>
                    <circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/>
                    <circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/>
                </svg>
            `;
            controls.appendChild(grip);
        } else {
            controls.innerHTML = `
                <svg class="slot-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6"/>
                </svg>
            `;
        }

        slot.append(posBadge, crestBox, info, controls);
        attachSlotEvents(slot, i);
        frag.appendChild(slot);
    }

    inputsContainer.appendChild(frag);
    updateProgress();
}

function updateSlot(index, animatePop = false) {
    const existing = inputsContainer.querySelector(`.team-slot[data-index="${index}"]`);
    if (!existing) return;

    const position = index + 1;
    const zone = getZoneMeta(position);
    const teamName = predictions[index];
    const team = teamName ? teamMap.get(teamName) : null;

    existing.className = `team-slot ${zone.rowCls}${team ? " is-filled" : ""}${animatePop ? " pop-in" : ""}`;
    existing.style.animationDelay = "0ms";
    existing.style.opacity = "1";
    existing.setAttribute("draggable", team ? "true" : "false");
    existing.setAttribute("aria-label", team ? `Position ${position}: ${team.name}` : `Position ${position}: Select team`);

    const crestBox = existing.querySelector(".slot-crest-box");
    crestBox.innerHTML = "";
    if (team) {
        crestBox.appendChild(createLogoElement(team));
    } else {
        crestBox.innerHTML = `
            <svg class="placeholder-shield" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
        `;
    }

    const nameEl = existing.querySelector(".slot-team-name");
    nameEl.className = `slot-team-name${team ? "" : " is-placeholder"}`;
    nameEl.textContent = team ? team.name : "Select team...";

    const controls = existing.querySelector(".slot-controls");
    controls.innerHTML = "";
    if (team) {
        const clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "slot-clear";
        clearBtn.title = `Remove ${team.name}`;
        clearBtn.setAttribute("aria-label", `Remove ${team.name}`);
        clearBtn.textContent = "×";
        clearBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            predictions[index] = null;
            hideError();
            updateSlot(index);
            updateProgress();
        });
        controls.appendChild(clearBtn);

        const grip = document.createElement("span");
        grip.className = "drag-grip";
        grip.title = "Drag to swap position";
        grip.setAttribute("aria-hidden", "true");
        grip.innerHTML = `
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                <circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/>
                <circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/>
                <circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/>
            </svg>
        `;
        controls.appendChild(grip);
    } else {
        controls.innerHTML = `
            <svg class="slot-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6"/>
            </svg>
        `;
    }

    if (animatePop) {
        void existing.offsetWidth;
        existing.classList.add("pop-in");
    }
}

function attachSlotEvents(slot, index) {
    slot.addEventListener("click", () => openPicker(index));

    slot.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openPicker(index);
        }
    });

    slot.addEventListener("dragstart", (e) => {
        if (!predictions[index]) {
            e.preventDefault();
            return;
        }
        draggedIndex = index;
        slot.classList.add("is-dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(index));
    });

    slot.addEventListener("dragend", () => {
        draggedIndex = null;
        slot.classList.remove("is-dragging");
        inputsContainer.querySelectorAll(".is-drag-over").forEach(el => el.classList.remove("is-drag-over"));
    });

    slot.addEventListener("dragover", (e) => {
        if (draggedIndex === null || draggedIndex === index) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        slot.classList.add("is-drag-over");
    });

    slot.addEventListener("dragleave", () => {
        slot.classList.remove("is-drag-over");
    });

    slot.addEventListener("drop", (e) => {
        e.preventDefault();
        slot.classList.remove("is-drag-over");
        if (draggedIndex === null || draggedIndex === index) return;

        const temp = predictions[index];
        predictions[index] = predictions[draggedIndex];
        predictions[draggedIndex] = temp;

        updateSlot(draggedIndex, Boolean(predictions[draggedIndex]));
        updateSlot(index, Boolean(predictions[index]));
        updateProgress();
        hideError();
        showToast(`Swapped #${draggedIndex + 1} ↔ #${index + 1}`);
        draggedIndex = null;
    });
}

function updateProgress() {
    const filled = predictions.filter(Boolean).length;
    progressCount.textContent = `${filled} / ${totalSlots} selected`;
    progressFill.style.width = `${(filled / totalSlots) * 100}%`;
}

// Custom Team Picker Modal
function openPicker(index) {
    activeSlotIndex = index;
    const position = index + 1;
    const zone = getZoneMeta(position);
    const currentTeam = predictions[index];

    pickerPosBadge.className = `pos-badge ${zone.cls}`;
    pickerPosBadge.textContent = String(position);
    pickerTitle.textContent = `Position #${position}${zone.label ? ` • ${zone.label}` : ""}`;

    pickerSearch.value = "";
    clearSearchBtn.classList.add("d-none");
    pickerRemoveBtn.classList.toggle("d-none", !currentTeam);

    renderPickerOptions();
    pickerOverlay.classList.remove("d-none");
    document.body.style.overflow = "hidden";

    setTimeout(() => pickerSearch.focus(), 60);
}

function closePicker() {
    pickerOverlay.classList.add("d-none");
    document.body.style.overflow = "";
    activeSlotIndex = null;
}

function renderPickerOptions() {
    if (activeSlotIndex === null) return;

    const query = pickerSearch.value.trim().toLowerCase();
    const currentTeam = predictions[activeSlotIndex];
    const usedElsewhere = new Set(
        predictions.filter((team, idx) => team && idx !== activeSlotIndex)
    );

    const available = TEAM_DATA.filter(team => !usedElsewhere.has(team.name));
    filteredTeams = available.filter(team => {
        if (!query) return true;
        return (
            team.name.toLowerCase().includes(query) ||
            team.abbr.toLowerCase().includes(query) ||
            team.aliases.includes(query)
        );
    });

    pickerSubtitle.textContent = query
        ? `${filteredTeams.length} of ${available.length} club${available.length === 1 ? "" : "s"} shown`
        : `${available.length} club${available.length === 1 ? "" : "s"} available`;
    pickerList.innerHTML = "";
    focusedOptionIndex = 0;

    if (filteredTeams.length === 0) {
        pickerEmpty.classList.remove("d-none");
        return;
    }

    pickerEmpty.classList.add("d-none");
    const frag = document.createDocumentFragment();

    filteredTeams.forEach((team, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `picker-option${idx === 0 && query ? " is-active" : ""}${team.name === currentTeam ? " is-current" : ""}`;
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", String(team.name === currentTeam));
        btn.style.animationDelay = `${Math.min(idx * 14, 180)}ms`;

        const logoWrap = document.createElement("span");
        logoWrap.className = "picker-option-logo";
        logoWrap.appendChild(createLogoElement(team));

        const textWrap = document.createElement("span");
        const nameSpan = document.createElement("span");
        nameSpan.className = "picker-option-name";
        nameSpan.textContent = team.name;
        textWrap.appendChild(nameSpan);

        if (team.name === currentTeam) {
            const badge = document.createElement("span");
            badge.className = "picker-option-badge";
            badge.textContent = "Current pick";
            textWrap.appendChild(document.createElement("br"));
            textWrap.appendChild(badge);
        }

        btn.append(logoWrap, textWrap);
        btn.addEventListener("click", () => selectTeamForActiveSlot(team.name));
        frag.appendChild(btn);
    });

    pickerList.appendChild(frag);
}

function selectTeamForActiveSlot(teamName) {
    if (activeSlotIndex === null) return;
    const idx = activeSlotIndex;
    predictions[idx] = teamName;
    hideError();
    updateSlot(idx, true);
    updateProgress();
    closePicker();
}

function updateActiveOptionHighlight() {
    const buttons = pickerList.querySelectorAll(".picker-option");
    buttons.forEach((btn, i) => {
        btn.classList.toggle("is-active", i === focusedOptionIndex);
        if (i === focusedOptionIndex) {
            btn.scrollIntoView({ block: "nearest" });
        }
    });
}

pickerSearch.addEventListener("input", () => {
    clearSearchBtn.classList.toggle("d-none", !pickerSearch.value);
    renderPickerOptions();
});

pickerSearch.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filteredTeams.length) {
            focusedOptionIndex = (focusedOptionIndex + 1) % filteredTeams.length;
            updateActiveOptionHighlight();
        }
    } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filteredTeams.length) {
            focusedOptionIndex = (focusedOptionIndex - 1 + filteredTeams.length) % filteredTeams.length;
            updateActiveOptionHighlight();
        }
    } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredTeams[focusedOptionIndex]) {
            selectTeamForActiveSlot(filteredTeams[focusedOptionIndex].name);
        }
    }
});

clearSearchBtn.addEventListener("click", () => {
    pickerSearch.value = "";
    clearSearchBtn.classList.add("d-none");
    renderPickerOptions();
    pickerSearch.focus();
});

pickerRemoveBtn.addEventListener("click", () => {
    if (activeSlotIndex === null) return;
    const idx = activeSlotIndex;
    predictions[idx] = null;
    updateSlot(idx);
    updateProgress();
    closePicker();
});

closePickerBtn.addEventListener("click", closePicker);
pickerOverlay.addEventListener("click", (e) => {
    if (e.target === pickerOverlay) closePicker();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        if (!pickerOverlay.classList.contains("d-none")) closePicker();
        if (!successOverlay.classList.contains("d-none")) closeSuccessModal();
    }
});

// Autofill Remaining with Staggered Animation
function clearAutofillTimers() {
    autofillTimers.forEach(t => clearTimeout(t));
    autofillTimers = [];
}

autofillBtn.addEventListener("click", () => {
    clearAutofillTimers();
    hideError();

    const selected = new Set(predictions.filter(Boolean));
    const available = TEAM_DATA.map(t => t.name).filter(name => !selected.has(name));

    if (available.length === 0) {
        showToast("All 20 clubs are already placed!");
        return;
    }

    // Fisher-Yates shuffle
    for (let i = available.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [available[i], available[j]] = [available[j], available[i]];
    }

    const emptyIndices = [];
    for (let i = 0; i < totalSlots; i++) {
        if (!predictions[i]) emptyIndices.push(i);
    }

    emptyIndices.forEach((slotIdx, step) => {
        const timer = setTimeout(() => {
            predictions[slotIdx] = available[step];
            updateSlot(slotIdx, true);
            updateProgress();
        }, step * 38);
        autofillTimers.push(timer);
    });

    showToast(`Filled ${emptyIndices.length} remaining club${emptyIndices.length === 1 ? "" : "s"}!`);
});

// Inline 2-Click Reset
resetBtn.addEventListener("click", () => {
    if (!predictions.some(Boolean)) {
        showToast("Table is already empty.", "error");
        return;
    }

    if (!isResetConfirming) {
        isResetConfirming = true;
        resetBtn.classList.add("confirming");
        resetBtn.querySelector("span").textContent = "Confirm Reset?";
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
            isResetConfirming = false;
            resetBtn.classList.remove("confirming");
            resetBtn.querySelector("span").textContent = "Reset";
        }, 3000);
        return;
    }

    clearTimeout(resetTimer);
    clearAutofillTimers();
    isResetConfirming = false;
    resetBtn.classList.remove("confirming");
    resetBtn.querySelector("span").textContent = "Reset";

    predictions.fill(null);
    hideError();
    renderTable();
    showToast("Table cleared!");
});

// Copy Table Text
function formatTableText() {
    const name = userNameInput.value.trim() || "My";
    const header = `🏆 ${name}'s Premier League Prediction:`;
    const lines = predictions.map((team, i) => `${i + 1}. ${team || "—"}`);
    return `${header}\n${lines.join("\n")}`;
}

async function copyTableToClipboard() {
    const text = formatTableText();
    try {
        await navigator.clipboard.writeText(text);
        showToast("Table copied to clipboard!");
    } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        showToast("Table copied to clipboard!");
    }
}

copyDraftBtn.addEventListener("click", copyTableToClipboard);
copySummaryBtn.addEventListener("click", copyTableToClipboard);

// Form Submit & Validation
predictionForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideError();

    const missingIndices = [];
    const seen = new Set();

    predictions.forEach((teamName, idx) => {
        const slotEl = inputsContainer.querySelector(`.team-slot[data-index="${idx}"]`);
        slotEl?.classList.remove("is-invalid");

        if (!teamName || !teamMap.has(teamName) || seen.has(teamName)) {
            missingIndices.push(idx);
            slotEl?.classList.add("is-invalid");
        } else {
            seen.add(teamName);
        }
    });

    if (missingIndices.length > 0) {
        const firstMissing = missingIndices[0];
        showError(`Please fill all 20 positions before saving. ${missingIndices.length} slot${missingIndices.length === 1 ? " is" : "s are"} still empty (starting at #${firstMissing + 1}).`);
        const target = inputsContainer.querySelector(`.team-slot[data-index="${firstMissing}"]`);
        target?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
    }

    const playerName = userNameInput.value.trim();
    if (!isGlobalBackendEnabled() && isNameTaken(playerName)) {
        showError(`The name "${playerName}" has already been used. Go back and enter a different name.`);
        showToast("This name was already used.", "error");
        return;
    }

    const btnText = submitBtn.querySelector(".btn-text");
    const btnSpinner = submitBtn.querySelector(".btn-spinner");
    const btnArrow = submitBtn.querySelector(".btn-arrow");

    submitBtn.disabled = true;
    btnText.textContent = "Saving Prediction...";
    btnSpinner.classList.remove("d-none");
    btnArrow.classList.add("d-none");

    const predictionData = {
        Name: playerName,
        Table: predictions.join(" | ")
    };

    const formattedTable = predictions.map((team, i) => `${i + 1}. ${team}`).join("\n");

    try {
        // Step A: Atomically reserve the name + save row in Google Sheets (prevents cross-device duplicates)
        const globalResult = await reserveAndSaveGlobally(predictionData.Name, predictionData.Table);
        if (!globalResult.ok) {
            if (globalResult.error === "duplicate") {
                saveSubmittedName(predictionData.Name);
                showError(`Sorry, "${predictionData.Name}" was already taken by someone else. Go back and choose a different name.`);
                showToast("This name is already taken!", "error");
                return;
            }
            throw new Error(globalResult.error || "Global save failed");
        }

        // Step B: Send email notification via EmailJS
        if (isGlobalBackendEnabled()) {
            try {
                await sendEmailNotification(predictionData.Name, formattedTable);
            } catch (emailErr) {
                console.warn("EmailJS notification failed, but prediction is saved in Google Sheet:", emailErr);
            }
        } else {
            await sendEmailNotification(predictionData.Name, formattedTable);
        }

        saveSubmittedName(predictionData.Name);
        openSuccessModal(predictionData.Name);
        launchConfetti();
    } catch (error) {
        console.error("Submission error:", error);
        showError("Oops! Could not send your prediction right now. Please check your internet connection and try again.");
        showToast("Failed to save prediction.", "error");
    } finally {
        submitBtn.disabled = false;
        btnText.textContent = "Save Prediction";
        btnSpinner.classList.add("d-none");
        btnArrow.classList.remove("d-none");
    }
});

// Success Modal
function openSuccessModal(playerName) {
    successMessage.textContent = `Awesome ${playerName}! Your 20-team Premier League table has been saved.`;
    summaryGrid.innerHTML = "";

    const frag = document.createDocumentFragment();
    predictions.forEach((teamName, idx) => {
        const pos = idx + 1;
        const zone = getZoneMeta(pos);
        const team = teamMap.get(teamName);

        const row = document.createElement("div");
        row.className = "summary-row";

        const badge = document.createElement("span");
        badge.className = `summary-pos ${zone.cls}`;
        badge.textContent = String(pos);

        const label = document.createElement("span");
        label.textContent = teamName;

        row.append(badge, createLogoElement(team), label);
        frag.appendChild(row);
    });

    summaryGrid.appendChild(frag);
    successOverlay.classList.remove("d-none");
    document.body.style.overflow = "hidden";
}

function closeSuccessModal() {
    successOverlay.classList.add("d-none");
    document.body.style.overflow = "";
}

function startNewPrediction() {
    closeSuccessModal();
    clearAutofillTimers();
    predictions.fill(null);
    hideError();
    if (inputsContainer.children.length > 0) {
        renderTable();
    }
    userNameInput.value = "";
    nameError.classList.add("d-none");
    userNameInput.classList.remove("has-error");
    step2.classList.add("d-none");
    step1.classList.remove("d-none", "step-enter");
    void step1.offsetWidth;
    step1.classList.add("step-enter");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => userNameInput.focus(), 120);
}

newPredictionBtn.addEventListener("click", startNewPrediction);
successOverlay.addEventListener("click", (e) => {
    if (e.target === successOverlay) closeSuccessModal();
});

// Lightweight Premier League Confetti Burst
function launchConfetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = confettiCanvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    confettiCanvas.width = window.innerWidth * dpr;
    confettiCanvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#00ff85", "#04f5ff", "#ff2882", "#f5b700", "#ffffff", "#8b2cff"];
    const pieces = Array.from({ length: 110 }, () => ({
        x: Math.random() * window.innerWidth,
        y: -20 - Math.random() * 140,
        w: 6 + Math.random() * 7,
        h: 4 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 4.5,
        vy: 3.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        color: colors[Math.floor(Math.random() * colors.length)]
    }));

    const start = performance.now();
    const duration = 2600;

    function frame(now) {
        const elapsed = now - start;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        const fade = elapsed > duration - 700 ? Math.max(0, (duration - elapsed) / 700) : 1;
        ctx.globalAlpha = fade;

        pieces.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.08;
            p.rot += p.vRot;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        });

        ctx.globalAlpha = 1;
        if (elapsed < duration) {
            requestAnimationFrame(frame);
        } else {
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        }
    }

    requestAnimationFrame(frame);
}

// Init
preloadLogos();
initMarquee();
