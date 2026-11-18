// JobFill AI — Full Popup Application (React JSX)
import React, { useState, useEffect, useRef, useCallback } from 'react';

const CONTENT_SCRIPT_FILES = [
  'src/shared/utils/utils.js',
  'src/shared/constants/rules.js',
  'src/content/detection/label-detector.js',
  'src/content/detection/field-scanner.js',
  'src/content/filler/direct-filler.js',
  'src/content/filler/dom-filler.js',
  'src/content/widgets/floating-widget.js',
  'src/content/filler/inline-filler.js',
  'content.js'
];

const PF_IDS = [
  'pf-firstname', 'pf-lastname', 'pf-email', 'pf-phone', 'pf-address', 'pf-languages',
  'pf-university', 'pf-degree', 'pf-major', 'pf-gpa', 'pf-gradyear',
  'pf-linkedin', 'pf-github', 'pf-portfolio', 'pf-resumelink', 'pf-skills',
  'pf-project',
  'pf-experience', 'pf-current-location', 'pf-comfortable-location', 'pf-stipend', 'pf-ctc', 'pf-in-person',
  'pf-authwork', 'pf-visa', 'pf-gender', 'pf-ethnicity', 'pf-veteran', 'pf-disability'
];

const PF_LABELS = {
  'pf-firstname': 'First Name',
  'pf-lastname': 'Last Name',
  'pf-email': 'Email',
  'pf-phone': 'Phone Number',
  'pf-address': 'Address',
  'pf-languages': 'Languages',
  'pf-university': 'University / College',
  'pf-degree': 'Degree',
  'pf-major': 'Major',
  'pf-gpa': 'GPA',
  'pf-gradyear': 'Graduation Year',
  'pf-linkedin': 'LinkedIn URL',
  'pf-github': 'GitHub URL',
  'pf-portfolio': 'Portfolio URL',
  'pf-resumelink': 'Resume Link / Google Drive Link',
  'pf-skills': 'Skills',
  'pf-project': 'Project / Product Built',
  'pf-experience': 'Total Experience',
  'pf-current-location': 'Current Location',
  'pf-comfortable-location': 'Comfortable with Location',
  'pf-stipend': 'Current Stipend',
  'pf-ctc': 'Current CTC',
  'pf-in-person': 'Available for In-Person Interview',
  'pf-authwork': 'Authorized to work',
  'pf-visa': 'Require Visa Sponsorship',
  'pf-gender': 'Gender',
  'pf-ethnicity': 'Ethnicity',
  'pf-veteran': 'Veteran Status',
  'pf-disability': 'Disability'
};

const DEFAULT_PROFILE = {
  'pf-firstname': 'TK Vamshi',
  'pf-lastname': 'Krishna',
  'pf-email': 'tirumalagirivamshikrishna@gmail.com',
  'pf-phone': '7660098895',
  'pf-address': 'KHB Diamond Apts Kengeri Satellite town, Bengaluru Karnataka 560060',
  'pf-languages': 'English, Kannada, Telugu, Hindi',
  'pf-university': 'Vellore Institute of Technology',
  'pf-degree': 'M.Tech',
  'pf-major': 'Computer Science Engineering',
  'pf-gpa': '8.70',
  'pf-gradyear': '2026',
  'pf-linkedin': 'https://www.linkedin.com/in/tkvamshi/',
  'pf-github': 'https://github.com/Vamshi7023',
  'pf-portfolio': 'https://portfolio-vamshi-krishna.vercel.app/',
  'pf-resumelink': '',
  'pf-skills': '',
  'pf-project': 'Built BrowseCart, a high-performance e-commerce backend service using Node.js, Express, MongoDB, and Redis. It solves high-concurrency catalog searching and checkout performance bottlenecks. I personally architected the RESTful APIs, JWT authentication, and distributed Redis caching layer. The hardest technical problem was solving race conditions and cache invalidation during flash-sale inventory updates, which I solved using Redis distributed locks and atomic database operations. GitHub: https://github.com/Vamshi7023 | Portfolio: https://portfolio-vamshi-krishna.vercel.app/',
  'pf-experience': 'Fresher',
  'pf-current-location': 'Bengaluru',
  'pf-comfortable-location': 'Yes',
  'pf-stipend': '40000',
  'pf-ctc': '450000',
  'pf-in-person': 'Yes',
  'pf-authwork': 'Yes',
  'pf-visa': 'No',
  'pf-gender': 'Male',
  'pf-ethnicity': 'Asian',
  'pf-veteran': 'No',
  'pf-disability': 'No'
};

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation();
    const val = text || '';
    if (!val) return;
    navigator.clipboard.writeText(val).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    }).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = val;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    });
  };

  return (
    <button
      className={`copy-btn ${copied ? 'copied' : ''}`}
      type="button"
      title="Copy to clipboard"
      onClick={handleCopy}
    >
      {copied ? '✅' : '📋'}
    </button>
  );
}

export default function PopupApp() {
  // Main states
  const [isFilling, setIsFilling] = useState(false);
  const [status, setStatus] = useState({ text: '', type: '' });
  const [prepState, setPrepState] = useState(null);
  const [showFloatingBtn, setShowFloatingBtn] = useState(true);
  const [showInlineButtons, setShowInlineButtons] = useState(true);

  // Section collapse states
  const [showResume, setShowResume] = useState(true);
  const [showProfile, setShowProfile] = useState(true);
  const [showKeys, setShowKeys] = useState(false);

  // Section edit/readonly states
  const [isEditingResume, setIsEditingResume] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Data states
  const [resumeText, setResumeText] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [driveLink, setDriveLink] = useState('');
  const [driveLinkSaved, setDriveLinkSaved] = useState(false);
  const [personalDetails, setPersonalDetails] = useState(DEFAULT_PROFILE);
  const [structuredProfile, setStructuredProfile] = useState({ education: [], experiences: [] });
  const [geminiKeys, setGeminiKeys] = useState('');
  const [openrouterKeys, setOpenrouterKeys] = useState('');
  const [keysSavedStatus, setKeysSavedStatus] = useState(false);
  const [reviewItems, setReviewItems] = useState([]);

  const fileInputRef = useRef(null);

  // Open full-page React Profile Dashboard
  const openOptionsPage = useCallback(() => {
    if (chrome.runtime?.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      chrome.tabs.create({ url: chrome.runtime.getURL('options.html') });
    }
  }, []);

  // Load storage & active tab state on mount
  useEffect(() => {
    chrome.storage.local.get([
      'resumeText',
      'resumeFile',
      'personalDetails',
      'structuredProfile',
      'geminiApiKeys',
      'openrouterApiKeys',
      'showFloatingBtn',
      'showInlineButtons'
    ], (stored) => {
      if (stored.resumeText) setResumeText(stored.resumeText);
      if (stored.resumeFile) setResumeFile(stored.resumeFile);

      const mergedDetails = { ...DEFAULT_PROFILE, ...(stored.personalDetails || {}) };
      // Clean obsolete default skills text if found
      if (mergedDetails['pf-skills'] && mergedDetails['pf-skills'].includes('Java, Python, JavaScript, Node JS, ReactJS, HTML/CSS')) {
        mergedDetails['pf-skills'] = '';
      }
      setPersonalDetails(mergedDetails);

      const savedLink = mergedDetails['pf-resumelink'] || '';
      setDriveLink(savedLink);

      if (stored.structuredProfile) {
        setStructuredProfile({
          education: stored.structuredProfile.education || [],
          experiences: stored.structuredProfile.experiences || []
        });
      }

      if (Array.isArray(stored.geminiApiKeys)) setGeminiKeys(stored.geminiApiKeys.join('\n'));
      if (Array.isArray(stored.openrouterApiKeys)) setOpenrouterKeys(stored.openrouterApiKeys.join('\n'));

      if (stored.showFloatingBtn !== undefined) setShowFloatingBtn(stored.showFloatingBtn);
      if (stored.showInlineButtons !== undefined) setShowInlineButtons(stored.showInlineButtons);

      // Ensure storage has defaults
      if (!stored.personalDetails) {
        chrome.storage.local.set({ personalDetails: mergedDetails });
      }
    });

    // Check active tab prepared state
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      const tab = tabs[0];
      if (!tab || !tab.id) return;
      try {
        const state = await chrome.tabs.sendMessage(tab.id, { type: 'JOBFILL_GET_PREPARED_STATE' });
        if (state) {
          setPrepState(state);
          if (state.status === 'filled') {
            setStatus({ text: '✅ Form is already filled on this page! All fields populated.', type: 'ok' });
          } else if (state.status === 'ready' && (state.allValues?.length || state.directValues?.length)) {
            const count = state.unfilledCount !== undefined ? state.unfilledCount : (state.allValues?.length || state.directCount || state.fieldsCount);
            setStatus({ text: `✅ Page ready! ${count} field(s) pre-computed in background. Click to fill instantly!`, type: 'ok' });
          } else if (state.status === 'preparing') {
            setStatus({ text: '⚡ Background AI preparing remaining fields... Click to fill direct fields now.', type: 'ok' });
          }
        }
      } catch (e) {
        // Tab not accessible or content script not yet injected
      }
    });

    // Listen to changes from options.html
    const handleStorageChange = (changes, area) => {
      if (area !== 'local') return;
      if (changes.resumeText) setResumeText(changes.resumeText.newValue || '');
      if (changes.resumeFile) setResumeFile(changes.resumeFile.newValue || null);
      if (changes.personalDetails) {
        const newDetails = changes.personalDetails.newValue || {};
        setPersonalDetails((prev) => ({ ...prev, ...newDetails }));
        if (newDetails['pf-resumelink'] !== undefined) {
          setDriveLink(newDetails['pf-resumelink'] || '');
        }
      }
      if (changes.structuredProfile) {
        const sp = changes.structuredProfile.newValue || {};
        setStructuredProfile({
          education: sp.education || [],
          experiences: sp.experiences || []
        });
      }
      if (changes.showFloatingBtn !== undefined) {
        setShowFloatingBtn(changes.showFloatingBtn.newValue !== false);
      }
      if (changes.showInlineButtons !== undefined) {
        setShowInlineButtons(changes.showInlineButtons.newValue !== false);
      }
    };

    chrome.storage.onChanged.addListener(handleStorageChange);
    return () => chrome.storage.onChanged.removeListener(handleStorageChange);
  }, []);

  // Update a single profile field
  const handleProfileFieldChange = (id, val) => {
    setPersonalDetails((prev) => {
      const updated = { ...prev, [id]: val };
      if (id === 'pf-resumelink') setDriveLink(val);
      return updated;
    });
  };

  // Toggle Save / Edit for Profile Details
  const handleToggleProfileEdit = async () => {
    if (isEditingProfile) {
      // User is saving
      await chrome.storage.local.set({ personalDetails, structuredProfile });
      setIsEditingProfile(false);
      setStatus({ text: '✅ Profile details saved successfully!', type: 'ok' });
    } else {
      setIsEditingProfile(true);
    }
  };

  // Toggle Save / Edit for Resume Text
  const handleToggleResumeEdit = async () => {
    if (isEditingResume) {
      await chrome.storage.local.set({ resumeText: resumeText.trim() });
      setIsEditingResume(false);
      setStatus({ text: '✅ Resume text saved successfully!', type: 'ok' });
    } else {
      setIsEditingResume(true);
    }
  };

  // Save Resume Drive Link
  const handleSaveDriveLink = async () => {
    const cleanLink = (driveLink || '').trim();
    const updatedDetails = { ...personalDetails, 'pf-resumelink': cleanLink };
    setPersonalDetails(updatedDetails);
    await chrome.storage.local.set({ personalDetails: updatedDetails });
    setDriveLinkSaved(true);
    setTimeout(() => setDriveLinkSaved(false), 2500);
    setStatus({
      text: cleanLink ? '✅ Saved Resume Drive link! It will autofill on forms asking for resume links.' : 'Drive link cleared.',
      type: 'ok'
    });
  };

  // File to base64 helper
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Extract text from PDF
  const extractTextFromPDF = async (file) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      if (typeof window.pdfjsLib !== 'undefined') {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';
        const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const pages = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const strings = content.items.map((item) => item.str);
          pages.push(strings.join(' '));
        }
        return pages.join('\n\n');
      }
    } catch (e) {
      console.warn('PDF extract error:', e);
    }
    return '';
  };

  // Handle Resume File Selection
  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    try {
      const base64 = await fileToBase64(file);
      const fileData = {
        name: file.name,
        size: file.size,
        type: file.type,
        data: base64,
        dataBase64: base64
      };
      setResumeFile(fileData);
      await chrome.storage.local.set({ resumeFile: fileData });

      const ext = file.name.split('.').pop().toLowerCase();
      let extractedText = '';
      if (ext === 'txt') {
        extractedText = await file.text();
      } else if (ext === 'pdf') {
        extractedText = await extractTextFromPDF(file);
      }

      if (extractedText && extractedText.trim()) {
        const clean = extractedText.trim();
        if (!resumeText || resumeText.length < 50) {
          setResumeText(clean);
          await chrome.storage.local.set({ resumeText: clean });
        }
        setStatus({ text: `Saved "${file.name}"! Extracting skills & profile from resume…`, type: 'ok' });
        await handleExtractAll(clean);
      } else {
        setStatus({ text: `Attached "${file.name}" (${formatBytes(file.size)}).`, type: 'ok' });
      }
    } catch (err) {
      console.error('File upload error:', err);
      setStatus({ text: 'Error reading file: ' + err.message, type: 'error' });
    }
  };

  const handleRemoveFile = async () => {
    setResumeFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    await chrome.storage.local.remove('resumeFile');
    setStatus({ text: 'Resume file removed.', type: 'ok' });
  };

  // Extract skills & profile from resume
  const handleExtractAll = async (customText) => {
    const text = (customText !== undefined ? customText : resumeText).trim();
    if (!text) {
      setStatus({ text: 'Paste or upload your resume first.', type: 'error' });
      return;
    }
    setStatus({ text: 'Extracting skills, experience, and education from resume…', type: '' });
    try {
      const parsed = await chrome.runtime.sendMessage({ type: 'JOBFILL_PARSE_RESUME', resumeText: text });
      if (parsed && !parsed.error) {
        const skillsList = Array.isArray(parsed.skills) ? parsed.skills : [];
        let updatedDetails = { ...personalDetails };
        if (skillsList.length > 0) {
          const skillsStr = skillsList.join(', ');
          updatedDetails['pf-skills'] = skillsStr;
          setPersonalDetails(updatedDetails);
        }
        const newStructured = {
          experiences: Array.isArray(parsed.experiences) ? parsed.experiences : [],
          education: Array.isArray(parsed.education) ? parsed.education : []
        };
        setStructuredProfile(newStructured);
        await chrome.storage.local.set({ personalDetails: updatedDetails, structuredProfile: newStructured });
        setStatus({
          text: `Extracted ${skillsList.length} skill(s), ${newStructured.experiences.length} experience(s), and ${newStructured.education.length} education entry from resume only.`,
          type: 'ok'
        });
      } else {
        await handleExtractSkills(text);
      }
    } catch (err) {
      console.error('Extract all error:', err);
      setStatus({ text: 'Could not extract profile: ' + (err.message || 'Unknown error'), type: 'error' });
    }
  };

  const handleExtractSkills = async (customText) => {
    const text = (customText !== undefined ? customText : resumeText).trim();
    if (!text) {
      setStatus({ text: 'Paste or upload your resume first to extract skills.', type: 'error' });
      return;
    }
    setStatus({ text: 'Extracting skills from resume…', type: '' });
    try {
      const res = await chrome.runtime.sendMessage({ type: 'JOBFILL_EXTRACT_SKILLS', resumeText: text });
      if (res && Array.isArray(res.skills) && res.skills.length > 0) {
        const skillsStr = res.skills.join(', ');
        const updatedDetails = { ...personalDetails, 'pf-skills': skillsStr };
        setPersonalDetails(updatedDetails);
        await chrome.storage.local.set({ personalDetails: updatedDetails });
        setStatus({ text: `Extracted ${res.skills.length} skill(s) from resume only.`, type: 'ok' });
      } else {
        setStatus({ text: 'No specific skills section found in resume.', type: 'error' });
      }
    } catch (err) {
      console.warn('Extract skills error:', err);
      setStatus({ text: 'Could not extract skills: ' + (err.message || 'Unknown error'), type: 'error' });
    }
  };

  // Structured records handlers
  const handleAddEducation = () => {
    const newEntry = { institution: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' };
    setStructuredProfile((prev) => ({
      ...prev,
      education: [...prev.education, newEntry]
    }));
    setIsEditingProfile(true);
  };

  const handleRemoveEducation = (idx) => {
    setStructuredProfile((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== idx)
    }));
  };

  const handleEducationChange = (idx, key, val) => {
    setStructuredProfile((prev) => {
      const updated = [...prev.education];
      updated[idx] = { ...updated[idx], [key]: val };
      return { ...prev, education: updated };
    });
  };

  const handleAddExperience = () => {
    const newEntry = { company: '', title: '', startDate: '', endDate: '', location: '', description: '' };
    setStructuredProfile((prev) => ({
      ...prev,
      experiences: [...prev.experiences, newEntry]
    }));
    setIsEditingProfile(true);
  };

  const handleRemoveExperience = (idx) => {
    setStructuredProfile((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((_, i) => i !== idx)
    }));
  };

  const handleExperienceChange = (idx, key, val) => {
    setStructuredProfile((prev) => {
      const updated = [...prev.experiences];
      updated[idx] = { ...updated[idx], [key]: val };
      return { ...prev, experiences: updated };
    });
  };

  // Save API keys
  const handleSaveKeys = async () => {
    const geminiList = geminiKeys.split('\n').map((k) => k.trim()).filter(Boolean);
    const openrouterList = openrouterKeys.split('\n').map((k) => k.trim()).filter(Boolean);
    await chrome.storage.local.set({ geminiApiKeys: geminiList, openrouterApiKeys: openrouterList });
    setKeysSavedStatus(true);
    setTimeout(() => setKeysSavedStatus(false), 2500);
    setStatus({ text: `Saved ${geminiList.length} Gemini key(s) and ${openrouterList.length} OpenRouter key(s).`, type: 'ok' });
  };

  // Toggle Preferences
  const handleToggleFloating = async (e) => {
    const val = e.target.checked;
    setShowFloatingBtn(val);
    await chrome.storage.local.set({ showFloatingBtn: val });
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.id) {
      chrome.tabs.sendMessage(tab.id, { type: 'JOBFILL_TOGGLE_FLOATING_BTN', enabled: val }).catch(() => {});
    }
  };

  const handleToggleInline = async (e) => {
    const val = e.target.checked;
    setShowInlineButtons(val);
    await chrome.storage.local.set({ showInlineButtons: val });
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.id) {
      chrome.tabs.sendMessage(tab.id, { type: 'JOBFILL_TOGGLE_INLINE_BTNS', enabled: val }).catch(() => {});
    }
  };

  // Ensure content script is injected
  const sendToContentScript = async (tabId, message) => {
    try {
      return await chrome.tabs.sendMessage(tabId, message);
    } catch (err) {
      await chrome.scripting.executeScript({ target: { tabId }, files: CONTENT_SCRIPT_FILES });
      return await chrome.tabs.sendMessage(tabId, message);
    }
  };

  // Main Autofill action
  const handleFill = async () => {
    setReviewItems([]);
    setIsFilling(true);
    setStatus({ text: 'Preparing autofill…', type: '' });

    // Auto-save any keys present in popup state
    if (geminiKeys && geminiKeys.trim()) {
      const gList = geminiKeys.split('\n').map((k) => k.trim()).filter(Boolean);
      if (gList.length) chrome.storage.local.set({ geminiApiKeys: gList });
    }
    if (openrouterKeys && openrouterKeys.trim()) {
      const oList = openrouterKeys.split('\n').map((k) => k.trim()).filter(Boolean);
      if (oList.length) chrome.storage.local.set({ openrouterApiKeys: oList });
    }

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.id) throw new Error('No active browser tab found.');

      // Fast Path: Check if pre-computed values are ready on page
      let currentPrep = null;
      try {
        currentPrep = await sendToContentScript(tab.id, { type: 'JOBFILL_GET_PREPARED_STATE' });
      } catch (e) {
        // Ignored
      }

      let preFilledCount = 0;
      if (currentPrep && (currentPrep.status === 'ready' || currentPrep.status === 'filled') && (currentPrep.allValues?.length || currentPrep.directValues?.length)) {
        setStatus({ text: 'Applying prepared values…', type: '' });
        const applyRes = await sendToContentScript(tab.id, { type: 'JOBFILL_APPLY_PREPARED' });
        if (applyRes && !applyRes.error) {
          preFilledCount = applyRes.filledCount || 0;
          if (applyRes.needsReview && applyRes.needsReview.length) {
            setReviewItems(applyRes.needsReview);
          }

          // Continue to full pipeline — do NOT early-return even if page looks filled,
          // because AI fields still need to be processed.
          setStatus({ text: `Applied ${preFilledCount} prepared value(s). Running full fill…`, type: '' });
        }
      }

      setStatus({ text: 'Scanning page fields…', type: '' });

      let scan = await sendToContentScript(tab.id, { type: 'JOBFILL_SCAN' });
      if (!scan || !scan.fields) throw new Error('Could not read the page. Try reloading it.');

      if (scan.fields.length === 0) {
        setStatus({ text: 'No fillable fields found on this page.', type: 'error' });
        setIsFilling(false);
        return;
      }

      // Check section expansion
      if (structuredProfile.experiences?.length || structuredProfile.education?.length) {
        const expansion = await sendToContentScript(tab.id, {
          type: 'JOBFILL_EXPAND_SECTIONS',
          experienceCount: structuredProfile.experiences?.length || 0,
          educationCount: structuredProfile.education?.length || 0
        });
        if (expansion?.experienceAdded || expansion?.educationAdded) {
          scan = await sendToContentScript(tab.id, { type: 'JOBFILL_SCAN' });
        }
      }

      // Process ALL fields every fill — so AI fields are always re-filled even on re-fill.
      // (DirectFiller is idempotent; re-applying same value is harmless.)
      const unfilledFields = scan.fields;

      if (unfilledFields.length === 0) {
        setStatus({ text: 'No fillable fields found on this page.', type: 'error' });
        setIsFilling(false);
        return;
      }

      setStatus({
        text: `Found ${unfilledFields.length} unfilled field(s)${scan.manualUploadCount ? `, plus ${scan.manualUploadCount} file-upload question(s) to handle manually` : ''}. Matching against your resume…`,
        type: ''
      });

      const directValues = [];
      const aiFields = [];
      const directFiller = window.JobFill?.DirectFiller;

      for (const field of unfilledFields) {
        const directResult = directFiller?.tryDirectFill ? directFiller.tryDirectFill(field, personalDetails, structuredProfile) : null;
        if (directResult) {
          directValues.push(directResult);
        } else {
          aiFields.push(field);
        }
      }

      const directCount = directValues.length;
      const aiCount = aiFields.length;

      if (directCount > 0 && aiCount > 0) {
        setStatus({ text: `Directly filled ${directCount} field(s) from profile. Sending ${aiCount} remaining field(s) to AI…`, type: '' });
      } else if (directCount > 0 && aiCount === 0) {
        setStatus({ text: `All ${directCount} field(s) filled directly from your profile — no AI needed!`, type: '' });
      } else {
        setStatus({ text: `Sending ${aiCount} field(s) to AI…`, type: '' });
      }

      // Step 1: Apply direct-fill values immediately
      let directFilled = 0;
      if (directValues.length > 0) {
        const directResult = await sendToContentScript(tab.id, {
          type: 'JOBFILL_APPLY',
          values: directValues,
          resumeFile: resumeFile || null
        });
        directFilled = directResult ? directResult.filledCount : 0;
      }

      // Step 2: Queue remaining fields to AI (1-by-1 queuing process — exactly like single-field lightning button)
      let aiFilled = 0;
      let aiSkipped = [];
      let aiError = null;

      if (aiFields.length > 0) {
        const personalText = Object.entries(personalDetails)
          .map(([k, v]) => `${PF_LABELS[k] || k}: ${v}`)
          .join('\n');
        const fullResumeText = (resumeText || '').trim() + '\n\nPERSONAL DETAILS:\n' + personalText;

        for (let i = 0; i < aiFields.length; i++) {
          const field = aiFields[i];
          const shortLabel = (field.label || 'Field').slice(0, 32);
          setStatus({
            text: `AI answering ${i + 1}/${aiFields.length}: "${shortLabel}…"`,
            type: ''
          });

          try {
            const aiResponse = await chrome.runtime.sendMessage({
              type: 'JOBFILL_GET_VALUES',
              resumeText: fullResumeText,
              fields: [field], // Single-field request — reliable and fast, exactly like inline lightning button!
              pageContext: { title: scan.pageTitle, url: scan.pageUrl },
              structuredProfile
            });

            if (aiResponse && aiResponse.values && aiResponse.values.length > 0) {
              const aiApplyResult = await sendToContentScript(tab.id, {
                type: 'JOBFILL_APPLY',
                values: aiResponse.values,
                resumeFile: resumeFile || null
              });
              if (aiApplyResult && aiApplyResult.filledCount > 0) {
                aiFilled += aiApplyResult.filledCount;
              }
              if (aiApplyResult && aiApplyResult.needsReview) {
                aiSkipped.push(...aiApplyResult.needsReview);
              }
            } else if (aiResponse && aiResponse.error) {
              aiError = aiResponse.error;
            }
          } catch (fieldErr) {
            console.warn(`JobFill AI: Error processing field "${field.label}":`, fieldErr);
            aiError = fieldErr.message;
          }
        }
      }

      // Step 3: Report results
      const totalFilled = preFilledCount + directFilled + aiFilled;
      const summaryParts = [];
      if (preFilledCount > 0) summaryParts.push(`${preFilledCount} prepared`);
      if (directCount > 0) summaryParts.push(`${directFilled} directly from profile`);

      if (aiError) {
        if (preFilledCount > 0 || directFilled > 0) {
          summaryParts.push(`AI unavailable for ${aiCount} field(s)`);
          setStatus({ text: `Filled ${totalFilled} field(s). AI error for remaining ${aiCount}: ${aiError}`, type: 'error' });
        } else {
          setStatus({ text: `AI error: ${aiError}`, type: 'error' });
        }
      } else {
        if (aiCount > 0) summaryParts.push(`${aiFilled} via AI`);
        setStatus({
          text: `⚡ Filled ${totalFilled} field(s) (${summaryParts.join(', ')}). Review highlighted fields before submitting.`,
          type: 'ok'
        });
      }

      const allSkipped = [...aiSkipped];
      if (aiError && aiCount > 0) {
        allSkipped.push(`${aiCount} field(s) could not be filled (AI unavailable). Try again later.`);
      }
      setReviewItems(allSkipped);

    } catch (err) {
      console.error(err);
      setStatus({ text: err.message || 'Something went wrong.', type: 'error' });
    } finally {
      setIsFilling(false);
    }
  };

  // Determine Fill Button label & class
  let fillBtnLabel = 'Fill this page';
  let isReadyClass = false;
  if (isFilling) {
    fillBtnLabel = 'Filling fields...';
  } else if (prepState && prepState.status === 'filled') {
    fillBtnLabel = 'Re-Fill Form';
  } else if (prepState && prepState.status === 'ready' && (prepState.allValues?.length || prepState.directValues?.length)) {
    const readyCount = (prepState.allValues && prepState.allValues.length) || (prepState.directValues && prepState.directValues.length) || prepState.directCount || prepState.fieldsCount || 0;
    fillBtnLabel = `Instant Fill (${readyCount} ready)`;
    isReadyClass = true;
  } else if (prepState && prepState.status === 'preparing') {
    fillBtnLabel = `Fill Direct (${prepState.directCount || 0} ready)`;
  }

  return (
    <>
      <header className="topbar">
        <div className="mark">⚡</div>
        <div className="title-block">
          <h1>JobFill AI</h1>
          <p>Resume‑powered form autofill</p>
        </div>
        <button
          id="topbarOptionsBtn"
          className="btn-small"
          type="button"
          style={{
            marginLeft: 'auto',
            background: '#18263e',
            border: '1px solid var(--panel-border)',
            color: '#38bdf8',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
          title="Open full-page profile editor"
          onClick={openOptionsPage}
        >
          <span>✏️ Edit Profile</span>
        </button>
      </header>

      <main>
        <button
          id="fillBtn"
          className={`primary-btn ${isReadyClass ? 'ready-btn' : ''}`}
          disabled={isFilling}
          onClick={handleFill}
        >
          <span className="btn-icon">⚡</span> {fillBtnLabel}
        </button>

        <div className="prep-indicator-row">
          <label className="toggle-wrap" title="Show/hide the floating 1-click fill button on job application web pages">
            <input
              type="checkbox"
              id="pref-floating-btn"
              checked={showFloatingBtn}
              onChange={handleToggleFloating}
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">Floating 1-Click Fill button on pages</span>
          </label>
        </div>

        <div className="prep-indicator-row" style={{ marginTop: '6px' }}>
          <label className="toggle-wrap" title="Show/hide the ⚡ quick-fill button inside individual input fields">
            <input
              type="checkbox"
              id="pref-inline-btns"
              checked={showInlineButtons}
              onChange={handleToggleInline}
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">Field Quick-Fill (⚡) buttons on inputs</span>
          </label>
        </div>

        {status.text && (
          <section id="status" className={`status ${status.type}`}>
            {status.text}
          </section>
        )}

        {/* Section 1: Your resume */}
        <section className="card" id="setup-card">
          <div className="card-head">
            <h2>1 · Your resume</h2>
            <button
              className="link-btn"
              id="toggle-resume"
              type="button"
              onClick={() => setShowResume(!showResume)}
            >
              {showResume ? 'hide' : 'show'}
            </button>
          </div>

          {showResume && (
            <div id="resumeBody">
              <div className="action-row">
                <button
                  id="extractAllBtn"
                  className="btn-small"
                  type="button"
                  style={{ marginRight: 'auto' }}
                  title="Extract skills, experience, and education from resume"
                  onClick={() => handleExtractAll()}
                >
                  ⚡ Extract from Resume
                </button>
                <button
                  id="editResumeBtn"
                  className={`btn-small ${isEditingResume ? 'primary' : ''}`}
                  type="button"
                  onClick={handleToggleResumeEdit}
                >
                  {isEditingResume ? 'Save' : 'Edit'}
                </button>
              </div>

              <div id="resumeForm" className={isEditingResume ? '' : 'readonly-mode'} style={{ position: 'relative' }}>
                <textarea
                  id="resumeText"
                  rows="6"
                  placeholder="Paste your resume text here (experience, education, skills, contact info)…"
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  readOnly={!isEditingResume}
                ></textarea>
                <CopyButton text={resumeText} />
              </div>

              {/* File upload box */}
              <div
                className="file-upload-box"
                style={{
                  marginTop: '14px',
                  border: '1px dashed var(--panel-border)',
                  borderRadius: '8px',
                  padding: '12px',
                  background: '#0c1420'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 600, fontSize: '11.5px', color: 'var(--ink)' }}>📄 Resume File (Auto-Upload)</span>
                  <span
                    id="fileBadge"
                    style={{
                      fontSize: '10px',
                      padding: '2px 7px',
                      borderRadius: '4px',
                      background: resumeFile ? '#05261c' : '#24324a',
                      color: resumeFile ? '#34d399' : 'var(--muted)',
                      fontWeight: 600
                    }}
                  >
                    {resumeFile ? '✅ Saved & Ready' : 'No file saved'}
                  </span>
                </div>
                <p style={{ fontSize: '11px', color: 'var(--muted)', margin: '0 0 10px', lineHeight: 1.4 }}>
                  Upload your resume (.pdf, .doc, .docx, .txt). It is saved in the extension and automatically attached to any file-upload fields on job applications.
                </p>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    id="chooseFileBtn"
                    className="btn-small primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer', pointerEvents: 'auto', margin: 0 }}
                    onClick={() => fileInputRef.current && fileInputRef.current.click()}
                  >
                    <span>📁 Choose & Save Resume</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="resumeFile"
                    accept=".pdf,.doc,.docx,.txt"
                    style={{ position: 'absolute', width: '1px', height: '1px', opacity: 0, overflow: 'hidden' }}
                    onChange={handleFileChange}
                  />
                  {resumeFile && (
                    <button
                      id="removeFileBtn"
                      type="button"
                      className="btn-small"
                      style={{ color: 'var(--danger)', margin: 0 }}
                      onClick={handleRemoveFile}
                    >
                      Remove File
                    </button>
                  )}
                </div>
                {resumeFile && (
                  <div id="fileDetails" style={{ marginTop: '8px', fontSize: '11px', color: 'var(--accent)' }}>
                    <span>Attached: <strong id="fileNameDisplay">{resumeFile.name}</strong> <span id="fileSizeDisplay" style={{ color: 'var(--muted)' }}>({formatBytes(resumeFile.size)})</span></span>
                  </div>
                )}
              </div>

              {/* Drive link box */}
              <div
                className="drive-link-box"
                style={{
                  marginTop: '12px',
                  border: '1px dashed var(--panel-border)',
                  borderRadius: '8px',
                  padding: '12px',
                  background: '#0c1420'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 600, fontSize: '11.5px', color: 'var(--ink)' }}>🔗 Resume Drive Link (Auto-Fill)</span>
                  <span
                    id="driveLinkBadge"
                    style={{
                      fontSize: '10px',
                      padding: '2px 7px',
                      borderRadius: '4px',
                      background: driveLink.trim() ? '#05261c' : '#24324a',
                      color: driveLink.trim() ? '#34d399' : 'var(--muted)',
                      fontWeight: 600
                    }}
                  >
                    {driveLink.trim() ? '✅ Saved & Ready' : 'Not saved'}
                  </span>
                </div>
                <p style={{ fontSize: '11px', color: 'var(--muted)', margin: '0 0 8px', lineHeight: 1.4 }}>
                  Public Google Drive, Dropbox, or OneDrive resume URL. Automatically filled on job applications asking for a resume or drive link.
                </p>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="text"
                    id="resumeDriveLinkInput"
                    placeholder="https://drive.google.com/file/d/... (paste your link)"
                    value={driveLink}
                    onChange={(e) => setDriveLink(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSaveDriveLink(); }}
                    style={{
                      flex: 1,
                      background: '#101826',
                      border: '1px solid var(--panel-border)',
                      color: 'var(--ink)',
                      padding: '6px 10px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      pointerEvents: 'auto',
                      opacity: 1,
                      cursor: 'text'
                    }}
                  />
                  <button
                    type="button"
                    id="saveDriveLinkBtn"
                    className="btn-small primary"
                    style={{ margin: 0, whiteSpace: 'nowrap', pointerEvents: 'auto', padding: '6px 10px' }}
                    onClick={handleSaveDriveLink}
                  >
                    Save
                  </button>
                </div>
                {driveLinkSaved && (
                  <div id="driveLinkSavedStatus" style={{ marginTop: '6px', fontSize: '11px', color: 'var(--accent)' }}>
                    ✅ Drive link saved!
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Section 2: Profile Details */}
        <section className="card" id="profile-card">
          <div className="card-head">
            <h2>2 · Profile Details</h2>
            <button
              className="link-btn"
              id="toggle-profile"
              type="button"
              onClick={() => setShowProfile(!showProfile)}
            >
              {showProfile ? 'hide' : 'show'}
            </button>
          </div>

          {showProfile && (
            <div id="profileBody" className="answers-body">
              <div className="action-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <button
                  id="openOptionsBtn"
                  className="btn-small primary"
                  type="button"
                  style={{ background: '#2563eb', color: '#ffffff', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  title="Open full-page React editor to edit and save all profile details"
                  onClick={openOptionsPage}
                >
                  <span>✏️ Edit Profile in Web Page</span>
                </button>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    id="editProfileBtn"
                    className={`btn-small ${isEditingProfile ? 'primary' : ''}`}
                    type="button"
                    onClick={handleToggleProfileEdit}
                  >
                    {isEditingProfile ? 'Save' : 'Edit'}
                  </button>
                </div>
              </div>

              <div id="profileForm" className={isEditingProfile ? '' : 'readonly-mode'}>
                {/* Personal & Contact */}
                <div className="section-title">Personal & Contact</div>
                <div className="field-row">
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>First Name</label>
                    <input
                      type="text"
                      id="pf-firstname"
                      value={personalDetails['pf-firstname'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-firstname', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-firstname']} />
                  </div>
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Last Name</label>
                    <input
                      type="text"
                      id="pf-lastname"
                      value={personalDetails['pf-lastname'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-lastname', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-lastname']} />
                  </div>
                </div>

                <div className="answer-field" style={{ position: 'relative' }}>
                  <label>Email</label>
                  <input
                    type="text"
                    id="pf-email"
                    value={personalDetails['pf-email'] || ''}
                    onChange={(e) => handleProfileFieldChange('pf-email', e.target.value)}
                    readOnly={!isEditingProfile}
                  />
                  <CopyButton text={personalDetails['pf-email']} />
                </div>

                <div className="answer-field" style={{ position: 'relative' }}>
                  <label>Phone Number</label>
                  <input
                    type="text"
                    id="pf-phone"
                    value={personalDetails['pf-phone'] || ''}
                    onChange={(e) => handleProfileFieldChange('pf-phone', e.target.value)}
                    readOnly={!isEditingProfile}
                  />
                  <CopyButton text={personalDetails['pf-phone']} />
                </div>

                <div className="answer-field" style={{ position: 'relative' }}>
                  <label>Address</label>
                  <input
                    type="text"
                    id="pf-address"
                    value={personalDetails['pf-address'] || ''}
                    onChange={(e) => handleProfileFieldChange('pf-address', e.target.value)}
                    readOnly={!isEditingProfile}
                  />
                  <CopyButton text={personalDetails['pf-address']} />
                </div>

                <div className="answer-field" style={{ position: 'relative' }}>
                  <label>Languages</label>
                  <input
                    type="text"
                    id="pf-languages"
                    value={personalDetails['pf-languages'] || ''}
                    onChange={(e) => handleProfileFieldChange('pf-languages', e.target.value)}
                    readOnly={!isEditingProfile}
                  />
                  <CopyButton text={personalDetails['pf-languages']} />
                </div>

                {/* Education */}
                <div className="section-title">Education</div>
                <div className="answer-field" style={{ position: 'relative' }}>
                  <label>University / College</label>
                  <input
                    type="text"
                    id="pf-university"
                    value={personalDetails['pf-university'] || ''}
                    onChange={(e) => handleProfileFieldChange('pf-university', e.target.value)}
                    readOnly={!isEditingProfile}
                  />
                  <CopyButton text={personalDetails['pf-university']} />
                </div>

                <div className="field-row">
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Degree</label>
                    <input
                      type="text"
                      id="pf-degree"
                      value={personalDetails['pf-degree'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-degree', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-degree']} />
                  </div>
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Major</label>
                    <input
                      type="text"
                      id="pf-major"
                      value={personalDetails['pf-major'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-major', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-major']} />
                  </div>
                </div>

                <div className="field-row">
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>GPA</label>
                    <input
                      type="text"
                      id="pf-gpa"
                      value={personalDetails['pf-gpa'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-gpa', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-gpa']} />
                  </div>
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Graduation Year</label>
                    <input
                      type="text"
                      id="pf-gradyear"
                      value={personalDetails['pf-gradyear'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-gradyear', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-gradyear']} />
                  </div>
                </div>

                <div className="structured-toolbar">
                  <span className="hint">
                    Experience and education entries are taken directly from your resume. You can edit any value before filling.
                  </span>
                </div>

                {/* Education Records */}
                <div className="section-title">Education Records</div>
                <div id="educationRecords">
                  {(structuredProfile.education || []).map((rec, idx) => (
                    <div key={idx} className="record-editor">
                      <div className="answer-field half">
                        <label>Institution</label>
                        <input
                          type="text"
                          value={rec.institution || ''}
                          onChange={(e) => handleEducationChange(idx, 'institution', e.target.value)}
                          placeholder="Institution"
                          readOnly={!isEditingProfile}
                        />
                      </div>
                      <div className="answer-field half">
                        <label>Degree</label>
                        <input
                          type="text"
                          value={rec.degree || ''}
                          onChange={(e) => handleEducationChange(idx, 'degree', e.target.value)}
                          placeholder="Degree"
                          readOnly={!isEditingProfile}
                        />
                      </div>
                      <div className="answer-field half">
                        <label>Field of study</label>
                        <input
                          type="text"
                          value={rec.field || ''}
                          onChange={(e) => handleEducationChange(idx, 'field', e.target.value)}
                          placeholder="Field of study"
                          readOnly={!isEditingProfile}
                        />
                      </div>
                      <div className="answer-field half">
                        <label>GPA</label>
                        <input
                          type="text"
                          value={rec.gpa || ''}
                          onChange={(e) => handleEducationChange(idx, 'gpa', e.target.value)}
                          placeholder="GPA"
                          readOnly={!isEditingProfile}
                        />
                      </div>
                      <div className="answer-field half">
                        <label>Start date</label>
                        <input
                          type="text"
                          value={rec.startDate || ''}
                          onChange={(e) => handleEducationChange(idx, 'startDate', e.target.value)}
                          placeholder="Start date"
                          readOnly={!isEditingProfile}
                        />
                      </div>
                      <div className="answer-field half">
                        <label>End date</label>
                        <input
                          type="text"
                          value={rec.endDate || ''}
                          onChange={(e) => handleEducationChange(idx, 'endDate', e.target.value)}
                          placeholder="End date"
                          readOnly={!isEditingProfile}
                        />
                      </div>
                      {isEditingProfile && (
                        <button
                          className="btn-small record-remove"
                          type="button"
                          onClick={() => handleRemoveEducation(idx)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  id="addEducationBtn"
                  className="btn-small record-add"
                  type="button"
                  onClick={handleAddEducation}
                >
                  + Add education
                </button>

                {/* Experience Records */}
                <div className="section-title">Experience Records</div>
                <div id="experienceRecords">
                  {(structuredProfile.experiences || []).map((rec, idx) => (
                    <div key={idx} className="record-editor">
                      <div className="answer-field half">
                        <label>Company</label>
                        <input
                          type="text"
                          value={rec.company || ''}
                          onChange={(e) => handleExperienceChange(idx, 'company', e.target.value)}
                          placeholder="Company"
                          readOnly={!isEditingProfile}
                        />
                      </div>
                      <div className="answer-field half">
                        <label>Job title</label>
                        <input
                          type="text"
                          value={rec.title || ''}
                          onChange={(e) => handleExperienceChange(idx, 'title', e.target.value)}
                          placeholder="Job title"
                          readOnly={!isEditingProfile}
                        />
                      </div>
                      <div className="answer-field half">
                        <label>Start date</label>
                        <input
                          type="text"
                          value={rec.startDate || ''}
                          onChange={(e) => handleExperienceChange(idx, 'startDate', e.target.value)}
                          placeholder="Start date"
                          readOnly={!isEditingProfile}
                        />
                      </div>
                      <div className="answer-field half">
                        <label>End date</label>
                        <input
                          type="text"
                          value={rec.endDate || ''}
                          onChange={(e) => handleExperienceChange(idx, 'endDate', e.target.value)}
                          placeholder="End date"
                          readOnly={!isEditingProfile}
                        />
                      </div>
                      <div className="answer-field half">
                        <label>Location</label>
                        <input
                          type="text"
                          value={rec.location || ''}
                          onChange={(e) => handleExperienceChange(idx, 'location', e.target.value)}
                          placeholder="Location"
                          readOnly={!isEditingProfile}
                        />
                      </div>
                      <div className="answer-field">
                        <label>Description</label>
                        <textarea
                          rows="3"
                          value={rec.description || ''}
                          onChange={(e) => handleExperienceChange(idx, 'description', e.target.value)}
                          placeholder="Description"
                          readOnly={!isEditingProfile}
                        ></textarea>
                      </div>
                      {isEditingProfile && (
                        <button
                          className="btn-small record-remove"
                          type="button"
                          onClick={() => handleRemoveExperience(idx)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  id="addExperienceBtn"
                  className="btn-small record-add"
                  type="button"
                  onClick={handleAddExperience}
                >
                  + Add experience
                </button>

                {/* Websites & Skills */}
                <div className="section-title">Websites & Skills</div>
                <div className="answer-field" style={{ position: 'relative' }}>
                  <label>LinkedIn URL</label>
                  <input
                    type="text"
                    id="pf-linkedin"
                    value={personalDetails['pf-linkedin'] || ''}
                    onChange={(e) => handleProfileFieldChange('pf-linkedin', e.target.value)}
                    readOnly={!isEditingProfile}
                  />
                  <CopyButton text={personalDetails['pf-linkedin']} />
                </div>

                <div className="answer-field" style={{ position: 'relative' }}>
                  <label>GitHub URL</label>
                  <input
                    type="text"
                    id="pf-github"
                    value={personalDetails['pf-github'] || ''}
                    onChange={(e) => handleProfileFieldChange('pf-github', e.target.value)}
                    readOnly={!isEditingProfile}
                  />
                  <CopyButton text={personalDetails['pf-github']} />
                </div>

                <div className="answer-field" style={{ position: 'relative' }}>
                  <label>Portfolio URL</label>
                  <input
                    type="text"
                    id="pf-portfolio"
                    value={personalDetails['pf-portfolio'] || ''}
                    onChange={(e) => handleProfileFieldChange('pf-portfolio', e.target.value)}
                    readOnly={!isEditingProfile}
                  />
                  <CopyButton text={personalDetails['pf-portfolio']} />
                </div>

                <div className="answer-field" style={{ position: 'relative' }}>
                  <label>Resume Link / Google Drive Link</label>
                  <input
                    type="text"
                    id="pf-resumelink"
                    placeholder="https://drive.google.com/file/d/... (leave blank to fill manually)"
                    value={personalDetails['pf-resumelink'] || ''}
                    onChange={(e) => handleProfileFieldChange('pf-resumelink', e.target.value)}
                    style={{ pointerEvents: 'auto', opacity: 1, cursor: 'text' }}
                  />
                  <CopyButton text={personalDetails['pf-resumelink']} />
                </div>

                <div className="answer-field" style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={{ marginBottom: 0 }}>Skills (from resume only)</label>
                    <button
                      id="extractSkillsBtn"
                      type="button"
                      className="btn-small"
                      style={{ padding: '2px 7px', fontSize: '10px', pointerEvents: 'auto' }}
                      onClick={() => handleExtractSkills()}
                    >
                      ⚡ Extract Skills
                    </button>
                  </div>
                  <textarea
                    id="pf-skills"
                    rows="3"
                    placeholder="Skills extracted strictly from your resume only…"
                    value={personalDetails['pf-skills'] || ''}
                    onChange={(e) => handleProfileFieldChange('pf-skills', e.target.value)}
                    readOnly={!isEditingProfile}
                  ></textarea>
                  <CopyButton text={personalDetails['pf-skills']} />
                </div>

                <div className="answer-field" style={{ position: 'relative' }}>
                  <label>Featured Project / Product Built</label>
                  <textarea
                    id="pf-project"
                    rows="3"
                    placeholder="Project details, problem solved, what you built, hardest technical challenge & links…"
                    value={personalDetails['pf-project'] || ''}
                    onChange={(e) => handleProfileFieldChange('pf-project', e.target.value)}
                    readOnly={!isEditingProfile}
                  ></textarea>
                  <CopyButton text={personalDetails['pf-project']} />
                </div>

                {/* Preferences & Experience */}
                <div className="section-title">Preferences & Experience</div>
                <div className="field-row">
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Total Experience</label>
                    <input
                      type="text"
                      id="pf-experience"
                      value={personalDetails['pf-experience'] || ''}
                      placeholder="e.g. Fresher, 0, 1 Year"
                      onChange={(e) => handleProfileFieldChange('pf-experience', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-experience']} />
                  </div>
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Current Location</label>
                    <input
                      type="text"
                      id="pf-current-location"
                      value={personalDetails['pf-current-location'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-current-location', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-current-location']} />
                  </div>
                </div>

                <div className="field-row">
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Comfortable with Location</label>
                    <input
                      type="text"
                      id="pf-comfortable-location"
                      value={personalDetails['pf-comfortable-location'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-comfortable-location', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-comfortable-location']} />
                  </div>
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Available for In-Person Interview</label>
                    <input
                      type="text"
                      id="pf-in-person"
                      value={personalDetails['pf-in-person'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-in-person', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-in-person']} />
                  </div>
                </div>

                <div className="field-row">
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Current Stipend</label>
                    <input
                      type="text"
                      id="pf-stipend"
                      value={personalDetails['pf-stipend'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-stipend', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-stipend']} />
                  </div>
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Current CTC</label>
                    <input
                      type="text"
                      id="pf-ctc"
                      value={personalDetails['pf-ctc'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-ctc', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-ctc']} />
                  </div>
                </div>

                {/* Employment Information */}
                <div className="section-title">Employment Information</div>
                <div className="field-row">
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Authorized to work</label>
                    <input
                      type="text"
                      id="pf-authwork"
                      value={personalDetails['pf-authwork'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-authwork', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-authwork']} />
                  </div>
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Require Visa Sponsorship</label>
                    <input
                      type="text"
                      id="pf-visa"
                      value={personalDetails['pf-visa'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-visa', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-visa']} />
                  </div>
                </div>

                <div className="field-row">
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Gender</label>
                    <input
                      type="text"
                      id="pf-gender"
                      value={personalDetails['pf-gender'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-gender', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-gender']} />
                  </div>
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Ethnicity</label>
                    <input
                      type="text"
                      id="pf-ethnicity"
                      value={personalDetails['pf-ethnicity'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-ethnicity', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-ethnicity']} />
                  </div>
                </div>

                <div className="field-row">
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Veteran Status</label>
                    <input
                      type="text"
                      id="pf-veteran"
                      value={personalDetails['pf-veteran'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-veteran', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-veteran']} />
                  </div>
                  <div className="answer-field half" style={{ position: 'relative' }}>
                    <label>Disability</label>
                    <input
                      type="text"
                      id="pf-disability"
                      value={personalDetails['pf-disability'] || ''}
                      onChange={(e) => handleProfileFieldChange('pf-disability', e.target.value)}
                      readOnly={!isEditingProfile}
                    />
                    <CopyButton text={personalDetails['pf-disability']} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Section 3: API Keys & Models */}
        <section className="card" id="api-keys-card">
          <div className="card-head">
            <h2>3 · API Keys & Models</h2>
            <button
              className="link-btn"
              id="toggle-keys"
              type="button"
              onClick={() => setShowKeys(!showKeys)}
            >
              {showKeys ? 'hide' : 'show'}
            </button>
          </div>

          {showKeys && (
            <div id="keysBody" className="answers-body">
              <p style={{ fontSize: '11px', color: 'var(--muted)', margin: '0 0 6px' }}>
                Add at least one working key. Gemini is tried first; OpenRouter free models may be rate-limited.
              </p>
              <div className="answer-field">
                <label>Gemini API Keys (one per line)</label>
                <textarea
                  id="pf-gemini-keys"
                  rows="3"
                  placeholder="AIzaSy... or AQ... (one per line)"
                  style={{ fontFamily: 'monospace', fontSize: '11px' }}
                  value={geminiKeys}
                  onChange={(e) => setGeminiKeys(e.target.value)}
                ></textarea>
              </div>
              <div className="answer-field">
                <label>OpenRouter API Keys (fallback, one per line)</label>
                <textarea
                  id="pf-openrouter-keys"
                  rows="3"
                  placeholder="sk-or-v1-... (one per line)"
                  style={{ fontFamily: 'monospace', fontSize: '11px' }}
                  value={openrouterKeys}
                  onChange={(e) => setOpenrouterKeys(e.target.value)}
                ></textarea>
              </div>
              <div
                className="action-row"
                style={{
                  marginTop: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '8px'
                }}
              >
                {keysSavedStatus && (
                  <span id="keysSavedStatus" style={{ color: 'var(--accent)', fontSize: '11px' }}>
                    ✅ Keys saved!
                  </span>
                )}
                <button
                  id="saveKeysBtn"
                  className="btn-small primary"
                  type="button"
                  onClick={handleSaveKeys}
                >
                  Save API Keys
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Review list */}
        {reviewItems.length > 0 && (
          <ul id="reviewList" className="review-list">
            {reviewItems.map((item, idx) => (
              <li key={idx}>⚠ {item}</li>
            ))}
          </ul>
        )}
      </main>

      <footer>
        <p>Fills fields only — nothing is ever submitted for you. Always review before submitting.</p>
      </footer>
    </>
  );
}

