// Auto-compiled from Options.jsx via esbuild
(function () {
  const { useState, useEffect, useRef, useCallback } = React;
const PF_IDS = [
  "pf-firstname",
  "pf-lastname",
  "pf-email",
  "pf-phone",
  "pf-whatsapp",
  "pf-address",
  "pf-nationality",
  "pf-languages",
  "pf-university",
  "pf-degree",
  "pf-major",
  "pf-gpa",
  "pf-gradyear",
  "pf-10th-marks",
  "pf-10th-year",
  "pf-10th-board",
  "pf-12th-marks",
  "pf-12th-year",
  "pf-12th-board",
  "pf-backlogs",
  "pf-notice-period",
  "pf-work-mode",
  "pf-shifts",
  "pf-linkedin",
  "pf-github",
  "pf-portfolio",
  "pf-resumelink",
  "pf-skills",
  "pf-project",
  "pf-about-self",
  "pf-why-hire",
  "pf-experience",
  "pf-current-location",
  "pf-comfortable-location",
  "pf-stipend",
  "pf-ctc",
  "pf-in-person",
  "pf-authwork",
  "pf-visa",
  "pf-gender",
  "pf-ethnicity",
  "pf-veteran",
  "pf-disability"
];
const DEFAULT_PROFILE = {
  "pf-firstname": "TK Vamshi",
  "pf-lastname": "Krishna",
  "pf-email": "tirumalagirivamshikrishna@gmail.com",
  "pf-phone": "7660098895",
  "pf-whatsapp": "7660098895",
  "pf-address": "KHB Diamond Apts Kengeri Satellite town, Bengaluru Karnataka 560060",
  "pf-nationality": "Indian",
  "pf-languages": "English, Kannada, Telugu, Hindi",
  "pf-university": "Vellore Institute of Technology",
  "pf-degree": "M.Tech",
  "pf-major": "Computer Science Engineering",
  "pf-gpa": "8.70",
  "pf-gradyear": "2026",
  "pf-10th-marks": "90%",
  "pf-10th-year": "2019",
  "pf-10th-board": "CBSE",
  "pf-12th-marks": "88%",
  "pf-12th-year": "2021",
  "pf-12th-board": "CBSE",
  "pf-backlogs": "0",
  "pf-notice-period": "Immediate",
  "pf-work-mode": "Hybrid",
  "pf-shifts": "Yes",
  "pf-linkedin": "https://www.linkedin.com/in/tkvamshi/",
  "pf-github": "https://github.com/Vamshi7023",
  "pf-portfolio": "https://portfolio-vamshi-krishna.vercel.app/",
  "pf-resumelink": "",
  "pf-skills": "",
  "pf-project": "Built BrowseCart, a high-performance e-commerce backend service using Node.js, Express, MongoDB, and Redis. It solves high-concurrency catalog searching and checkout performance bottlenecks. I personally architected the RESTful APIs, JWT authentication, and distributed Redis caching layer. The hardest technical problem was solving race conditions and cache invalidation during flash-sale inventory updates, which I solved using Redis distributed locks and atomic database operations. GitHub: https://github.com/Vamshi7023 | Portfolio: https://portfolio-vamshi-krishna.vercel.app/",
  "pf-about-self": "I am a Full Stack Developer skilled in Node.js, Express, React, and MongoDB/SQL. I build responsive web applications, secure REST APIs, and automated CI/CD pipelines with strong problem-solving and clean code practices.",
  "pf-why-hire": "I bring strong foundations in computer science and full-stack software development, with practical experience building scalable backend APIs, Redis caching layers, and responsive React frontends. I write clean, maintainable code, learn quickly, and am ready to make immediate contributions.",
  "pf-experience": "Fresher",
  "pf-current-location": "Bengaluru",
  "pf-comfortable-location": "Yes",
  "pf-stipend": "40000",
  "pf-ctc": "450000",
  "pf-in-person": "Yes",
  "pf-authwork": "Yes",
  "pf-visa": "No",
  "pf-gender": "Male",
  "pf-ethnicity": "Asian",
  "pf-veteran": "No",
  "pf-disability": "No"
};
function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}
function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = (e) => {
    e.stopPropagation();
    const val = text || "";
    if (!val) return;
    navigator.clipboard.writeText(val).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    }).catch(() => {
      const ta = document.createElement("textarea");
      ta.value = val;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    });
  };
  return /* @__PURE__ */ React.createElement(
    "button",
    {
      className: `copy-btn ${copied ? "copied" : ""}`,
      type: "button",
      title: "Copy to clipboard",
      onClick: handleCopy
    },
    copied ? "\u2705" : "\u{1F4CB}"
  );
}
function OptionsApp() {
  const [activeTab, setActiveTab] = useState("all");
  const [personalDetails, setPersonalDetails] = useState(DEFAULT_PROFILE);
  const [structuredProfile, setStructuredProfile] = useState({ education: [], experiences: [] });
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [geminiKeys, setGeminiKeys] = useState("");
  const [openrouterKeys, setOpenrouterKeys] = useState("");
  const [showFloatingBtn, setShowFloatingBtn] = useState(true);
  const [showInlineButtons, setShowInlineButtons] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);
  const showToast = useCallback((message, type = "ok") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);
  useEffect(() => {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      chrome.storage.local.get([
        "personalDetails",
        "structuredProfile",
        "resumeText",
        "resumeFile",
        "geminiApiKeys",
        "openrouterApiKeys",
        "showFloatingBtn",
        "showInlineButtons"
      ], (stored) => {
        if (stored.personalDetails) {
          setPersonalDetails((prev) => ({ ...prev, ...stored.personalDetails }));
        }
        if (stored.structuredProfile) {
          setStructuredProfile({
            education: stored.structuredProfile.education || [],
            experiences: stored.structuredProfile.experiences || []
          });
        }
        if (stored.resumeText) setResumeText(stored.resumeText);
        if (stored.resumeFile) setResumeFile(stored.resumeFile);
        if (Array.isArray(stored.geminiApiKeys)) setGeminiKeys(stored.geminiApiKeys.join("\n"));
        if (Array.isArray(stored.openrouterApiKeys)) setOpenrouterKeys(stored.openrouterApiKeys.join("\n"));
        if (stored.showFloatingBtn !== void 0) setShowFloatingBtn(stored.showFloatingBtn);
        if (stored.showInlineButtons !== void 0) setShowInlineButtons(stored.showInlineButtons);
      });
    }
    const handleStorageChange = (changes, area) => {
      if (area !== "local") return;
      if (changes.personalDetails) {
        setPersonalDetails((prev) => ({ ...prev, ...changes.personalDetails.newValue || {} }));
      }
      if (changes.structuredProfile) {
        const sp = changes.structuredProfile.newValue || {};
        setStructuredProfile({
          education: sp.education || [],
          experiences: sp.experiences || []
        });
      }
      if (changes.resumeText) setResumeText(changes.resumeText.newValue || "");
      if (changes.resumeFile) setResumeFile(changes.resumeFile.newValue || null);
      if (changes.showFloatingBtn !== void 0) setShowFloatingBtn(changes.showFloatingBtn.newValue !== false);
      if (changes.showInlineButtons !== void 0) setShowInlineButtons(changes.showInlineButtons.newValue !== false);
    };
    chrome.storage?.onChanged?.addListener(handleStorageChange);
    return () => chrome.storage?.onChanged?.removeListener(handleStorageChange);
  }, []);
  const handleSave = useCallback(async () => {
    setIsSaving(true);
    const geminiApiKeys = geminiKeys.split("\n").map((k) => k.trim()).filter(Boolean);
    const openrouterApiKeys = openrouterKeys.split("\n").map((k) => k.trim()).filter(Boolean);
    try {
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        await chrome.storage.local.set({
          personalDetails,
          structuredProfile,
          resumeText,
          resumeFile,
          geminiApiKeys,
          openrouterApiKeys,
          showFloatingBtn,
          showInlineButtons
        });
      }
      showToast("\u2705 Profile saved to extension storage! Form filler is up to date.");
    } catch (err) {
      showToast("\u274C Failed to save: " + err.message, "warn");
    } finally {
      setIsSaving(false);
    }
  }, [personalDetails, structuredProfile, resumeText, resumeFile, geminiKeys, openrouterKeys, showFloatingBtn, showInlineButtons, showToast]);
  const updateField = useCallback((key, value) => {
    setPersonalDetails((prev) => ({ ...prev, [key]: value }));
  }, []);
  const handleFileUpload = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();
    let extractedText = "";
    try {
      if (ext === "txt") {
        extractedText = await file.text();
      } else if (ext === "pdf") {
        showToast("\u{1F4C4} Parsing PDF resume text...");
        const arrayBuffer = await file.arrayBuffer();
        if (typeof window.pdfjsLib !== "undefined") {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = "pdf.worker.min.js";
          const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          const pages = [];
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            pages.push(content.items.map((it) => it.str).join(" "));
          }
          extractedText = pages.join("\n\n");
        }
      }
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result.split(",")[1];
        const fileObj = {
          name: file.name,
          size: file.size,
          type: file.type,
          data: base64Data,
          dataBase64: base64Data
        };
        setResumeFile(fileObj);
        if (extractedText) setResumeText(extractedText);
        if (typeof chrome !== "undefined" && chrome.storage?.local) {
          await chrome.storage.local.set({
            resumeFile: fileObj,
            ...extractedText ? { resumeText: extractedText } : {}
          });
        }
        showToast(`\u2705 Saved ${file.name} for automatic application uploads!`);
        if (extractedText && extractedText.trim()) {
          handleExtractAll(extractedText.trim());
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("File parsing error:", err);
      showToast("\u274C Could not parse file: " + err.message, "warn");
    }
  }, [showToast]);
  const handleRemoveFile = useCallback(async () => {
    setResumeFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      await chrome.storage.local.remove("resumeFile");
    }
    showToast("Resume file removed.");
  }, [showToast]);
  const handleExtractAll = useCallback(async (customText) => {
    const text = (customText !== void 0 ? customText : resumeText).trim();
    if (!text) {
      showToast("\u26A0\uFE0F Please paste or upload a resume first!", "warn");
      return;
    }
    setIsParsing(true);
    showToast("\u26A1 Analyzing resume and extracting profile data...");
    chrome.runtime.sendMessage({ type: "JOBFILL_PARSE_RESUME", resumeText: text }, async (res) => {
      setIsParsing(false);
      if (chrome.runtime?.lastError || !res || res.error) {
        showToast("\u26A0\uFE0F Extraction fallback: extracting skills only.", "warn");
        handleExtractSkills(text);
        return;
      }
      const updates = {};
      if (res.skills && Array.isArray(res.skills) && res.skills.length > 0) {
        updates["pf-skills"] = res.skills.join(", ");
      }
      const newEdu = Array.isArray(res.education) ? res.education : [];
      if (newEdu.length > 0) {
        const firstEdu = newEdu[0] || {};
        if (firstEdu.institution) updates["pf-university"] = firstEdu.institution;
        if (firstEdu.degree) updates["pf-degree"] = firstEdu.degree;
        if (firstEdu.field) updates["pf-major"] = firstEdu.field;
        if (firstEdu.gpa) updates["pf-gpa"] = firstEdu.gpa;
        if (firstEdu.endDate) {
          const yearMatch = firstEdu.endDate.match(/\b(20\d\d|19\d\d)\b/);
          if (yearMatch) updates["pf-gradyear"] = yearMatch[0];
        }
      }
      const newExp = Array.isArray(res.experiences) ? res.experiences : [];
      setPersonalDetails((prev) => ({ ...prev, ...updates }));
      setStructuredProfile((prev) => ({
        education: newEdu.length ? newEdu : prev.education,
        experiences: newExp.length ? newExp : prev.experiences
      }));
      const stored = await chrome.storage.local.get("personalDetails");
      const merged = { ...stored.personalDetails || {}, ...updates };
      await chrome.storage.local.set({
        personalDetails: merged,
        structuredProfile: {
          education: newEdu.length ? newEdu : structuredProfile.education,
          experiences: newExp.length ? newExp : structuredProfile.experiences
        }
      });
      showToast(`\u2705 Extracted ${res.skills?.length || 0} skills, ${newEdu.length} education & ${newExp.length} experience entries!`);
    });
  }, [resumeText, structuredProfile, showToast]);
  const handleExtractSkills = useCallback(async (customText) => {
    const text = (customText !== void 0 ? customText : resumeText).trim();
    if (!text) {
      showToast("\u26A0\uFE0F Please paste or upload a resume first!", "warn");
      return;
    }
    setIsParsing(true);
    showToast("\u26A1 Extracting technical skills from resume...");
    chrome.runtime.sendMessage({ type: "JOBFILL_EXTRACT_SKILLS", resumeText: text }, async (res) => {
      setIsParsing(false);
      if (res && Array.isArray(res.skills) && res.skills.length > 0) {
        const skillsStr = res.skills.join(", ");
        setPersonalDetails((prev) => ({ ...prev, "pf-skills": skillsStr }));
        const stored = await chrome.storage.local.get("personalDetails");
        const merged = { ...stored.personalDetails || {}, "pf-skills": skillsStr };
        await chrome.storage.local.set({ personalDetails: merged });
        showToast(`\u2705 Extracted ${res.skills.length} technical skills!`);
      } else {
        showToast("No skills found or extraction failed.", "warn");
      }
    });
  }, [resumeText, showToast]);
  const addEducationRecord = () => {
    setStructuredProfile((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { institution: "", degree: "", field: "", startDate: "", endDate: "", gpa: "" }
      ]
    }));
  };
  const updateEducationRecord = (index, key, val) => {
    setStructuredProfile((prev) => {
      const nextEdu = [...prev.education];
      nextEdu[index] = { ...nextEdu[index], [key]: val };
      return { ...prev, education: nextEdu };
    });
  };
  const removeEducationRecord = (index) => {
    setStructuredProfile((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };
  const addExperienceRecord = () => {
    setStructuredProfile((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        { company: "", title: "", startDate: "", endDate: "", location: "", description: "" }
      ]
    }));
  };
  const updateExperienceRecord = (index, key, val) => {
    setStructuredProfile((prev) => {
      const nextExp = [...prev.experiences];
      nextExp[index] = { ...nextExp[index], [key]: val };
      return { ...prev, experiences: nextExp };
    });
  };
  const removeExperienceRecord = (index) => {
    setStructuredProfile((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((_, i) => i !== index)
    }));
  };
  const handleToggleFloating = async (e) => {
    const val = e.target.checked;
    setShowFloatingBtn(val);
    await chrome.storage.local.set({ showFloatingBtn: val });
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.id) {
      chrome.tabs.sendMessage(tab.id, { type: "JOBFILL_TOGGLE_FLOATING_BTN", enabled: val }).catch(() => {
      });
    }
    showToast(val ? "Floating fill button enabled." : "Floating fill button disabled.");
  };
  const handleToggleInline = async (e) => {
    const val = e.target.checked;
    setShowInlineButtons(val);
    await chrome.storage.local.set({ showInlineButtons: val });
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.id) {
      chrome.tabs.sendMessage(tab.id, { type: "JOBFILL_TOGGLE_INLINE_BTNS", enabled: val }).catch(() => {
      });
    }
    showToast(val ? "Field quick-fill (\u26A1) buttons enabled." : "Field quick-fill buttons disabled.");
  };
  const renderResumeSection = () => /* @__PURE__ */ React.createElement("div", { className: "section-anchor", id: "section-resume" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "1 \xB7 Resume File (Automatic File-Uploads)"), /* @__PURE__ */ React.createElement("p", null, "Attach your resume (.pdf, .doc, .docx, .txt). Automatically uploaded to job site file inputs.")), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: "8px" } }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "file",
      ref: fileInputRef,
      style: { display: "none" },
      accept: ".pdf,.doc,.docx,.txt",
      onChange: handleFileUpload
    }
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "btn-secondary",
      type: "button",
      onClick: () => fileInputRef.current?.click()
    },
    "\u{1F4C1} Choose Resume File"
  ), resumeFile && /* @__PURE__ */ React.createElement("button", { className: "btn-danger", type: "button", onClick: handleRemoveFile }, "Remove File"))), resumeFile && /* @__PURE__ */ React.createElement(
    "div",
    {
      style: {
        background: "#072418",
        border: "1px solid #14593e",
        padding: "12px 16px",
        borderRadius: "8px",
        color: "#34d399",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }
    },
    /* @__PURE__ */ React.createElement("span", null, "\u2705 Attached: ", resumeFile.name, " (", formatBytes(resumeFile.size), ")"),
    /* @__PURE__ */ React.createElement("span", { style: { fontSize: "11px", color: "#a7f3d0" } }, "Ready to auto-attach on applications")
  )), /* @__PURE__ */ React.createElement("div", { className: "panel-card" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "Resume Drive Link / Cloud URL"), /* @__PURE__ */ React.createElement("p", null, "Google Drive, OneDrive, or Dropbox link. Automatically pasted when a form asks for a resume or drive link."))), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      className: "form-control",
      placeholder: "https://drive.google.com/file/d/... (paste your link)",
      value: personalDetails["pf-resumelink"] || "",
      onChange: (e) => updateField("pf-resumelink", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-resumelink"] }))), /* @__PURE__ */ React.createElement("div", { className: "panel-card" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "Resume Text & AI Parser"), /* @__PURE__ */ React.createElement("p", null, "Paste your full resume text here. The parser uses this to extract education, experience, and skills.")), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: "8px" } }, /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "btn-secondary",
      type: "button",
      onClick: () => handleExtractSkills(),
      disabled: isParsing
    },
    "\u26A1 Extract Skills"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "btn-primary",
      type: "button",
      onClick: () => handleExtractAll(),
      disabled: isParsing
    },
    isParsing ? "\u23F3 Extracting..." : "\u26A1 Extract All from Resume"
  ))), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement(
    "textarea",
    {
      className: "form-control",
      rows: 10,
      placeholder: "Paste your resume text here (Education, Experience, Skills, Summary)...",
      value: resumeText,
      onChange: (e) => setResumeText(e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: resumeText }))));
  const renderPersonalSection = () => /* @__PURE__ */ React.createElement("div", { className: "section-anchor", id: "section-personal" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "2 \xB7 Personal & Contact Information"), /* @__PURE__ */ React.createElement("p", null, "Basic personal information used across all job application forms."))), /* @__PURE__ */ React.createElement("div", { className: "form-grid" }, /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "First Name"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-firstname"] || "",
      onChange: (e) => updateField("pf-firstname", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-firstname"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Last Name"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-lastname"] || "",
      onChange: (e) => updateField("pf-lastname", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-lastname"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Email Address"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "email",
      className: "form-control",
      value: personalDetails["pf-email"] || "",
      onChange: (e) => updateField("pf-email", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-email"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Phone Number"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "tel",
      className: "form-control",
      value: personalDetails["pf-phone"] || "",
      onChange: (e) => updateField("pf-phone", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-phone"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group span-2", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Full Address / Street"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-address"] || "",
      onChange: (e) => updateField("pf-address", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-address"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group span-2", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Languages Spoken ", /* @__PURE__ */ React.createElement("span", { className: "hint" }, "Human spoken languages only (e.g. English, Kannada, Hindi)")), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-languages"] || "",
      onChange: (e) => updateField("pf-languages", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-languages"] })))));
  const renderEducationSection = () => /* @__PURE__ */ React.createElement("div", { className: "section-anchor", id: "section-education" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "3 \xB7 Primary Education Details"), /* @__PURE__ */ React.createElement("p", null, "Highest degree details filled directly on basic forms."))), /* @__PURE__ */ React.createElement("div", { className: "form-grid" }, /* @__PURE__ */ React.createElement("div", { className: "form-group span-2", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "University / Institute / College"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-university"] || "",
      onChange: (e) => updateField("pf-university", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-university"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Degree (e.g. M.Tech, B.Tech)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-degree"] || "",
      onChange: (e) => updateField("pf-degree", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-degree"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Major / Branch / Field of Study"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-major"] || "",
      onChange: (e) => updateField("pf-major", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-major"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "GPA / CGPA"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-gpa"] || "",
      onChange: (e) => updateField("pf-gpa", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-gpa"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Graduation / End Year"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-gradyear"] || "",
      onChange: (e) => updateField("pf-gradyear", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-gradyear"] })))), /* @__PURE__ */ React.createElement("div", { className: "panel-card" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "Education Records (Repeated / Multi-Row Sections)"), /* @__PURE__ */ React.createElement("p", null, "Used on platforms like Workday, Taleo, and Greenhouse with multi-entry education sections.")), /* @__PURE__ */ React.createElement("button", { className: "btn-secondary", type: "button", onClick: addEducationRecord }, "+ Add Education")), structuredProfile.education.length === 0 ? /* @__PURE__ */ React.createElement("p", { style: { color: "var(--text-muted)", fontStyle: "italic" } }, 'No education records yet. Click "+ Add Education" or use "\u26A1 Extract All from Resume" in the Resume section.') : structuredProfile.education.map((record, index) => /* @__PURE__ */ React.createElement("div", { key: index, className: "record-item-card" }, /* @__PURE__ */ React.createElement("div", { className: "record-item-card-head" }, /* @__PURE__ */ React.createElement("span", { className: "num-badge" }, "Education #", index + 1), /* @__PURE__ */ React.createElement("button", { className: "btn-danger", type: "button", onClick: () => removeEducationRecord(index) }, "Remove")), /* @__PURE__ */ React.createElement("div", { className: "form-grid" }, /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", null, "Institution / School"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: record.institution || "",
      onChange: (e) => updateEducationRecord(index, "institution", e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", null, "Degree"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: record.degree || "",
      onChange: (e) => updateEducationRecord(index, "degree", e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", null, "Field of Study"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: record.field || "",
      onChange: (e) => updateEducationRecord(index, "field", e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", null, "GPA"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: record.gpa || "",
      onChange: (e) => updateEducationRecord(index, "gpa", e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", null, "Start Date / Year"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: record.startDate || "",
      onChange: (e) => updateEducationRecord(index, "startDate", e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", null, "End Date / Year"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: record.endDate || "",
      onChange: (e) => updateEducationRecord(index, "endDate", e.target.value)
    }
  )))))));
  const renderExperienceSection = () => /* @__PURE__ */ React.createElement("div", { className: "section-anchor", id: "section-experience" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "4 \xB7 Work Experience Overview"), /* @__PURE__ */ React.createElement("p", null, "General experience level, location preferences, and skills."))), /* @__PURE__ */ React.createElement("div", { className: "form-grid" }, /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Total Experience (e.g. Fresher, 1 Year)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-experience"] || "",
      onChange: (e) => updateField("pf-experience", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-experience"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Current Location"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-current-location"] || "",
      onChange: (e) => updateField("pf-current-location", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-current-location"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group span-2", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Comfortable with Location / Relocation (Yes / No)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-comfortable-location"] || "",
      onChange: (e) => updateField("pf-comfortable-location", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-comfortable-location"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group span-2", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Extracted Technical Skills (Programming, Frameworks, Tools)"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      className: "form-control",
      rows: 3,
      value: personalDetails["pf-skills"] || "",
      onChange: (e) => updateField("pf-skills", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-skills"] })))), /* @__PURE__ */ React.createElement("div", { className: "panel-card" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "Work Experience Records (Multi-Row / Repeated Sections)"), /* @__PURE__ */ React.createElement("p", null, "Companies, job roles, dates, and project descriptions.")), /* @__PURE__ */ React.createElement("button", { className: "btn-secondary", type: "button", onClick: addExperienceRecord }, "+ Add Experience")), structuredProfile.experiences.length === 0 ? /* @__PURE__ */ React.createElement("p", { style: { color: "var(--text-muted)", fontStyle: "italic" } }, 'No experience records yet. Click "+ Add Experience" or use "\u26A1 Extract All from Resume" in the Resume section.') : structuredProfile.experiences.map((record, index) => /* @__PURE__ */ React.createElement("div", { key: index, className: "record-item-card" }, /* @__PURE__ */ React.createElement("div", { className: "record-item-card-head" }, /* @__PURE__ */ React.createElement("span", { className: "num-badge" }, "Experience #", index + 1), /* @__PURE__ */ React.createElement("button", { className: "btn-danger", type: "button", onClick: () => removeExperienceRecord(index) }, "Remove")), /* @__PURE__ */ React.createElement("div", { className: "form-grid" }, /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", null, "Company / Employer"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: record.company || "",
      onChange: (e) => updateExperienceRecord(index, "company", e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", null, "Job Title"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: record.title || "",
      onChange: (e) => updateExperienceRecord(index, "title", e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", null, "Start Date (e.g. Jun 2023)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: record.startDate || "",
      onChange: (e) => updateExperienceRecord(index, "startDate", e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", null, "End Date (e.g. Present, Dec 2024)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: record.endDate || "",
      onChange: (e) => updateExperienceRecord(index, "endDate", e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "form-group span-2" }, /* @__PURE__ */ React.createElement("label", null, "Location"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: record.location || "",
      onChange: (e) => updateExperienceRecord(index, "location", e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "form-group span-2" }, /* @__PURE__ */ React.createElement("label", null, "Role Responsibilities & Description"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      className: "form-control",
      rows: 3,
      value: record.description || "",
      onChange: (e) => updateExperienceRecord(index, "description", e.target.value)
    }
  )))))), /* @__PURE__ */ React.createElement("div", { className: "panel-card", style: { marginTop: "16px" } }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "Featured Project / Product Built"), /* @__PURE__ */ React.createElement("p", null, 'Automatically fills questions like: "Tell us about a project or product you built. What problem does it solve, what did you personally build, and what was the hardest technical problem you solved? Include GitHub / live-project links."'))), /* @__PURE__ */ React.createElement("div", { className: "form-group span-2", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Project Story, Architecture, Challenge & Links"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      className: "form-control",
      rows: 4,
      value: personalDetails["pf-project"] || "",
      onChange: (e) => updateField("pf-project", e.target.value),
      placeholder: "Describe your best project: what problem it solves, what you personally built, the hardest technical problem you solved, and GitHub/demo links."
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-project"] }))));
  const renderLinksSection = () => /* @__PURE__ */ React.createElement("div", { className: "section-anchor", id: "section-links" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "5 \xB7 Websites, Profiles & Compensation"), /* @__PURE__ */ React.createElement("p", null, "Public profile links and salary expectations."))), /* @__PURE__ */ React.createElement("div", { className: "form-grid" }, /* @__PURE__ */ React.createElement("div", { className: "form-group span-2", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "LinkedIn Profile URL"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "url",
      className: "form-control",
      value: personalDetails["pf-linkedin"] || "",
      onChange: (e) => updateField("pf-linkedin", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-linkedin"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "GitHub Profile URL"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "url",
      className: "form-control",
      value: personalDetails["pf-github"] || "",
      onChange: (e) => updateField("pf-github", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-github"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Portfolio Website URL"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "url",
      className: "form-control",
      value: personalDetails["pf-portfolio"] || "",
      onChange: (e) => updateField("pf-portfolio", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-portfolio"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Current Stipend / Salary"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-stipend"] || "",
      onChange: (e) => updateField("pf-stipend", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-stipend"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Current / Expected CTC"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-ctc"] || "",
      onChange: (e) => updateField("pf-ctc", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-ctc"] })))));
  const renderEeoSection = () => /* @__PURE__ */ React.createElement("div", { className: "section-anchor", id: "section-eeo" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "6 \xB7 Work Authorization & Diversity (EEO)"), /* @__PURE__ */ React.createElement("p", null, "Standard compliance questions and demographic declarations."))), /* @__PURE__ */ React.createElement("div", { className: "form-grid" }, /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Available for In-Person Interview (Yes / No)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-in-person"] || "",
      onChange: (e) => updateField("pf-in-person", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-in-person"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Legally Authorized to Work (Yes / No)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-authwork"] || "",
      onChange: (e) => updateField("pf-authwork", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-authwork"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Require Visa Sponsorship (Yes / No)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-visa"] || "",
      onChange: (e) => updateField("pf-visa", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-visa"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Gender"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-gender"] || "",
      onChange: (e) => updateField("pf-gender", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-gender"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Ethnicity / Race"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-ethnicity"] || "",
      onChange: (e) => updateField("pf-ethnicity", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-ethnicity"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Veteran Status (Yes / No)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-veteran"] || "",
      onChange: (e) => updateField("pf-veteran", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-veteran"] })), /* @__PURE__ */ React.createElement("div", { className: "form-group span-2", style: { position: "relative" } }, /* @__PURE__ */ React.createElement("label", null, "Disability Status (Yes / No / Prefer not to say)"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "form-control",
      value: personalDetails["pf-disability"] || "",
      onChange: (e) => updateField("pf-disability", e.target.value)
    }
  ), /* @__PURE__ */ React.createElement(CopyButton, { text: personalDetails["pf-disability"] })))));
  const renderApiKeysSection = () => /* @__PURE__ */ React.createElement("div", { className: "section-anchor", id: "section-apikeys" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "7 \xB7 Extension Behavior & Preferences"), /* @__PURE__ */ React.createElement("p", null, "Control where and how autofill buttons appear on job web pages."))), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: "14px", padding: "8px 4px" } }, /* @__PURE__ */ React.createElement("label", { className: "toggle-wrap" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "checkbox",
      checked: showFloatingBtn,
      onChange: handleToggleFloating
    }
  ), /* @__PURE__ */ React.createElement("span", { className: "toggle-slider" }), /* @__PURE__ */ React.createElement("span", null, "Floating 1-Click Fill button on job application pages")), /* @__PURE__ */ React.createElement("label", { className: "toggle-wrap" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "checkbox",
      checked: showInlineButtons,
      onChange: handleToggleInline
    }
  ), /* @__PURE__ */ React.createElement("span", { className: "toggle-slider" }), /* @__PURE__ */ React.createElement("span", null, "Field Quick-Fill (\u26A1) buttons inside individual input fields")))), /* @__PURE__ */ React.createElement("div", { className: "panel-card" }, /* @__PURE__ */ React.createElement("div", { className: "panel-card-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "AI Model API Keys"), /* @__PURE__ */ React.createElement("p", null, "Your API keys are stored locally on your device and never sent to external servers."))), /* @__PURE__ */ React.createElement("div", { className: "form-grid single-col" }, /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", null, "Google Gemini API Keys ", /* @__PURE__ */ React.createElement("span", { className: "hint" }, "Paste 1 or more keys (one per line) for auto-failover")), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      className: "form-control",
      rows: 4,
      placeholder: "AIzaSy... or AQ...\nAIzaSy...",
      value: geminiKeys,
      onChange: (e) => setGeminiKeys(e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "form-group" }, /* @__PURE__ */ React.createElement("label", null, "OpenRouter API Keys (Optional Fallback) ", /* @__PURE__ */ React.createElement("span", { className: "hint" }, "Free models like deepseek/qwen")), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      className: "form-control",
      rows: 4,
      placeholder: "sk-or-v1-...",
      value: openrouterKeys,
      onChange: (e) => setOpenrouterKeys(e.target.value)
    }
  )))));
  return /* @__PURE__ */ React.createElement("div", { className: "app-layout" }, /* @__PURE__ */ React.createElement("aside", { className: "sidebar" }, /* @__PURE__ */ React.createElement("div", { className: "sidebar-header" }, /* @__PURE__ */ React.createElement("div", { className: "sidebar-logo" }, "\u26A1"), /* @__PURE__ */ React.createElement("div", { className: "sidebar-brand" }, /* @__PURE__ */ React.createElement("h1", null, "JobFill AI"), /* @__PURE__ */ React.createElement("p", null, "Profile & Settings"))), /* @__PURE__ */ React.createElement("ul", { className: "nav-list" }, /* @__PURE__ */ React.createElement(
    "li",
    {
      className: `nav-item ${activeTab === "all" ? "active" : ""}`,
      onClick: () => setActiveTab("all")
    },
    /* @__PURE__ */ React.createElement("span", { className: "nav-icon" }, "\u{1F4CB}"),
    /* @__PURE__ */ React.createElement("span", null, "All Sections (Full View)")
  ), /* @__PURE__ */ React.createElement(
    "li",
    {
      className: `nav-item ${activeTab === "resume" ? "active" : ""}`,
      onClick: () => setActiveTab("resume")
    },
    /* @__PURE__ */ React.createElement("span", { className: "nav-icon" }, "\u{1F4C4}"),
    /* @__PURE__ */ React.createElement("span", null, "Resume & Parser")
  ), /* @__PURE__ */ React.createElement(
    "li",
    {
      className: `nav-item ${activeTab === "personal" ? "active" : ""}`,
      onClick: () => setActiveTab("personal")
    },
    /* @__PURE__ */ React.createElement("span", { className: "nav-icon" }, "\u{1F464}"),
    /* @__PURE__ */ React.createElement("span", null, "Personal Info")
  ), /* @__PURE__ */ React.createElement(
    "li",
    {
      className: `nav-item ${activeTab === "education" ? "active" : ""}`,
      onClick: () => setActiveTab("education")
    },
    /* @__PURE__ */ React.createElement("span", { className: "nav-icon" }, "\u{1F393}"),
    /* @__PURE__ */ React.createElement("span", null, "Education & Records")
  ), /* @__PURE__ */ React.createElement(
    "li",
    {
      className: `nav-item ${activeTab === "experience" ? "active" : ""}`,
      onClick: () => setActiveTab("experience")
    },
    /* @__PURE__ */ React.createElement("span", { className: "nav-icon" }, "\u{1F4BC}"),
    /* @__PURE__ */ React.createElement("span", null, "Experience & Records")
  ), /* @__PURE__ */ React.createElement(
    "li",
    {
      className: `nav-item ${activeTab === "links" ? "active" : ""}`,
      onClick: () => setActiveTab("links")
    },
    /* @__PURE__ */ React.createElement("span", { className: "nav-icon" }, "\u{1F310}"),
    /* @__PURE__ */ React.createElement("span", null, "Links & Compensation")
  ), /* @__PURE__ */ React.createElement(
    "li",
    {
      className: `nav-item ${activeTab === "eeo" ? "active" : ""}`,
      onClick: () => setActiveTab("eeo")
    },
    /* @__PURE__ */ React.createElement("span", { className: "nav-icon" }, "\u2696\uFE0F"),
    /* @__PURE__ */ React.createElement("span", null, "Work Auth & EEO")
  ), /* @__PURE__ */ React.createElement(
    "li",
    {
      className: `nav-item ${activeTab === "apikeys" ? "active" : ""}`,
      onClick: () => setActiveTab("apikeys")
    },
    /* @__PURE__ */ React.createElement("span", { className: "nav-icon" }, "\u{1F511}"),
    /* @__PURE__ */ React.createElement("span", null, "AI Keys & Preferences")
  )), /* @__PURE__ */ React.createElement("div", { className: "sidebar-footer" }, /* @__PURE__ */ React.createElement("p", null, "JobFill AI v1.0.0"), /* @__PURE__ */ React.createElement("p", null, "Connected to Autofill Engine"))), /* @__PURE__ */ React.createElement("div", { className: "main-wrapper" }, /* @__PURE__ */ React.createElement("header", { className: "top-bar" }, /* @__PURE__ */ React.createElement("div", { className: "top-bar-title" }, /* @__PURE__ */ React.createElement("h2", null, activeTab === "all" ? "All Profile Sections & Settings" : activeTab === "resume" ? "Resume & Document Parser" : activeTab === "personal" ? "Personal & Contact Information" : activeTab === "education" ? "Education & Academic History" : activeTab === "experience" ? "Work Experience & History" : activeTab === "links" ? "Websites, Links & Compensation" : activeTab === "eeo" ? "Work Authorization & Diversity" : "AI Models & Preferences"), /* @__PURE__ */ React.createElement("p", null, "Everything saved here is automatically synced and used to autofill job applications.")), /* @__PURE__ */ React.createElement("div", { className: "top-bar-actions" }, resumeFile ? /* @__PURE__ */ React.createElement("span", { className: "status-badge ok" }, "\u{1F4C4} Resume Attached") : /* @__PURE__ */ React.createElement("span", { className: "status-badge warn" }, "No Resume File"), personalDetails["pf-resumelink"] && /* @__PURE__ */ React.createElement("span", { className: "status-badge ok" }, "\u{1F517} Drive Link Active"), /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "btn-primary",
      type: "button",
      onClick: handleSave,
      disabled: isSaving
    },
    isSaving ? "\u23F3 Saving..." : "\u{1F4BE} Save Profile"
  ))), /* @__PURE__ */ React.createElement("main", { className: "content-body" }, activeTab === "all" && /* @__PURE__ */ React.createElement("div", null, renderResumeSection(), renderPersonalSection(), renderEducationSection(), renderExperienceSection(), renderLinksSection(), renderEeoSection(), renderApiKeysSection(), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "flex-end", marginTop: "16px", marginBottom: "40px" } }, /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "btn-primary",
      type: "button",
      style: { padding: "12px 24px", fontSize: "15px" },
      onClick: handleSave,
      disabled: isSaving
    },
    isSaving ? "\u23F3 Saving..." : "\u{1F4BE} Save All Profile Settings"
  ))), activeTab === "resume" && renderResumeSection(), activeTab === "personal" && renderPersonalSection(), activeTab === "education" && renderEducationSection(), activeTab === "experience" && renderExperienceSection(), activeTab === "links" && renderLinksSection(), activeTab === "eeo" && renderEeoSection(), activeTab === "apikeys" && renderApiKeysSection())), toast && /* @__PURE__ */ React.createElement("div", { className: "toast-container" }, /* @__PURE__ */ React.createElement("div", { className: "toast" }, toast.message)));
}


  const rootEl = document.getElementById('root');
  if (rootEl && typeof ReactDOM !== 'undefined') {
    ReactDOM.createRoot(rootEl).render(React.createElement(OptionsApp));
  }
})();
