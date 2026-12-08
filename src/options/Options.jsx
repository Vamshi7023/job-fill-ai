// JobFill AI — Full-Page Profile & Autofill Settings Dashboard (React JSX)
const React = require('react');
const { useState, useEffect, useRef, useCallback } = React;

const PF_IDS = [
  'pf-firstname', 'pf-lastname', 'pf-email', 'pf-phone', 'pf-whatsapp', 'pf-address', 'pf-nationality', 'pf-languages',
  'pf-university', 'pf-degree', 'pf-major', 'pf-gpa', 'pf-gradyear',
  'pf-10th-marks', 'pf-10th-year', 'pf-10th-board',
  'pf-12th-marks', 'pf-12th-year', 'pf-12th-board',
  'pf-backlogs', 'pf-notice-period', 'pf-work-mode', 'pf-shifts',
  'pf-linkedin', 'pf-github', 'pf-portfolio', 'pf-resumelink', 'pf-skills',
  'pf-project', 'pf-about-self', 'pf-why-hire',
  'pf-experience', 'pf-current-location', 'pf-comfortable-location', 'pf-stipend', 'pf-ctc', 'pf-in-person',
  'pf-authwork', 'pf-visa', 'pf-gender', 'pf-ethnicity', 'pf-veteran', 'pf-disability'
];

const DEFAULT_PROFILE = {
  'pf-firstname': 'TK Vamshi',
  'pf-lastname': 'Krishna',
  'pf-email': 'tirumalagirivamshikrishna@gmail.com',
  'pf-phone': '7660098895',
  'pf-whatsapp': '7660098895',
  'pf-address': 'KHB Diamond Apts Kengeri Satellite town, Bengaluru Karnataka 560060',
  'pf-nationality': 'Indian',
  'pf-languages': 'English, Kannada, Telugu, Hindi',
  'pf-university': 'Vellore Institute of Technology',
  'pf-degree': 'M.Tech',
  'pf-major': 'Computer Science Engineering',
  'pf-gpa': '8.70',
  'pf-gradyear': '2026',
  'pf-10th-marks': '90%',
  'pf-10th-year': '2019',
  'pf-10th-board': 'CBSE',
  'pf-12th-marks': '88%',
  'pf-12th-year': '2021',
  'pf-12th-board': 'CBSE',
  'pf-backlogs': '0',
  'pf-notice-period': 'Immediate',
  'pf-work-mode': 'Hybrid',
  'pf-shifts': 'Yes',
  'pf-linkedin': 'https://www.linkedin.com/in/tkvamshi/',
  'pf-github': 'https://github.com/Vamshi7023',
  'pf-portfolio': 'https://portfolio-vamshi-krishna.vercel.app/',
  'pf-resumelink': '',
  'pf-skills': '',
  'pf-project': 'Built BrowseCart, a high-performance e-commerce backend service using Node.js, Express, MongoDB, and Redis. It solves high-concurrency catalog searching and checkout performance bottlenecks. I personally architected the RESTful APIs, JWT authentication, and distributed Redis caching layer. The hardest technical problem was solving race conditions and cache invalidation during flash-sale inventory updates, which I solved using Redis distributed locks and atomic database operations. GitHub: https://github.com/Vamshi7023 | Portfolio: https://portfolio-vamshi-krishna.vercel.app/',
  'pf-about-self': 'I am a Full Stack Developer skilled in Node.js, Express, React, and MongoDB/SQL. I build responsive web applications, secure REST APIs, and automated CI/CD pipelines with strong problem-solving and clean code practices.',
  'pf-why-hire': 'I bring strong foundations in computer science and full-stack software development, with practical experience building scalable backend APIs, Redis caching layers, and responsive React frontends. I write clean, maintainable code, learn quickly, and am ready to make immediate contributions.',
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

function OptionsApp() {
  const [activeTab, setActiveTab] = useState('all');
  const [personalDetails, setPersonalDetails] = useState(DEFAULT_PROFILE);
  const [structuredProfile, setStructuredProfile] = useState({ education: [], experiences: [] });
  const [resumeText, setResumeText] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [geminiKeys, setGeminiKeys] = useState('');
  const [openrouterKeys, setOpenrouterKeys] = useState('');
  const [showFloatingBtn, setShowFloatingBtn] = useState(true);
  const [showInlineButtons, setShowInlineButtons] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);

  const showToast = useCallback((message, type = 'ok') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  // Load initial data from chrome.storage.local
  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.get([
        'personalDetails',
        'structuredProfile',
        'resumeText',
        'resumeFile',
        'geminiApiKeys',
        'openrouterApiKeys',
        'showFloatingBtn',
        'showInlineButtons'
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
        if (Array.isArray(stored.geminiApiKeys)) setGeminiKeys(stored.geminiApiKeys.join('\n'));
        if (Array.isArray(stored.openrouterApiKeys)) setOpenrouterKeys(stored.openrouterApiKeys.join('\n'));
        if (stored.showFloatingBtn !== undefined) setShowFloatingBtn(stored.showFloatingBtn);
        if (stored.showInlineButtons !== undefined) setShowInlineButtons(stored.showInlineButtons);
      });
    }

    const handleStorageChange = (changes, area) => {
      if (area !== 'local') return;
      if (changes.personalDetails) {
        setPersonalDetails((prev) => ({ ...prev, ...(changes.personalDetails.newValue || {}) }));
      }
      if (changes.structuredProfile) {
        const sp = changes.structuredProfile.newValue || {};
        setStructuredProfile({
          education: sp.education || [],
          experiences: sp.experiences || []
        });
      }
      if (changes.resumeText) setResumeText(changes.resumeText.newValue || '');
      if (changes.resumeFile) setResumeFile(changes.resumeFile.newValue || null);
      if (changes.showFloatingBtn !== undefined) setShowFloatingBtn(changes.showFloatingBtn.newValue !== false);
      if (changes.showInlineButtons !== undefined) setShowInlineButtons(changes.showInlineButtons.newValue !== false);
    };

    chrome.storage?.onChanged?.addListener(handleStorageChange);
    return () => chrome.storage?.onChanged?.removeListener(handleStorageChange);
  }, []);

  // Save all settings to chrome.storage.local
  const handleSave = useCallback(async () => {
    setIsSaving(true);
    const geminiApiKeys = geminiKeys.split('\n').map((k) => k.trim()).filter(Boolean);
    const openrouterApiKeys = openrouterKeys.split('\n').map((k) => k.trim()).filter(Boolean);

    try {
      if (typeof chrome !== 'undefined' && chrome.storage?.local) {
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
      showToast('✅ Profile saved to extension storage! Form filler is up to date.');
    } catch (err) {
      showToast('❌ Failed to save: ' + err.message, 'warn');
    } finally {
      setIsSaving(false);
    }
  }, [personalDetails, structuredProfile, resumeText, resumeFile, geminiKeys, openrouterKeys, showFloatingBtn, showInlineButtons, showToast]);

  const updateField = useCallback((key, value) => {
    setPersonalDetails((prev) => ({ ...prev, [key]: value }));
  }, []);

  // File Upload Handler (PDF, TXT, DOCX)
  const handleFileUpload = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop().toLowerCase();
    let extractedText = '';

    try {
      if (ext === 'txt') {
        extractedText = await file.text();
      } else if (ext === 'pdf') {
        showToast('📄 Parsing PDF resume text...');
        const arrayBuffer = await file.arrayBuffer();
        if (typeof window.pdfjsLib !== 'undefined') {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';
          const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          const pages = [];
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            pages.push(content.items.map((it) => it.str).join(' '));
          }
          extractedText = pages.join('\n\n');
        }
      }

      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result.split(',')[1];
        const fileObj = {
          name: file.name,
          size: file.size,
          type: file.type,
          data: base64Data,
          dataBase64: base64Data
        };
        setResumeFile(fileObj);
        if (extractedText) setResumeText(extractedText);

        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
          await chrome.storage.local.set({
            resumeFile: fileObj,
            ...(extractedText ? { resumeText: extractedText } : {})
          });
        }
        showToast(`✅ Saved ${file.name} for automatic application uploads!`);

        if (extractedText && extractedText.trim()) {
          handleExtractAll(extractedText.trim());
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('File parsing error:', err);
      showToast('❌ Could not parse file: ' + err.message, 'warn');
    }
  }, [showToast]);

  const handleRemoveFile = useCallback(async () => {
    setResumeFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      await chrome.storage.local.remove('resumeFile');
    }
    showToast('Resume file removed.');
  }, [showToast]);

  // Full AI / Heuristic Resume Parser
  const handleExtractAll = useCallback(async (customText) => {
    const text = (customText !== undefined ? customText : resumeText).trim();
    if (!text) {
      showToast('⚠️ Please paste or upload a resume first!', 'warn');
      return;
    }

    setIsParsing(true);
    showToast('⚡ Analyzing resume and extracting profile data...');

    chrome.runtime.sendMessage({ type: 'JOBFILL_PARSE_RESUME', resumeText: text }, async (res) => {
      setIsParsing(false);
      if (chrome.runtime?.lastError || !res || res.error) {
        showToast('⚠️ Extraction fallback: extracting skills only.', 'warn');
        handleExtractSkills(text);
        return;
      }

      const updates = {};
      if (res.skills && Array.isArray(res.skills) && res.skills.length > 0) {
        updates['pf-skills'] = res.skills.join(', ');
      }

      const newEdu = Array.isArray(res.education) ? res.education : [];
      if (newEdu.length > 0) {
        const firstEdu = newEdu[0] || {};
        if (firstEdu.institution) updates['pf-university'] = firstEdu.institution;
        if (firstEdu.degree) updates['pf-degree'] = firstEdu.degree;
        if (firstEdu.field) updates['pf-major'] = firstEdu.field;
        if (firstEdu.gpa) updates['pf-gpa'] = firstEdu.gpa;
        if (firstEdu.endDate) {
          const yearMatch = firstEdu.endDate.match(/\b(20\d\d|19\d\d)\b/);
          if (yearMatch) updates['pf-gradyear'] = yearMatch[0];
        }
      }

      const newExp = Array.isArray(res.experiences) ? res.experiences : [];

      setPersonalDetails((prev) => ({ ...prev, ...updates }));
      setStructuredProfile((prev) => ({
        education: newEdu.length ? newEdu : prev.education,
        experiences: newExp.length ? newExp : prev.experiences
      }));

      const stored = await chrome.storage.local.get('personalDetails');
      const merged = { ...(stored.personalDetails || {}), ...updates };
      await chrome.storage.local.set({
        personalDetails: merged,
        structuredProfile: {
          education: newEdu.length ? newEdu : structuredProfile.education,
          experiences: newExp.length ? newExp : structuredProfile.experiences
        }
      });

      showToast(`✅ Extracted ${res.skills?.length || 0} skills, ${newEdu.length} education & ${newExp.length} experience entries!`);
    });
  }, [resumeText, structuredProfile, showToast]);

  // Extract Skills only
  const handleExtractSkills = useCallback(async (customText) => {
    const text = (customText !== undefined ? customText : resumeText).trim();
    if (!text) {
      showToast('⚠️ Please paste or upload a resume first!', 'warn');
      return;
    }
    setIsParsing(true);
    showToast('⚡ Extracting technical skills from resume...');

    chrome.runtime.sendMessage({ type: 'JOBFILL_EXTRACT_SKILLS', resumeText: text }, async (res) => {
      setIsParsing(false);
      if (res && Array.isArray(res.skills) && res.skills.length > 0) {
        const skillsStr = res.skills.join(', ');
        setPersonalDetails((prev) => ({ ...prev, 'pf-skills': skillsStr }));
        const stored = await chrome.storage.local.get('personalDetails');
        const merged = { ...(stored.personalDetails || {}), 'pf-skills': skillsStr };
        await chrome.storage.local.set({ personalDetails: merged });
        showToast(`✅ Extracted ${res.skills.length} technical skills!`);
      } else {
        showToast('No skills found or extraction failed.', 'warn');
      }
    });
  }, [resumeText, showToast]);

  // Structured Education Handlers
  const addEducationRecord = () => {
    setStructuredProfile((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { institution: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' }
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

  // Structured Experience Handlers
  const addExperienceRecord = () => {
    setStructuredProfile((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        { company: '', title: '', startDate: '', endDate: '', location: '', description: '' }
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

  // Preference Toggle Handlers
  const handleToggleFloating = async (e) => {
    const val = e.target.checked;
    setShowFloatingBtn(val);
    await chrome.storage.local.set({ showFloatingBtn: val });
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.id) {
      chrome.tabs.sendMessage(tab.id, { type: 'JOBFILL_TOGGLE_FLOATING_BTN', enabled: val }).catch(() => {});
    }
    showToast(val ? 'Floating fill button enabled.' : 'Floating fill button disabled.');
  };

  const handleToggleInline = async (e) => {
    const val = e.target.checked;
    setShowInlineButtons(val);
    await chrome.storage.local.set({ showInlineButtons: val });
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.id) {
      chrome.tabs.sendMessage(tab.id, { type: 'JOBFILL_TOGGLE_INLINE_BTNS', enabled: val }).catch(() => {});
    }
    showToast(val ? 'Field quick-fill (⚡) buttons enabled.' : 'Field quick-fill buttons disabled.');
  };

  // Reusable sub-components
  const renderResumeSection = () => (
    <div className="section-anchor" id="section-resume">
      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h3>1 · Resume File (Automatic File-Uploads)</h3>
            <p>Attach your resume (.pdf, .doc, .docx, .txt). Automatically uploaded to job site file inputs.</p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              accept=".pdf,.doc,.docx,.txt"
              onChange={handleFileUpload}
            />
            <button
              className="btn-secondary"
              type="button"
              onClick={() => fileInputRef.current?.click()}
            >
              📁 Choose Resume File
            </button>
            {resumeFile && (
              <button className="btn-danger" type="button" onClick={handleRemoveFile}>
                Remove File
              </button>
            )}
          </div>
        </div>
        {resumeFile && (
          <div
            style={{
              background: '#072418',
              border: '1px solid #14593e',
              padding: '12px 16px',
              borderRadius: '8px',
              color: '#34d399',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <span>✅ Attached: {resumeFile.name} ({formatBytes(resumeFile.size)})</span>
            <span style={{ fontSize: '11px', color: '#a7f3d0' }}>Ready to auto-attach on applications</span>
          </div>
        )}
      </div>

      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h3>Resume Drive Link / Cloud URL</h3>
            <p>Google Drive, OneDrive, or Dropbox link. Automatically pasted when a form asks for a resume or drive link.</p>
          </div>
        </div>
        <div className="form-group" style={{ position: 'relative' }}>
          <input
            type="text"
            className="form-control"
            placeholder="https://drive.google.com/file/d/... (paste your link)"
            value={personalDetails['pf-resumelink'] || ''}
            onChange={(e) => updateField('pf-resumelink', e.target.value)}
          />
          <CopyButton text={personalDetails['pf-resumelink']} />
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h3>Resume Text & AI Parser</h3>
            <p>Paste your full resume text here. The parser uses this to extract education, experience, and skills.</p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className="btn-secondary"
              type="button"
              onClick={() => handleExtractSkills()}
              disabled={isParsing}
            >
              ⚡ Extract Skills
            </button>
            <button
              className="btn-primary"
              type="button"
              onClick={() => handleExtractAll()}
              disabled={isParsing}
            >
              {isParsing ? '⏳ Extracting...' : '⚡ Extract All from Resume'}
            </button>
          </div>
        </div>
        <div className="form-group" style={{ position: 'relative' }}>
          <textarea
            className="form-control"
            rows={10}
            placeholder="Paste your resume text here (Education, Experience, Skills, Summary)..."
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
          />
          <CopyButton text={resumeText} />
        </div>
      </div>
    </div>
  );

  const renderPersonalSection = () => (
    <div className="section-anchor" id="section-personal">
      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h3>2 · Personal & Contact Information</h3>
            <p>Basic personal information used across all job application forms.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="form-group" style={{ position: 'relative' }}>
            <label>First Name</label>
            <input
              className="form-control"
              value={personalDetails['pf-firstname'] || ''}
              onChange={(e) => updateField('pf-firstname', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-firstname']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Last Name</label>
            <input
              className="form-control"
              value={personalDetails['pf-lastname'] || ''}
              onChange={(e) => updateField('pf-lastname', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-lastname']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Email Address</label>
            <input
              type="email"
              className="form-control"
              value={personalDetails['pf-email'] || ''}
              onChange={(e) => updateField('pf-email', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-email']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Phone Number</label>
            <input
              type="tel"
              className="form-control"
              value={personalDetails['pf-phone'] || ''}
              onChange={(e) => updateField('pf-phone', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-phone']} />
          </div>
          <div className="form-group span-2" style={{ position: 'relative' }}>
            <label>Full Address / Street</label>
            <input
              className="form-control"
              value={personalDetails['pf-address'] || ''}
              onChange={(e) => updateField('pf-address', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-address']} />
          </div>
          <div className="form-group span-2" style={{ position: 'relative' }}>
            <label>
              Languages Spoken <span className="hint">Human spoken languages only (e.g. English, Kannada, Hindi)</span>
            </label>
            <input
              className="form-control"
              value={personalDetails['pf-languages'] || ''}
              onChange={(e) => updateField('pf-languages', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-languages']} />
          </div>
        </div>
      </div>
    </div>
  );

  const renderEducationSection = () => (
    <div className="section-anchor" id="section-education">
      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h3>3 · Primary Education Details</h3>
            <p>Highest degree details filled directly on basic forms.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="form-group span-2" style={{ position: 'relative' }}>
            <label>University / Institute / College</label>
            <input
              className="form-control"
              value={personalDetails['pf-university'] || ''}
              onChange={(e) => updateField('pf-university', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-university']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Degree (e.g. M.Tech, B.Tech)</label>
            <input
              className="form-control"
              value={personalDetails['pf-degree'] || ''}
              onChange={(e) => updateField('pf-degree', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-degree']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Major / Branch / Field of Study</label>
            <input
              className="form-control"
              value={personalDetails['pf-major'] || ''}
              onChange={(e) => updateField('pf-major', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-major']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>GPA / CGPA</label>
            <input
              className="form-control"
              value={personalDetails['pf-gpa'] || ''}
              onChange={(e) => updateField('pf-gpa', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-gpa']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Graduation / End Year</label>
            <input
              className="form-control"
              value={personalDetails['pf-gradyear'] || ''}
              onChange={(e) => updateField('pf-gradyear', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-gradyear']} />
          </div>
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h3>Education Records (Repeated / Multi-Row Sections)</h3>
            <p>Used on platforms like Workday, Taleo, and Greenhouse with multi-entry education sections.</p>
          </div>
          <button className="btn-secondary" type="button" onClick={addEducationRecord}>
            + Add Education
          </button>
        </div>
        {structuredProfile.education.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
            No education records yet. Click "+ Add Education" or use "⚡ Extract All from Resume" in the Resume section.
          </p>
        ) : (
          structuredProfile.education.map((record, index) => (
            <div key={index} className="record-item-card">
              <div className="record-item-card-head">
                <span className="num-badge">Education #{index + 1}</span>
                <button className="btn-danger" type="button" onClick={() => removeEducationRecord(index)}>
                  Remove
                </button>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Institution / School</label>
                  <input
                    className="form-control"
                    value={record.institution || ''}
                    onChange={(e) => updateEducationRecord(index, 'institution', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Degree</label>
                  <input
                    className="form-control"
                    value={record.degree || ''}
                    onChange={(e) => updateEducationRecord(index, 'degree', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Field of Study</label>
                  <input
                    className="form-control"
                    value={record.field || ''}
                    onChange={(e) => updateEducationRecord(index, 'field', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>GPA</label>
                  <input
                    className="form-control"
                    value={record.gpa || ''}
                    onChange={(e) => updateEducationRecord(index, 'gpa', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Start Date / Year</label>
                  <input
                    className="form-control"
                    value={record.startDate || ''}
                    onChange={(e) => updateEducationRecord(index, 'startDate', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>End Date / Year</label>
                  <input
                    className="form-control"
                    value={record.endDate || ''}
                    onChange={(e) => updateEducationRecord(index, 'endDate', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderExperienceSection = () => (
    <div className="section-anchor" id="section-experience">
      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h3>4 · Work Experience Overview</h3>
            <p>General experience level, location preferences, and skills.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Total Experience (e.g. Fresher, 1 Year)</label>
            <input
              className="form-control"
              value={personalDetails['pf-experience'] || ''}
              onChange={(e) => updateField('pf-experience', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-experience']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Current Location</label>
            <input
              className="form-control"
              value={personalDetails['pf-current-location'] || ''}
              onChange={(e) => updateField('pf-current-location', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-current-location']} />
          </div>
          <div className="form-group span-2" style={{ position: 'relative' }}>
            <label>Comfortable with Location / Relocation (Yes / No)</label>
            <input
              className="form-control"
              value={personalDetails['pf-comfortable-location'] || ''}
              onChange={(e) => updateField('pf-comfortable-location', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-comfortable-location']} />
          </div>
          <div className="form-group span-2" style={{ position: 'relative' }}>
            <label>Extracted Technical Skills (Programming, Frameworks, Tools)</label>
            <textarea
              className="form-control"
              rows={3}
              value={personalDetails['pf-skills'] || ''}
              onChange={(e) => updateField('pf-skills', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-skills']} />
          </div>
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h3>Work Experience Records (Multi-Row / Repeated Sections)</h3>
            <p>Companies, job roles, dates, and project descriptions.</p>
          </div>
          <button className="btn-secondary" type="button" onClick={addExperienceRecord}>
            + Add Experience
          </button>
        </div>
        {structuredProfile.experiences.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
            No experience records yet. Click "+ Add Experience" or use "⚡ Extract All from Resume" in the Resume section.
          </p>
        ) : (
          structuredProfile.experiences.map((record, index) => (
            <div key={index} className="record-item-card">
              <div className="record-item-card-head">
                <span className="num-badge">Experience #{index + 1}</span>
                <button className="btn-danger" type="button" onClick={() => removeExperienceRecord(index)}>
                  Remove
                </button>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Company / Employer</label>
                  <input
                    className="form-control"
                    value={record.company || ''}
                    onChange={(e) => updateExperienceRecord(index, 'company', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Job Title</label>
                  <input
                    className="form-control"
                    value={record.title || ''}
                    onChange={(e) => updateExperienceRecord(index, 'title', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Start Date (e.g. Jun 2023)</label>
                  <input
                    className="form-control"
                    value={record.startDate || ''}
                    onChange={(e) => updateExperienceRecord(index, 'startDate', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>End Date (e.g. Present, Dec 2024)</label>
                  <input
                    className="form-control"
                    value={record.endDate || ''}
                    onChange={(e) => updateExperienceRecord(index, 'endDate', e.target.value)}
                  />
                </div>
                <div className="form-group span-2">
                  <label>Location</label>
                  <input
                    className="form-control"
                    value={record.location || ''}
                    onChange={(e) => updateExperienceRecord(index, 'location', e.target.value)}
                  />
                </div>
                <div className="form-group span-2">
                  <label>Role Responsibilities & Description</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={record.description || ''}
                    onChange={(e) => updateExperienceRecord(index, 'description', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="panel-card" style={{ marginTop: '16px' }}>
        <div className="panel-card-header">
          <div>
            <h3>Featured Project / Product Built</h3>
            <p>Automatically fills questions like: &quot;Tell us about a project or product you built. What problem does it solve, what did you personally build, and what was the hardest technical problem you solved? Include GitHub / live-project links.&quot;</p>
          </div>
        </div>
        <div className="form-group span-2" style={{ position: 'relative' }}>
          <label>Project Story, Architecture, Challenge &amp; Links</label>
          <textarea
            className="form-control"
            rows={4}
            value={personalDetails['pf-project'] || ''}
            onChange={(e) => updateField('pf-project', e.target.value)}
            placeholder="Describe your best project: what problem it solves, what you personally built, the hardest technical problem you solved, and GitHub/demo links."
          />
          <CopyButton text={personalDetails['pf-project']} />
        </div>
      </div>
    </div>
  );

  const renderLinksSection = () => (
    <div className="section-anchor" id="section-links">
      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h3>5 · Websites, Profiles & Compensation</h3>
            <p>Public profile links and salary expectations.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="form-group span-2" style={{ position: 'relative' }}>
            <label>LinkedIn Profile URL</label>
            <input
              type="url"
              className="form-control"
              value={personalDetails['pf-linkedin'] || ''}
              onChange={(e) => updateField('pf-linkedin', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-linkedin']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>GitHub Profile URL</label>
            <input
              type="url"
              className="form-control"
              value={personalDetails['pf-github'] || ''}
              onChange={(e) => updateField('pf-github', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-github']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Portfolio Website URL</label>
            <input
              type="url"
              className="form-control"
              value={personalDetails['pf-portfolio'] || ''}
              onChange={(e) => updateField('pf-portfolio', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-portfolio']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Current Stipend / Salary</label>
            <input
              className="form-control"
              value={personalDetails['pf-stipend'] || ''}
              onChange={(e) => updateField('pf-stipend', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-stipend']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Current / Expected CTC</label>
            <input
              className="form-control"
              value={personalDetails['pf-ctc'] || ''}
              onChange={(e) => updateField('pf-ctc', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-ctc']} />
          </div>
        </div>
      </div>
    </div>
  );

  const renderEeoSection = () => (
    <div className="section-anchor" id="section-eeo">
      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h3>6 · Work Authorization & Diversity (EEO)</h3>
            <p>Standard compliance questions and demographic declarations.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Available for In-Person Interview (Yes / No)</label>
            <input
              className="form-control"
              value={personalDetails['pf-in-person'] || ''}
              onChange={(e) => updateField('pf-in-person', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-in-person']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Legally Authorized to Work (Yes / No)</label>
            <input
              className="form-control"
              value={personalDetails['pf-authwork'] || ''}
              onChange={(e) => updateField('pf-authwork', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-authwork']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Require Visa Sponsorship (Yes / No)</label>
            <input
              className="form-control"
              value={personalDetails['pf-visa'] || ''}
              onChange={(e) => updateField('pf-visa', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-visa']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Gender</label>
            <input
              className="form-control"
              value={personalDetails['pf-gender'] || ''}
              onChange={(e) => updateField('pf-gender', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-gender']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Ethnicity / Race</label>
            <input
              className="form-control"
              value={personalDetails['pf-ethnicity'] || ''}
              onChange={(e) => updateField('pf-ethnicity', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-ethnicity']} />
          </div>
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Veteran Status (Yes / No)</label>
            <input
              className="form-control"
              value={personalDetails['pf-veteran'] || ''}
              onChange={(e) => updateField('pf-veteran', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-veteran']} />
          </div>
          <div className="form-group span-2" style={{ position: 'relative' }}>
            <label>Disability Status (Yes / No / Prefer not to say)</label>
            <input
              className="form-control"
              value={personalDetails['pf-disability'] || ''}
              onChange={(e) => updateField('pf-disability', e.target.value)}
            />
            <CopyButton text={personalDetails['pf-disability']} />
          </div>
        </div>
      </div>
    </div>
  );

  const renderApiKeysSection = () => (
    <div className="section-anchor" id="section-apikeys">
      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h3>7 · Extension Behavior & Preferences</h3>
            <p>Control where and how autofill buttons appear on job web pages.</p>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '8px 4px' }}>
          <label className="toggle-wrap">
            <input
              type="checkbox"
              checked={showFloatingBtn}
              onChange={handleToggleFloating}
            />
            <span className="toggle-slider"></span>
            <span>Floating 1-Click Fill button on job application pages</span>
          </label>
          <label className="toggle-wrap">
            <input
              type="checkbox"
              checked={showInlineButtons}
              onChange={handleToggleInline}
            />
            <span className="toggle-slider"></span>
            <span>Field Quick-Fill (⚡) buttons inside individual input fields</span>
          </label>
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h3>AI Model API Keys</h3>
            <p>Your API keys are stored locally on your device and never sent to external servers.</p>
          </div>
        </div>
        <div className="form-grid single-col">
          <div className="form-group">
            <label>
              Google Gemini API Keys <span className="hint">Paste 1 or more keys (one per line) for auto-failover</span>
            </label>
            <textarea
              className="form-control"
              rows={4}
              placeholder={'AIzaSy... or AQ...\nAIzaSy...'}
              value={geminiKeys}
              onChange={(e) => setGeminiKeys(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>
              OpenRouter API Keys (Optional Fallback) <span className="hint">Free models like deepseek/qwen</span>
            </label>
            <textarea
              className="form-control"
              rows={4}
              placeholder="sk-or-v1-..."
              value={openrouterKeys}
              onChange={(e) => setOpenrouterKeys(e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">⚡</div>
          <div className="sidebar-brand">
            <h1>JobFill AI</h1>
            <p>Profile & Settings</p>
          </div>
        </div>
        <ul className="nav-list">
          <li
            className={`nav-item ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            <span className="nav-icon">📋</span>
            <span>All Sections (Full View)</span>
          </li>
          <li
            className={`nav-item ${activeTab === 'resume' ? 'active' : ''}`}
            onClick={() => setActiveTab('resume')}
          >
            <span className="nav-icon">📄</span>
            <span>Resume & Parser</span>
          </li>
          <li
            className={`nav-item ${activeTab === 'personal' ? 'active' : ''}`}
            onClick={() => setActiveTab('personal')}
          >
            <span className="nav-icon">👤</span>
            <span>Personal Info</span>
          </li>
          <li
            className={`nav-item ${activeTab === 'education' ? 'active' : ''}`}
            onClick={() => setActiveTab('education')}
          >
            <span className="nav-icon">🎓</span>
            <span>Education & Records</span>
          </li>
          <li
            className={`nav-item ${activeTab === 'experience' ? 'active' : ''}`}
            onClick={() => setActiveTab('experience')}
          >
            <span className="nav-icon">💼</span>
            <span>Experience & Records</span>
          </li>
          <li
            className={`nav-item ${activeTab === 'links' ? 'active' : ''}`}
            onClick={() => setActiveTab('links')}
          >
            <span className="nav-icon">🌐</span>
            <span>Links & Compensation</span>
          </li>
          <li
            className={`nav-item ${activeTab === 'eeo' ? 'active' : ''}`}
            onClick={() => setActiveTab('eeo')}
          >
            <span className="nav-icon">⚖️</span>
            <span>Work Auth & EEO</span>
          </li>
          <li
            className={`nav-item ${activeTab === 'apikeys' ? 'active' : ''}`}
            onClick={() => setActiveTab('apikeys')}
          >
            <span className="nav-icon">🔑</span>
            <span>AI Keys & Preferences</span>
          </li>
        </ul>
        <div className="sidebar-footer">
          <p>JobFill AI v1.0.0</p>
          <p>Connected to Autofill Engine</p>
        </div>
      </aside>

      {/* Main Container */}
      <div className="main-wrapper">
        <header className="top-bar">
          <div className="top-bar-title">
            <h2>
              {activeTab === 'all' ? 'All Profile Sections & Settings' :
               activeTab === 'resume' ? 'Resume & Document Parser' :
               activeTab === 'personal' ? 'Personal & Contact Information' :
               activeTab === 'education' ? 'Education & Academic History' :
               activeTab === 'experience' ? 'Work Experience & History' :
               activeTab === 'links' ? 'Websites, Links & Compensation' :
               activeTab === 'eeo' ? 'Work Authorization & Diversity' : 'AI Models & Preferences'}
            </h2>
            <p>Everything saved here is automatically synced and used to autofill job applications.</p>
          </div>
          <div className="top-bar-actions">
            {resumeFile ? (
              <span className="status-badge ok">📄 Resume Attached</span>
            ) : (
              <span className="status-badge warn">No Resume File</span>
            )}
            {personalDetails['pf-resumelink'] && (
              <span className="status-badge ok">🔗 Drive Link Active</span>
            )}
            <button
              className="btn-primary"
              type="button"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? '⏳ Saving...' : '💾 Save Profile'}
            </button>
          </div>
        </header>

        <main className="content-body">
          {activeTab === 'all' && (
            <div>
              {renderResumeSection()}
              {renderPersonalSection()}
              {renderEducationSection()}
              {renderExperienceSection()}
              {renderLinksSection()}
              {renderEeoSection()}
              {renderApiKeysSection()}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', marginBottom: '40px' }}>
                <button
                  className="btn-primary"
                  type="button"
                  style={{ padding: '12px 24px', fontSize: '15px' }}
                  onClick={handleSave}
                  disabled={isSaving}
                >
                  {isSaving ? '⏳ Saving...' : '💾 Save All Profile Settings'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'resume' && renderResumeSection()}
          {activeTab === 'personal' && renderPersonalSection()}
          {activeTab === 'education' && renderEducationSection()}
          {activeTab === 'experience' && renderExperienceSection()}
          {activeTab === 'links' && renderLinksSection()}
          {activeTab === 'eeo' && renderEeoSection()}
          {activeTab === 'apikeys' && renderApiKeysSection()}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="toast-container">
          <div className="toast">{toast.message}</div>
        </div>
      )}
    </div>
  );
}

module.exports = OptionsApp;
