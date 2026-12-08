'use strict';

const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

document.addEventListener('DOMContentLoaded', () => {
  const API_KEY_STORAGE_KEY = 'apiKey';
  const LEADS_STORAGE_KEY = 'leads';
  const ABOUT_ME_STORAGE_KEY = 'aboutMe';
  const MAX_SCAN_SIZE = 1024;
  const THUMBNAIL_SIZE = 180;
  const JPEG_QUALITY = 0.85;
  const PRIORITY_LABELS = {
    hot: '🔥 Hot',
    warm: '☀️ Warm',
    cold: '❄️ Cold'
  };

  // Screens & Navigation
  const screens = {
    scan: document.getElementById('screen-scan'),
    review: document.getElementById('screen-review'),
    leads: document.getElementById('screen-leads'),
    detail: document.getElementById('screen-detail'),
    followup: document.getElementById('screen-followup'),
    settings: document.getElementById('screen-settings')
  };
  const navTabs = document.querySelectorAll('.nav-tab');
  const navLeadsBadge = document.getElementById('nav-leads-badge');
  const headerSettingsBtn = document.getElementById('header-settings-btn');
  const bannerSettingsBtn = document.getElementById('banner-settings-btn');
  const emptyScanBtn = document.getElementById('empty-scan-btn');

  // Scan Counters
  const statTotalLeads = document.getElementById('stat-total-leads');
  const statHotLeads = document.getElementById('stat-hot-leads');

  // API Key Status & Settings Elements
  const apiStatusDot = document.getElementById('api-status-dot');
  const apiWarningBanner = document.getElementById('api-warning-banner');
  const settingsForm = document.getElementById('settings-form');
  const apiKeyInput = document.getElementById('api-key-input');
  const toggleKeyVisibilityBtn = document.getElementById('toggle-key-visibility');
  const clearKeyBtn = document.getElementById('clear-key-btn');
  const settingsFeedback = document.getElementById('settings-feedback');

  // About Me Elements
  const aboutForm = document.getElementById('about-form');
  const aboutNameInput = document.getElementById('about-name');
  const aboutCompanyRoleInput = document.getElementById('about-company-role');
  const aboutLookingForInput = document.getElementById('about-looking-for');
  const saveAboutBtn = document.getElementById('save-about-btn');
  const aboutFeedback = document.getElementById('about-feedback');

  // Export & Danger Zone Elements
  const exportCsvBtn = document.getElementById('export-csv-btn');
  const exportVcfBtn = document.getElementById('export-vcf-btn');
  const deleteAllBtn = document.getElementById('delete-all-btn');

  // Scan Elements
  const cameraInput = document.getElementById('camera-input');
  const uploadInput = document.getElementById('upload-input');
  const scanPreviewContainer = document.getElementById('scan-preview-container');
  const scanPreviewImg = document.getElementById('scan-preview-img');
  const scanLoadingOverlay = document.getElementById('scan-loading-overlay');
  const scanStatus = document.getElementById('scan-status');

  // Review Lead Elements
  const reviewHeading = document.getElementById('review-heading');
  const reviewBackBtn = document.getElementById('review-back-btn');
  const reviewDiscardBtn = document.getElementById('review-discard-btn');
  const reviewForm = document.getElementById('review-form');
  const reviewThumbImg = document.getElementById('review-thumb-img');
  const reviewLangBadge = document.getElementById('review-lang-badge');
  const priorityPills = document.querySelectorAll('.priority-pill');
  const reviewNotes = document.getElementById('review-notes');
  const reviewFields = {
    name: document.getElementById('review-name'),
    nameArabic: document.getElementById('review-name-arabic'),
    jobTitle: document.getElementById('review-job-title'),
    company: document.getElementById('review-company'),
    email: document.getElementById('review-email'),
    phone: document.getElementById('review-phone'),
    website: document.getElementById('review-website'),
    linkedin: document.getElementById('review-linkedin'),
    address: document.getElementById('review-address'),
    language: document.getElementById('review-language')
  };

  // My Leads Elements
  const leadsControls = document.getElementById('leads-controls');
  const leadsSearchInput = document.getElementById('leads-search-input');
  const filterPills = document.querySelectorAll('.filter-pill');
  const leadsList = document.getElementById('leads-list');
  const leadsNoResults = document.getElementById('leads-no-results');
  const leadsEmptyState = document.getElementById('leads-empty-state');

  // Lead Detail Elements
  const detailBackBtn = document.getElementById('detail-back-btn');
  const detailPriorityBadge = document.getElementById('detail-priority-badge');
  const detailCard = document.getElementById('detail-card');

  // Follow-up Writer Elements
  const followupBackBtn = document.getElementById('followup-back-btn');
  const followupLeadSummary = document.getElementById('followup-lead-summary');
  const channelButtons = document.querySelectorAll('[data-channel]');
  const toneButtons = document.querySelectorAll('[data-tone]');
  const followupLoading = document.getElementById('followup-loading');
  const followupSubjectGroup = document.getElementById('followup-subject-group');
  const followupSubjectInput = document.getElementById('followup-subject');
  const followupMessageInput = document.getElementById('followup-message');
  const followupCounter = document.getElementById('followup-counter');
  const followupRegenerateBtn = document.getElementById('followup-regenerate-btn');
  const followupCopyBtn = document.getElementById('followup-copy-btn');
  const followupWhatsappBtn = document.getElementById('followup-whatsapp-btn');
  const followupEmailBtn = document.getElementById('followup-email-btn');

  // Toast & State
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  let selectedPriority = 'warm';
  let currentThumbnail = '';
  let editingLeadId = null;
  let currentFilter = 'all';
  let currentSearch = '';
  let activeFollowupLeadId = null;
  let selectedChannel = 'whatsapp';
  let selectedTone = 'friendly';

  /**
   * Show a temporary toast notification.
   * @param {string} message
   * @param {'info'|'success'|'error'} type
   */
  function showToast(message, type = 'info') {
    if (toastTimer) clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.className = 'toast';
    if (type !== 'info') toastEl.classList.add(type);
    toastEl.hidden = false;

    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3500);
  }

  /**
   * Switch the active screen and bottom navigation tab.
   * @param {'scan'|'review'|'leads'|'detail'|'settings'} screenName
   */
  function switchTab(screenName) {
    if (!screens[screenName]) return;

    Object.entries(screens).forEach(([name, el]) => {
      const isActive = name === screenName;
      el.classList.toggle('active', isActive);
      el.hidden = !isActive;
    });

    let activeNavTab = screenName;
    if (screenName === 'review') activeNavTab = editingLeadId ? 'leads' : 'scan';
    if (screenName === 'detail' || screenName === 'followup') activeNavTab = 'leads';

    navTabs.forEach((tab) => {
      const isActive = tab.dataset.tab === activeNavTab;
      tab.classList.toggle('active', isActive);
      if (isActive) {
        tab.setAttribute('aria-current', 'page');
      } else {
        tab.removeAttribute('aria-current');
      }
    });
  }

  /**
   * Read API key from localStorage.
   * @returns {string}
   */
  function getSavedApiKey() {
    return (localStorage.getItem(API_KEY_STORAGE_KEY) || '').trim();
  }

  /**
   * Update the header status dot and Scan screen warning banner.
   */
  function updateApiKeyStatus() {
    const hasKey = getSavedApiKey().length > 0;

    apiStatusDot.classList.toggle('connected', hasKey);
    apiStatusDot.classList.toggle('missing', !hasKey);
    apiStatusDot.setAttribute(
      'aria-label',
      hasKey ? 'API key saved' : 'API key not set'
    );

    apiWarningBanner.hidden = hasKey;
  }

  /**
   * Display inline feedback message in Settings.
   * @param {string} message
   * @param {boolean} isError
   */
  function showSettingsFeedback(message, isError = false) {
    settingsFeedback.textContent = message;
    settingsFeedback.classList.toggle('error', isError);
    settingsFeedback.hidden = false;
  }

  /**
   * Read leads array from localStorage.
   * @returns {Array<object>}
   */
  function getLeads() {
    try {
      const raw = localStorage.getItem(LEADS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  /**
   * Persist leads array to localStorage.
   * @param {Array<object>} leads
   */
  function saveLeads(leads) {
    localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads));
  }

  /**
   * Read About Me profile from localStorage.
   * @returns {{ name: string, companyRole: string, lookingFor: string }}
   */
  function getAboutMe() {
    try {
      const raw = localStorage.getItem(ABOUT_ME_STORAGE_KEY);
      if (!raw) return { name: '', companyRole: '', lookingFor: '' };
      const parsed = JSON.parse(raw);
      return {
        name: typeof parsed?.name === 'string' ? parsed.name : '',
        companyRole: typeof parsed?.companyRole === 'string' ? parsed.companyRole : '',
        lookingFor: typeof parsed?.lookingFor === 'string' ? parsed.lookingFor : ''
      };
    } catch {
      return { name: '', companyRole: '', lookingFor: '' };
    }
  }

  /**
   * Generate a unique lead ID.
   * @returns {string}
   */
  function generateLeadId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  /**
   * Format ISO date string for display.
   * @param {string} isoString
   * @returns {string}
   */
  function formatDate(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  /**
   * Normalize external URLs to ensure http/https protocol.
   * @param {string} value
   * @returns {string}
   */
  function normalizeUrl(value) {
    const trimmed = (value || '').trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  }

  /**
   * Update Scan screen counters and My Leads tab badge.
   */
  function updateLeadCounters() {
    const leads = getLeads();
    const total = leads.length;
    const hotCount = leads.filter((lead) => lead.tag === 'hot').length;

    statTotalLeads.textContent = String(total);
    statHotLeads.textContent = String(hotCount);

    navLeadsBadge.textContent = String(total);
    navLeadsBadge.hidden = total === 0;
  }

  /**
   * Render the My Leads list with current search & priority filter.
   */
  function renderLeadsList() {
    const allLeads = getLeads().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    updateLeadCounters();

    if (allLeads.length === 0) {
      leadsControls.hidden = true;
      leadsList.hidden = true;
      leadsNoResults.hidden = true;
      leadsEmptyState.hidden = false;
      leadsList.innerHTML = '';
      return;
    }

    leadsControls.hidden = false;
    leadsEmptyState.hidden = true;

    const query = currentSearch.trim().toLowerCase();
    const filtered = allLeads.filter((lead) => {
      if (currentFilter !== 'all' && lead.tag !== currentFilter) {
        return false;
      }
      if (!query) return true;

      const searchable = [
        lead.name,
        lead.nameArabic,
        lead.company,
        lead.jobTitle,
        lead.email,
        lead.phone,
        lead.notes
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchable.includes(query);
    });

    leadsList.innerHTML = '';

    if (filtered.length === 0) {
      leadsList.hidden = true;
      leadsNoResults.hidden = false;
      return;
    }

    leadsNoResults.hidden = true;
    leadsList.hidden = false;

    filtered.forEach((lead) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'lead-card';
      card.addEventListener('click', () => openLeadDetail(lead.id));

      const top = document.createElement('div');
      top.className = 'lead-card-top';

      const identity = document.createElement('div');
      identity.className = 'lead-card-identity';

      if (lead.thumbnail) {
        const img = document.createElement('img');
        img.className = 'lead-card-thumb';
        img.src = lead.thumbnail;
        img.alt = '';
        identity.appendChild(img);
      }

      const names = document.createElement('div');
      names.className = 'lead-card-names';

      const nameEl = document.createElement('span');
      nameEl.className = 'lead-card-name';
      nameEl.textContent = lead.name || lead.nameArabic || 'Unnamed Lead';
      names.appendChild(nameEl);

      if (lead.name && lead.nameArabic) {
        const arabicEl = document.createElement('span');
        arabicEl.className = 'lead-card-arabic';
        arabicEl.dir = 'rtl';
        arabicEl.textContent = lead.nameArabic;
        names.appendChild(arabicEl);
      }

      identity.appendChild(names);
      top.appendChild(identity);

      const tag = lead.tag || 'warm';
      const badge = document.createElement('span');
      badge.className = `priority-badge ${tag}`;
      badge.textContent = PRIORITY_LABELS[tag] || PRIORITY_LABELS.warm;
      top.appendChild(badge);

      card.appendChild(top);

      const roleParts = [lead.jobTitle, lead.company].filter(Boolean);
      if (roleParts.length > 0) {
        const roleEl = document.createElement('div');
        roleEl.className = 'lead-card-role';
        roleEl.textContent = roleParts.join(' · ');
        card.appendChild(roleEl);
      }

      if (lead.notes) {
        const noteEl = document.createElement('div');
        noteEl.className = 'lead-card-note';
        noteEl.textContent = lead.notes;
        card.appendChild(noteEl);
      }

      const footer = document.createElement('div');
      footer.className = 'lead-card-footer';
      const dateEl = document.createElement('span');
      dateEl.textContent = formatDate(lead.createdAt);
      footer.appendChild(dateEl);
      card.appendChild(footer);

      leadsList.appendChild(card);
    });
  }

  /**
   * Append a labeled detail row to the Lead Detail screen.
   * @param {HTMLElement} container
   * @param {string} label
   * @param {string} value
   * @param {{ href?: string, external?: boolean, dir?: string }} [options]
   */
  function appendDetailRow(container, label, value, options = {}) {
    if (!value) return;
    const row = document.createElement('div');
    row.className = 'detail-row';

    const labelEl = document.createElement('span');
    labelEl.className = 'detail-label';
    labelEl.textContent = label;
    row.appendChild(labelEl);

    if (options.href) {
      const link = document.createElement('a');
      link.className = 'detail-value detail-link';
      link.href = options.href;
      link.textContent = value;
      if (options.external) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      row.appendChild(link);
    } else {
      const valEl = document.createElement('span');
      valEl.className = 'detail-value';
      if (options.dir) valEl.dir = options.dir;
      valEl.textContent = value;
      row.appendChild(valEl);
    }

    container.appendChild(row);
  }

  /**
   * Open the Lead Detail screen for a specific lead ID.
   * @param {string} leadId
   */
  function openLeadDetail(leadId) {
    const lead = getLeads().find((item) => item.id === leadId);
    if (!lead) {
      showToast('Lead not found.', 'error');
      switchTab('leads');
      return;
    }

    const tag = lead.tag || 'warm';
    detailPriorityBadge.className = `priority-badge ${tag}`;
    detailPriorityBadge.textContent = PRIORITY_LABELS[tag] || PRIORITY_LABELS.warm;

    detailCard.innerHTML = '';

    // Header row
    const headerRow = document.createElement('div');
    headerRow.className = 'detail-header-row';

    if (lead.thumbnail) {
      const thumb = document.createElement('img');
      thumb.className = 'detail-thumb';
      thumb.src = lead.thumbnail;
      thumb.alt = 'Business card thumbnail';
      headerRow.appendChild(thumb);
    }

    const titleGroup = document.createElement('div');
    titleGroup.className = 'detail-title-group';

    const nameEl = document.createElement('h3');
    nameEl.className = 'detail-name';
    nameEl.textContent = lead.name || lead.nameArabic || 'Unnamed Lead';
    titleGroup.appendChild(nameEl);

    if (lead.name && lead.nameArabic) {
      const arabicEl = document.createElement('span');
      arabicEl.className = 'detail-arabic';
      arabicEl.dir = 'rtl';
      arabicEl.textContent = lead.nameArabic;
      titleGroup.appendChild(arabicEl);
    }

    const subtitleParts = [lead.jobTitle, lead.company].filter(Boolean);
    if (subtitleParts.length > 0) {
      const subEl = document.createElement('span');
      subEl.className = 'detail-subtitle';
      subEl.textContent = subtitleParts.join(' · ');
      titleGroup.appendChild(subEl);
    }

    headerRow.appendChild(titleGroup);
    detailCard.appendChild(headerRow);

    // Contact fields
    const fieldsContainer = document.createElement('div');
    fieldsContainer.className = 'detail-fields';

    appendDetailRow(fieldsContainer, 'Phone', lead.phone, {
      href: lead.phone ? `tel:${lead.phone.replace(/\s+/g, '')}` : ''
    });
    appendDetailRow(fieldsContainer, 'Email', lead.email, {
      href: lead.email ? `mailto:${lead.email}` : ''
    });
    appendDetailRow(fieldsContainer, 'Website', lead.website, {
      href: normalizeUrl(lead.website),
      external: true
    });
    appendDetailRow(fieldsContainer, 'LinkedIn', lead.linkedin, {
      href: normalizeUrl(lead.linkedin),
      external: true
    });
    appendDetailRow(fieldsContainer, 'Address', lead.address);
    appendDetailRow(fieldsContainer, 'Language', lead.language);
    appendDetailRow(fieldsContainer, 'Captured', formatDate(lead.createdAt));

    if (fieldsContainer.childElementCount > 0) {
      detailCard.appendChild(fieldsContainer);
    }

    // Meeting notes
    if (lead.notes) {
      const notesSection = document.createElement('div');
      notesSection.className = 'detail-row';

      const notesLabel = document.createElement('span');
      notesLabel.className = 'detail-label';
      notesLabel.textContent = '📍 Where we met / Notes';
      notesSection.appendChild(notesLabel);

      const notesBox = document.createElement('div');
      notesBox.className = 'detail-notes-box';
      notesBox.textContent = lead.notes;
      notesSection.appendChild(notesBox);

      detailCard.appendChild(notesSection);
    }

    // Prominent AI Follow-up button
    const followupBtn = document.createElement('button');
    followupBtn.type = 'button';
    followupBtn.className = 'btn btn-primary btn-followup';
    followupBtn.textContent = '✍️ Write AI Follow-up';
    followupBtn.addEventListener('click', () => {
      openFollowupWriter(lead);
    });
    detailCard.appendChild(followupBtn);

    // Single-contact vCard download button
    const addContactBtn = document.createElement('button');
    addContactBtn.type = 'button';
    addContactBtn.className = 'btn btn-secondary';
    addContactBtn.textContent = '📇 Add to Phone Contacts (.vcf)';
    addContactBtn.addEventListener('click', () => {
      const safeName = (lead.name || lead.nameArabic || 'lead')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'lead';
      exportLeadsAsVcf([lead], `${safeName}.vcf`);
    });
    detailCard.appendChild(addContactBtn);

    // Actions: Edit & Delete
    const actionsRow = document.createElement('div');
    actionsRow.className = 'detail-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-secondary';
    editBtn.textContent = '✏️ Edit';
    editBtn.addEventListener('click', () => {
      openReviewScreen(lead, lead.thumbnail || '', lead);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-danger';
    deleteBtn.textContent = '🗑️ Delete';
    deleteBtn.addEventListener('click', () => {
      const displayName = lead.name || lead.nameArabic || 'this lead';
      if (!window.confirm(`Delete ${displayName}? This cannot be undone.`)) {
        return;
      }
      const updated = getLeads().filter((item) => item.id !== lead.id);
      saveLeads(updated);
      renderLeadsList();
      showToast('Lead deleted.');
      switchTab('leads');
    });

    actionsRow.appendChild(editBtn);
    actionsRow.appendChild(deleteBtn);
    detailCard.appendChild(actionsRow);

    switchTab('detail');
  }

  /**
   * Load a File into an HTMLImageElement.
   * @param {File} file
   * @returns {Promise<HTMLImageElement>}
   */
  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Could not read the selected image file.'));
      };
      img.src = url;
    });
  }

  /**
   * Resize an image using an offscreen <canvas> to a maximum width/height.
   * @param {HTMLImageElement} img
   * @param {number} maxDimension
   * @param {number} quality
   * @returns {{ dataUrl: string, base64: string }}
   */
  function resizeImage(img, maxDimension, quality) {
    let { width, height } = img;
    if (width > maxDimension || height > maxDimension) {
      const scale = Math.min(maxDimension / width, maxDimension / height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const base64 = dataUrl.split(',')[1];
    return { dataUrl, base64 };
  }

  /**
   * Call Gemini REST API to extract structured business card data.
   * @param {string} base64Image
   * @param {string} apiKey
   * @returns {Promise<Record<string, string>>}
   */
  async function extractCardWithGemini(base64Image, apiKey) {
    const endpoint = `${GEMINI_API_BASE}/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const prompt = [
      'You are an expert business card OCR and lead extraction assistant.',
      'Extract all visible contact details from this business card image.',
      'Handle English, Arabic, and bilingual Arabic/English cards accurately:',
      '- Put the Latin-script name in "name" and the Arabic-script name in "nameArabic" if present.',
      '- Format phone numbers in international format (e.g. +971...) when a country code or local UAE/regional context is visible.',
      '- Set "language" to "English", "Arabic", or "Bilingual" based on the card text.',
      '- Use empty strings "" for any missing fields.',
      '- NEVER invent, guess, or fabricate any data not visible on the card.'
    ].join('\n');

    const payload = {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image
              }
            }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            name: { type: 'STRING' },
            nameArabic: { type: 'STRING' },
            jobTitle: { type: 'STRING' },
            company: { type: 'STRING' },
            email: { type: 'STRING' },
            phone: { type: 'STRING' },
            website: { type: 'STRING' },
            linkedin: { type: 'STRING' },
            address: { type: 'STRING' },
            language: { type: 'STRING' }
          },
          required: [
            'name',
            'nameArabic',
            'jobTitle',
            'company',
            'email',
            'phone',
            'website',
            'linkedin',
            'address',
            'language'
          ]
        }
      }
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const apiMsg = data?.error?.message || `Gemini API error (${response.status})`;
      throw new Error(apiMsg);
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('Gemini returned an empty response.');
    }

    return JSON.parse(rawText);
  }

  /**
   * Update live word and character counter for the follow-up message.
   */
  function updateFollowupCounter() {
    const text = followupMessageInput.value;
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;

    if (selectedChannel === 'linkedin') {
      const isOver = chars > 300;
      followupCounter.textContent = isOver
        ? `${words} words · ${chars} / 300 chars (over LinkedIn limit)`
        : `${words} words · ${chars} / 300 chars`;
      followupCounter.classList.toggle('over-limit', isOver);
    } else {
      followupCounter.textContent = `${words} words · ${chars} chars`;
      followupCounter.classList.remove('over-limit');
    }
  }

  /**
   * Call Gemini REST API to draft a personalized follow-up message.
   * @param {object} lead
   * @param {{ name: string, companyRole: string, lookingFor: string }} aboutMe
   * @param {'whatsapp'|'email'|'linkedin'} channel
   * @param {'friendly'|'professional'|'short'} tone
   * @param {string} apiKey
   * @returns {Promise<{ subject: string, message: string }>}
   */
  async function generateFollowupWithGemini(lead, aboutMe, channel, tone, apiKey) {
    const endpoint = `${GEMINI_API_BASE}/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const channelRules = {
      whatsapp: 'Channel: WhatsApp. Write a short, conversational message strictly under 60 words. Set "subject" to "".',
      email: 'Channel: Email. Write a specific, engaging "subject" line and a concise "message" body referencing where we met at GITEX.',
      linkedin: 'Channel: LinkedIn connection note. Write a message strictly under 300 characters (including spaces). Set "subject" to "".'
    };

    const prompt = [
      'You are an expert B2B networking assistant helping follow up after meeting someone at GITEX.',
      channelRules[channel],
      `Tone: ${tone}.`,
      '',
      'Lead Details:',
      `- Name: ${lead.name || lead.nameArabic || 'there'}`,
      `- Job Title: ${lead.jobTitle || 'N/A'}`,
      `- Company: ${lead.company || 'N/A'}`,
      `- Meeting Notes / Where we met: ${lead.notes || 'Met at GITEX'}`,
      '',
      'Sender ("About Me"):',
      `- My Name: ${aboutMe.name || 'N/A'}`,
      `- My Company & Role: ${aboutMe.companyRole || 'N/A'}`,
      `- What I do / Looking for: ${aboutMe.lookingFor || 'N/A'}`,
      '',
      'Return JSON with "subject" and "message". Do not invent facts not present in the details above.'
    ].join('\n');

    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            subject: { type: 'STRING' },
            message: { type: 'STRING' }
          },
          required: ['subject', 'message']
        }
      }
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const apiMsg = data?.error?.message || `Gemini API error (${response.status})`;
      throw new Error(apiMsg);
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('Gemini returned an empty response.');
    }

    return JSON.parse(rawText);
  }

  /**
   * Generate a follow-up draft for the active lead.
   */
  async function generateFollowupDraft() {
    const lead = getLeads().find((item) => item.id === activeFollowupLeadId);
    if (!lead) return;

    const apiKey = getSavedApiKey();
    if (!apiKey) {
      showToast('Please add your Gemini API key in Settings first.', 'error');
      switchTab('settings');
      apiKeyInput.focus();
      return;
    }

    followupLoading.hidden = false;
    followupRegenerateBtn.disabled = true;

    try {
      const result = await generateFollowupWithGemini(
        lead,
        getAboutMe(),
        selectedChannel,
        selectedTone,
        apiKey
      );
      followupSubjectInput.value = typeof result.subject === 'string' ? result.subject : '';
      followupMessageInput.value = typeof result.message === 'string' ? result.message : '';
      updateFollowupCounter();
    } catch (err) {
      showToast(err?.message || 'Failed to draft follow-up.', 'error');
    } finally {
      followupLoading.hidden = true;
      followupRegenerateBtn.disabled = false;
    }
  }

  /**
   * Open the Follow-up Writer screen for a lead.
   * @param {object} lead
   */
  function openFollowupWriter(lead) {
    activeFollowupLeadId = lead.id;

    const name = lead.name || lead.nameArabic || 'Lead';
    const meta = [lead.jobTitle, lead.company].filter(Boolean).join(' · ');
    followupLeadSummary.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = name;
    followupLeadSummary.appendChild(strong);
    if (meta) {
      followupLeadSummary.appendChild(document.createTextNode(` — ${meta}`));
    }

    followupSubjectGroup.hidden = selectedChannel !== 'email';
    followupSubjectInput.value = '';
    followupMessageInput.value = '';
    updateFollowupCounter();

    switchTab('followup');
    generateFollowupDraft();
  }

  /**
   * Trigger a client-side file download.
   * @param {string} filename
   * @param {string} content
   * @param {string} mimeType
   */
  function triggerFileDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  /**
   * Escape a value for CSV output.
   * @param {string} value
   * @returns {string}
   */
  function escapeCsvCell(value) {
    const str = String(value ?? '');
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  /**
   * Export all saved leads to a UTF-8 BOM CSV file.
   */
  function exportLeadsAsCsv() {
    const leads = getLeads();
    if (leads.length === 0) {
      showToast('No leads to export yet.', 'error');
      return;
    }

    const headers = [
      'Name',
      'Name (Arabic)',
      'Job Title',
      'Company',
      'Email',
      'Phone',
      'Website',
      'LinkedIn',
      'Address',
      'Language',
      'Priority',
      'Notes',
      'Captured At'
    ];

    const rows = leads.map((lead) =>
      [
        lead.name,
        lead.nameArabic,
        lead.jobTitle,
        lead.company,
        lead.email,
        lead.phone,
        lead.website,
        lead.linkedin,
        lead.address,
        lead.language,
        lead.tag,
        lead.notes,
        lead.createdAt
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    triggerFileDownload('gitex-leadedex-leads.csv', csvContent, 'text/csv;charset=utf-8;');
    showToast(`Exported ${leads.length} lead(s) to CSV.`, 'success');
  }

  /**
   * Escape special characters for vCard 3.0 values.
   * @param {string} value
   * @returns {string}
   */
  function escapeVCardValue(value) {
    return String(value ?? '')
      .replace(/\\/g, '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,');
  }

  /**
   * Build a vCard 3.0 string for one lead.
   * @param {object} lead
   * @returns {string}
   */
  function buildVCard(lead) {
    const fullName = lead.name || lead.nameArabic || 'GITEX Lead';
    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ');

    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${escapeVCardValue(fullName)}`,
      `N:${escapeVCardValue(lastName)};${escapeVCardValue(firstName)};;;`
    ];

    if (lead.company) lines.push(`ORG:${escapeVCardValue(lead.company)}`);
    if (lead.jobTitle) lines.push(`TITLE:${escapeVCardValue(lead.jobTitle)}`);
    if (lead.phone) lines.push(`TEL;TYPE=CELL:${lead.phone.trim()}`);
    if (lead.email) lines.push(`EMAIL;TYPE=INTERNET:${lead.email.trim()}`);
    if (lead.website) lines.push(`URL:${normalizeUrl(lead.website)}`);
    if (lead.address) lines.push(`ADR;TYPE=WORK:;;${escapeVCardValue(lead.address)};;;;`);

    const noteParts = [];
    if (lead.nameArabic && lead.name) noteParts.push(`Arabic Name: ${lead.nameArabic}`);
    if (lead.linkedin) noteParts.push(`LinkedIn: ${lead.linkedin}`);
    if (lead.notes) noteParts.push(lead.notes);
    if (noteParts.length > 0) {
      lines.push(`NOTE:${escapeVCardValue(noteParts.join(' | '))}`);
    }

    lines.push('END:VCARD');
    return lines.join('\r\n');
  }

  /**
   * Export one or more leads as a .vcf file.
   * @param {Array<object>} leadsToExport
   * @param {string} filename
   */
  function exportLeadsAsVcf(leadsToExport, filename = 'gitex-leadedex-contacts.vcf') {
    if (!leadsToExport || leadsToExport.length === 0) {
      showToast('No leads to export yet.', 'error');
      return;
    }

    const vcfContent = leadsToExport.map(buildVCard).join('\r\n');
    triggerFileDownload(filename, vcfContent, 'text/vcard;charset=utf-8;');
    showToast(`Downloaded ${leadsToExport.length} contact(s) (.vcf).`, 'success');
  }

  /**
   * Update active priority tag pill.
   * @param {'hot'|'warm'|'cold'} priority
   */
  function setPriority(priority) {
    selectedPriority = priority;
    priorityPills.forEach((pill) => {
      const isSelected = pill.dataset.priority === priority;
      pill.classList.toggle('active', isSelected);
      pill.setAttribute('aria-pressed', String(isSelected));
    });
  }

  /**
   * Populate and open the Review Lead screen for new or existing lead.
   * @param {Record<string, string>} extracted
   * @param {string} thumbnailDataUrl
   * @param {object|null} [existingLead]
   */
  function openReviewScreen(extracted, thumbnailDataUrl, existingLead = null) {
    editingLeadId = existingLead ? existingLead.id : null;
    currentThumbnail = thumbnailDataUrl || '';

    reviewHeading.textContent = existingLead ? 'Edit Lead' : 'Review Lead';

    Object.entries(reviewFields).forEach(([key, input]) => {
      input.value = typeof extracted[key] === 'string' ? extracted[key] : '';
    });

    if (currentThumbnail) {
      reviewThumbImg.src = currentThumbnail;
      reviewThumbImg.hidden = false;
    } else {
      reviewThumbImg.removeAttribute('src');
      reviewThumbImg.hidden = true;
    }

    reviewNotes.value = existingLead && typeof existingLead.notes === 'string' ? existingLead.notes : '';
    setPriority(existingLead && existingLead.tag ? existingLead.tag : 'warm');

    const lang = (extracted.language || '').trim();
    if (lang) {
      reviewLangBadge.textContent = lang;
      reviewLangBadge.hidden = false;
    } else {
      reviewLangBadge.hidden = true;
    }

    switchTab('review');
  }

  /**
   * Handle image file selection from camera or upload input.
   * @param {Event} event
   */
  async function handleImageSelection(event) {
    const input = event.target;
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;

    const apiKey = getSavedApiKey();
    if (!apiKey) {
      showToast('Please add your Gemini API key in Settings first.', 'error');
      switchTab('settings');
      apiKeyInput.focus();
      return;
    }

    scanStatus.hidden = true;

    try {
      const img = await loadImageFromFile(file);
      const resized = resizeImage(img, MAX_SCAN_SIZE, JPEG_QUALITY);
      const thumbnail = resizeImage(img, THUMBNAIL_SIZE, 0.8);

      scanPreviewImg.src = resized.dataUrl;
      scanPreviewContainer.hidden = false;
      scanLoadingOverlay.hidden = false;

      const extracted = await extractCardWithGemini(resized.base64, apiKey);

      scanLoadingOverlay.hidden = true;
      scanPreviewContainer.hidden = true;
      openReviewScreen(extracted, thumbnail.dataUrl, null);
    } catch (err) {
      scanLoadingOverlay.hidden = true;
      const message = err?.message || 'Failed to read business card.';
      scanStatus.textContent = message;
      scanStatus.hidden = false;
      showToast(message, 'error');
    }
  }

  // Navigation events
  navTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      switchTab(tab.dataset.tab);
    });
  });

  headerSettingsBtn.addEventListener('click', () => switchTab('settings'));
  bannerSettingsBtn.addEventListener('click', () => switchTab('settings'));
  emptyScanBtn.addEventListener('click', () => switchTab('scan'));
  detailBackBtn.addEventListener('click', () => switchTab('leads'));
  followupBackBtn.addEventListener('click', () => {
    if (activeFollowupLeadId) {
      openLeadDetail(activeFollowupLeadId);
    } else {
      switchTab('leads');
    }
  });

  // Follow-up Writer controls
  channelButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedChannel = btn.dataset.channel;
      channelButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
      followupSubjectGroup.hidden = selectedChannel !== 'email';
      updateFollowupCounter();
    });
  });

  toneButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedTone = btn.dataset.tone;
      toneButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
    });
  });

  followupMessageInput.addEventListener('input', updateFollowupCounter);
  followupRegenerateBtn.addEventListener('click', generateFollowupDraft);

  followupCopyBtn.addEventListener('click', async () => {
    const subject = !followupSubjectGroup.hidden ? followupSubjectInput.value.trim() : '';
    const message = followupMessageInput.value.trim();
    const fullText = subject ? `Subject: ${subject}\n\n${message}` : message;

    if (!fullText) {
      showToast('Nothing to copy yet.', 'error');
      return;
    }

    try {
      await navigator.clipboard.writeText(fullText);
      showToast('Copied to clipboard!', 'success');
    } catch {
      showToast('Could not access clipboard.', 'error');
    }
  });

  followupWhatsappBtn.addEventListener('click', () => {
    const lead = getLeads().find((item) => item.id === activeFollowupLeadId);
    const sanitizedPhone = (lead?.phone || '').replace(/[^\d]/g, '');
    const message = followupMessageInput.value.trim();
    const url = `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  followupEmailBtn.addEventListener('click', () => {
    const lead = getLeads().find((item) => item.id === activeFollowupLeadId);
    const email = (lead?.email || '').trim();
    const subject = followupSubjectInput.value.trim();
    const body = followupMessageInput.value.trim();
    const mailtoUrl = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  });

  reviewBackBtn.addEventListener('click', () => {
    if (editingLeadId) {
      openLeadDetail(editingLeadId);
    } else {
      switchTab('scan');
    }
  });

  reviewDiscardBtn.addEventListener('click', () => {
    const wasEditing = editingLeadId;
    editingLeadId = null;
    currentThumbnail = '';
    reviewForm.reset();
    if (wasEditing) {
      openLeadDetail(wasEditing);
    } else {
      switchTab('scan');
    }
  });

  // Priority pill selection
  priorityPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      setPriority(pill.dataset.priority);
    });
  });

  // Review form submit: save or update lead in localStorage
  reviewForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const now = new Date().toISOString();
    const leads = getLeads();
    const fieldsData = {};
    Object.entries(reviewFields).forEach(([key, input]) => {
      fieldsData[key] = input.value.trim();
    });

    if (editingLeadId) {
      const idx = leads.findIndex((item) => item.id === editingLeadId);
      if (idx !== -1) {
        leads[idx] = {
          ...leads[idx],
          ...fieldsData,
          notes: reviewNotes.value.trim(),
          tag: selectedPriority,
          thumbnail: currentThumbnail || leads[idx].thumbnail || '',
          updatedAt: now
        };
        saveLeads(leads);
        const updatedId = editingLeadId;
        editingLeadId = null;
        currentThumbnail = '';
        renderLeadsList();
        showToast('Lead updated!', 'success');
        openLeadDetail(updatedId);
        return;
      }
    }

    const newLead = {
      id: generateLeadId(),
      createdAt: now,
      updatedAt: now,
      ...fieldsData,
      notes: reviewNotes.value.trim(),
      tag: selectedPriority,
      thumbnail: currentThumbnail
    };

    leads.push(newLead);
    saveLeads(leads);

    editingLeadId = null;
    currentThumbnail = '';
    reviewForm.reset();
    renderLeadsList();
    showToast('Lead saved!', 'success');
    switchTab('leads');
  });

  // My Leads search & filter events
  leadsSearchInput.addEventListener('input', (event) => {
    currentSearch = event.target.value;
    renderLeadsList();
  });

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      currentFilter = pill.dataset.filter;
      filterPills.forEach((btn) => {
        const isActive = btn === pill;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
      renderLeadsList();
    });
  });

  // Settings: show/hide password toggle
  toggleKeyVisibilityBtn.addEventListener('click', () => {
    const isPassword = apiKeyInput.type === 'password';
    apiKeyInput.type = isPassword ? 'text' : 'password';
    toggleKeyVisibilityBtn.textContent = isPassword ? 'Hide' : 'Show';
    toggleKeyVisibilityBtn.setAttribute('aria-pressed', String(isPassword));
    toggleKeyVisibilityBtn.setAttribute(
      'aria-label',
      isPassword ? 'Hide API key' : 'Show API key'
    );
  });

  // Settings: save API key
  settingsForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const key = apiKeyInput.value.trim();

    if (!key) {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
      updateApiKeyStatus();
      showSettingsFeedback('Please enter a valid Gemini API key.', true);
      return;
    }

    localStorage.setItem(API_KEY_STORAGE_KEY, key);
    updateApiKeyStatus();
    showSettingsFeedback('API key saved to this device.');
  });

  // Settings: clear API key
  clearKeyBtn.addEventListener('click', () => {
    apiKeyInput.value = '';
    localStorage.removeItem(API_KEY_STORAGE_KEY);
    updateApiKeyStatus();
    showSettingsFeedback('API key removed from this device.');
  });

  // Settings: save About Me
  function saveAboutMeFromForm() {
    const aboutMe = {
      name: aboutNameInput.value.trim(),
      companyRole: aboutCompanyRoleInput.value.trim(),
      lookingFor: aboutLookingForInput.value.trim()
    };
    localStorage.setItem(ABOUT_ME_STORAGE_KEY, JSON.stringify(aboutMe));
    aboutFeedback.textContent = 'About Me profile saved.';
    aboutFeedback.hidden = false;
    showToast('About Me saved!', 'success');
  }

  saveAboutBtn.addEventListener('click', saveAboutMeFromForm);
  aboutForm.addEventListener('submit', (event) => {
    event.preventDefault();
    saveAboutMeFromForm();
  });

  // Settings: Export & Delete All Data
  exportCsvBtn.addEventListener('click', exportLeadsAsCsv);
  exportVcfBtn.addEventListener('click', () => exportLeadsAsVcf(getLeads()));

  deleteAllBtn.addEventListener('click', () => {
    if (!window.confirm('Delete ALL saved leads, About Me profile, and Gemini API key? This cannot be undone.')) {
      return;
    }
    localStorage.clear();
    apiKeyInput.value = '';
    aboutNameInput.value = '';
    aboutCompanyRoleInput.value = '';
    aboutLookingForInput.value = '';
    settingsFeedback.hidden = true;
    aboutFeedback.hidden = true;
    updateApiKeyStatus();
    renderLeadsList();
    showToast('All local data deleted.');
  });

  // Scan inputs
  cameraInput.addEventListener('change', handleImageSelection);
  uploadInput.addEventListener('change', handleImageSelection);

  // Initialize state on load
  apiKeyInput.value = getSavedApiKey();
  const savedAboutMe = getAboutMe();
  aboutNameInput.value = savedAboutMe.name;
  aboutCompanyRoleInput.value = savedAboutMe.companyRole;
  aboutLookingForInput.value = savedAboutMe.lookingFor;
  updateApiKeyStatus();
  renderLeadsList();
  switchTab('scan');
});

// Stage 6: register the offline Service Worker (PWA) + "new version available" banner
if ('serviceWorker' in navigator) {
  let updateBanner = null;
  let reloading = false;

  function showUpdateBanner(waitingWorker) {
    if (updateBanner) return;
    updateBanner = document.createElement('div');
    updateBanner.className = 'update-banner';
    updateBanner.setAttribute('role', 'status');
    updateBanner.innerHTML =
      '<span class="update-banner-text">✨ A new version is available</span>' +
      '<button type="button" class="update-banner-btn">Refresh</button>';
    updateBanner.querySelector('button').addEventListener('click', (event) => {
      event.currentTarget.disabled = true;
      event.currentTarget.textContent = 'Updating…';
      // Tell the waiting service worker to take over; 'controllerchange' then reloads the page
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    });
    document.body.appendChild(updateBanner);
  }

  function watchForUpdates(reg) {
    // A new version finished downloading on a previous visit and is waiting
    if (reg.waiting && navigator.serviceWorker.controller) {
      showUpdateBanner(reg.waiting);
    }
    // A new version starts downloading while the app is open
    reg.addEventListener('updatefound', () => {
      const newWorker = reg.installing;
      if (!newWorker) return;
      newWorker.addEventListener('statechange', () => {
        // Only prompt if an older version is running (not on the very first install)
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          showUpdateBanner(newWorker);
        }
      });
    });
    // Home-screen apps can stay suspended for days: check for updates whenever the app comes back
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }

  // When the new service worker takes control, reload once to load the new version
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!updateBanner || reloading) return;
    reloading = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('sw.js')
      .then((reg) => {
        console.log('Service Worker registered:', reg.scope);
        watchForUpdates(reg);
      })
      .catch((err) => console.warn('Service Worker registration failed:', err));
  });
}
