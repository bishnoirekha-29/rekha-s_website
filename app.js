// Single place to update practice contact details once Gmail / ICAI FRN name are finalized.
const SITE_CONFIG = {
  principalName: "CA Rekha Bishnoi",
  whatsappDigits: "919660839789",
  // Provisional Gmail handle — update once you create your Google account
  businessEmail: "carekhabishnoi@gmail.com",
};

const PMEGP_CAPS = {
  manufacturing: 5000000, // ₹50 Lakhs
  service: 2000000,       // ₹20 Lakhs
};

const PMEGP_RATES = {
  general: {
    ownPct: 0.10,
    urban: 0.15,
    rural: 0.25,
  },
  special: {
    ownPct: 0.05,
    urban: 0.25,
    rural: 0.35,
  },
};

const formatINR = (amount) =>
  "₹" + Math.round(amount).toLocaleString("en-IN");

// Mobile Navigation Toggle
const navToggle = document.querySelector(".nav-toggle");
const primaryNav = document.getElementById("primary-nav");

if (navToggle && primaryNav) {
  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
    primaryNav.classList.toggle("is-open");
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navToggle.setAttribute("aria-expanded", "false");
      primaryNav.classList.remove("is-open");
    });
  });
}

// PMEGP Subsidy & Loan Estimator State
const estimatorState = {
  sector: "manufacturing",
  category: "general",
  area: "urban",
  cost: 1500000,
};

const costRange = document.getElementById("project-cost-range");
const costDisplay = document.getElementById("cost-display");
const maxCapLabel = document.getElementById("max-cap-label");
const rateBadge = document.getElementById("rate-badge");
const outSubsidy = document.getElementById("out-subsidy");
const outOwn = document.getElementById("out-own");
const outOwnPct = document.getElementById("out-own-pct");
const outLoan = document.getElementById("out-loan");
const outNet = document.getElementById("out-net");
const attachEstimateBtn = document.getElementById("attach-estimate-btn");

function updateEstimator() {
  if (!costRange) return;

  const maxCap = PMEGP_CAPS[estimatorState.sector];
  costRange.max = String(maxCap);
  if (estimatorState.cost > maxCap) {
    estimatorState.cost = maxCap;
    costRange.value = String(maxCap);
  }

  const rule = PMEGP_RATES[estimatorState.category];
  const subsidyPct = rule[estimatorState.area];
  const ownPct = rule.ownPct;

  const cost = estimatorState.cost;
  const ownAmt = cost * ownPct;
  const loanAmt = cost - ownAmt;
  const subsidyAmt = cost * subsidyPct;
  const netLoan = loanAmt - subsidyAmt;

  costDisplay.textContent = formatINR(cost);
  maxCapLabel.textContent =
    estimatorState.sector === "manufacturing" ? "₹50 Lakhs Max" : "₹20 Lakhs Max";
  rateBadge.textContent = `${Math.round(subsidyPct * 100)}% Subsidy · ${Math.round(ownPct * 100)}% Own`;

  outSubsidy.textContent = formatINR(subsidyAmt);
  outOwn.textContent = formatINR(ownAmt);
  outOwnPct.textContent = `${Math.round(ownPct * 100)}% of project cost`;
  outLoan.textContent = formatINR(loanAmt);
  outNet.textContent = formatINR(netLoan);
}

document.querySelectorAll(".seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const group = btn.parentElement;
    group.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    if (btn.dataset.sector) estimatorState.sector = btn.dataset.sector;
    if (btn.dataset.category) estimatorState.category = btn.dataset.category;
    if (btn.dataset.area) estimatorState.area = btn.dataset.area;

    updateEstimator();
  });
});

if (costRange) {
  costRange.addEventListener("input", () => {
    estimatorState.cost = Number(costRange.value);
    updateEstimator();
  });
  updateEstimator();
}

// Attach Estimator Output to Query Form
let lastAutoNote = "";
if (attachEstimateBtn) {
  attachEstimateBtn.addEventListener("click", () => {
    const schemeSelect = document.getElementById("scheme");
    const budgetInput = document.getElementById("budget");
    const categorySelect = document.getElementById("category-area");
    const notesInput = document.getElementById("notes");

    const sectorText =
      estimatorState.sector === "manufacturing"
        ? "PMEGP — Manufacturing (Up to ₹50L)"
        : "PMEGP — Service / Business (Up to ₹20L)";

    if (schemeSelect) schemeSelect.value = sectorText;
    if (budgetInput) budgetInput.value = formatINR(estimatorState.cost);

    const rule = PMEGP_RATES[estimatorState.category];
    const subsidyPct = Math.round(rule[estimatorState.area] * 100);
    const catValue = `${
      estimatorState.category === "general"
        ? "General"
        : "Special (Women/SC/ST/OBC/Minority)"
    } — ${estimatorState.area === "urban" ? "Urban" : "Rural"} (${subsidyPct}% Subsidy)`;

    if (categorySelect) {
      const matchingOption = Array.from(categorySelect.options).find(
        (opt) => opt.value === catValue
      );
      if (matchingOption) categorySelect.value = catValue;
    }

    const generatedNote = `Interested in PMEGP ${estimatorState.sector} DPR for ~${formatINR(
      estimatorState.cost
    )} (${catValue}). Estimated subsidy: ${outSubsidy.textContent}.`;

    if (notesInput && (!notesInput.value.trim() || notesInput.value === lastAutoNote)) {
      notesInput.value = generatedNote;
      lastAutoNote = generatedNote;
    }

    document.getElementById("query")?.scrollIntoView({ behavior: "smooth" });
    document.getElementById("full-name")?.focus({ preventScroll: true });
  });
}

// Query Form Validation & Direct Handoff
const queryForm = document.getElementById("dpr-query-form");
const formFeedback = document.getElementById("form-feedback");
const submissionPanel = document.getElementById("submission-panel");
const briefPreview = document.getElementById("brief-preview");
const waSendLink = document.getElementById("wa-send-link");
const mailSendLink = document.getElementById("mail-send-link");
const copyBriefBtn = document.getElementById("copy-brief-btn");
const displayEmail = document.getElementById("display-email");

if (displayEmail) {
  displayEmail.textContent = SITE_CONFIG.businessEmail;
}

function buildQueryBrief(data) {
  return [
    `New Consultation Query — ${SITE_CONFIG.principalName}`,
    "----------------------------------------",
    `Name: ${data.fullName}`,
    `Phone / WhatsApp: ${data.phone}`,
    `Email: ${data.email || "Not provided"}`,
    `Location: ${data.city}`,
    `Scheme / Service: ${data.scheme}`,
    `Estimated Project Cost: ${data.budget || "Not specified"}`,
    `Category & Area: ${data.categoryArea}`,
    "",
    "Project Details:",
    data.notes,
  ].join("\n");
}

if (queryForm) {
  queryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formFeedback.textContent = "";
    formFeedback.className = "form-feedback";

    const fullName = document.getElementById("full-name").value.trim();
    const phoneRaw = document.getElementById("phone").value.trim();
    const phoneDigits = phoneRaw.replace(/\D/g, "");
    const email = document.getElementById("email").value.trim();
    const city = document.getElementById("city").value.trim();
    const scheme = document.getElementById("scheme").value;
    const budget = document.getElementById("budget").value.trim();
    const categoryArea = document.getElementById("category-area").value;
    const notes = document.getElementById("notes").value.trim();

    if (!fullName) {
      formFeedback.textContent = "Please enter your full name.";
      formFeedback.classList.add("is-error");
      return;
    }

    if (phoneDigits.length < 10) {
      formFeedback.textContent = "Please enter a valid 10-digit mobile / WhatsApp number.";
      formFeedback.classList.add("is-error");
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formFeedback.textContent = "Please enter a valid email address or leave it blank.";
      formFeedback.classList.add("is-error");
      return;
    }

    if (!city) {
      formFeedback.textContent = "Please enter your city and state.";
      formFeedback.classList.add("is-error");
      return;
    }

    if (!notes || notes.length < 10) {
      formFeedback.textContent =
        "Please add a short description of your project or query (at least 10 characters).";
      formFeedback.classList.add("is-error");
      return;
    }

    const brief = buildQueryBrief({
      fullName,
      phone: phoneRaw,
      email,
      city,
      scheme,
      budget,
      categoryArea,
      notes,
    });

    briefPreview.textContent = brief;
    waSendLink.href = `https://wa.me/${SITE_CONFIG.whatsappDigits}?text=${encodeURIComponent(
      brief
    )}`;
    const mailSubject = `DPR / Subsidy Query — ${fullName} (${scheme})`;
    mailSendLink.href = `mailto:${SITE_CONFIG.businessEmail}?subject=${encodeURIComponent(
      mailSubject
    )}&body=${encodeURIComponent(brief)}`;

    submissionPanel.hidden = false;
    formFeedback.textContent =
      "Your structured brief is ready. Click WhatsApp or Email below to send it directly.";
    formFeedback.classList.add("is-success");
  });
}

if (copyBriefBtn) {
  copyBriefBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(briefPreview.textContent);
      copyBriefBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBriefBtn.textContent = "Copy Summary";
      }, 2000);
    } catch {
      copyBriefBtn.textContent = "Select & Copy Manually";
    }
  });
}
