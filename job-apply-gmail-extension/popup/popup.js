// QuickApply for Gmail - Extension Popup Controller (Auth Gateway + Full Dashboard)

document.addEventListener('DOMContentLoaded', async () => {
  // Navigation Tabs & Views
  const navTabsContainer = document.getElementById('nav-tabs-container');
  const tabApplyBtn = document.getElementById('tab-apply-btn');
  const tabSettingsBtn = document.getElementById('tab-settings-btn');
  const tabHistoryBtn = document.getElementById('tab-history-btn');
  const btnLogout = document.getElementById('btn-logout');

  const viewAuth = document.getElementById('view-auth');
  const viewApply = document.getElementById('view-apply');
  const viewSettings = document.getElementById('view-settings');
  const viewHistory = document.getElementById('view-history');

  // Auth Gateway Controls
  const toggleCreateBtn = document.getElementById('toggle-create-btn');
  const toggleLoginBtn = document.getElementById('toggle-login-btn');
  const authNameGroup = document.getElementById('auth-name-group');
  const authConfirmGroup = document.getElementById('auth-confirm-group');
  const authName = document.getElementById('auth-name');
  const authEmail = document.getElementById('auth-email');
  const authPassword = document.getElementById('auth-password');
  const authConfirmPassword = document.getElementById('auth-confirm-password');
  const btnAuthSubmit = document.getElementById('btn-auth-submit');
  const authSubmitText = document.getElementById('auth-submit-text');

  // Apply & Settings Controls
  const alreadyAppliedBanner = document.getElementById('already-applied-banner');
  const alreadyAppliedDate = document.getElementById('already-applied-date');

  const badgeCompany = document.getElementById('extracted-company-badge');
  const badgeRole = document.getElementById('extracted-role-badge');

  const inputRecipient = document.getElementById('input-recipient');
  const inputCompany = document.getElementById('input-company');
  const inputRole = document.getElementById('input-role');
  const inputSubject = document.getElementById('input-subject');
  const inputBody = document.getElementById('input-body');
  const btnRescan = document.getElementById('btn-rescan');
  const btnComposeGmail = document.getElementById('btn-compose-gmail');
  const btnComposeText = document.getElementById('btn-compose-text');

  const settingName = document.getElementById('setting-name');
  const settingResume = document.getElementById('setting-resume');
  const settingTemplate = document.getElementById('setting-template');
  const btnSaveSettings = document.getElementById('btn-save-settings');

  const btnClearHistory = document.getElementById('btn-clear-history');
  const historyListContainer = document.getElementById('history-list-container');
  const toast = document.getElementById('toast-notification');

  const BACKEND_URL = 'http://localhost:8080/api';

  let authMode = 'create'; // 'create' or 'login'
  let sessionState = {
    isLoggedIn: false,
    email: '',
    name: 'Tejeswar Mahankali',
    token: ''
  };

  let userProfile = {
    resume: '',
    template: getDefaultTemplate()
  };

  let appliedJobs = [];

  // Initialize App State
  await loadAppState();

  // Auth Toggle Listeners
  toggleCreateBtn.addEventListener('click', () => setAuthMode('create'));
  toggleLoginBtn.addEventListener('click', () => setAuthMode('login'));
  btnAuthSubmit.addEventListener('click', handleAuthSubmit);
  btnLogout.addEventListener('click', handleLogout);

  // Tab Switchers
  tabApplyBtn.addEventListener('click', () => switchDashboardTab('apply'));
  tabSettingsBtn.addEventListener('click', () => switchDashboardTab('settings'));
  tabHistoryBtn.addEventListener('click', () => {
    switchDashboardTab('history');
    renderHistoryList();
  });

  // Apply Form Inputs
  inputCompany.addEventListener('input', () => {
    updateGeneratedEmail();
    checkIfAlreadyApplied();
  });
  inputRole.addEventListener('input', () => {
    updateGeneratedEmail();
    checkIfAlreadyApplied();
  });
  inputRecipient.addEventListener('input', () => {
    updateGeneratedEmail();
    checkIfAlreadyApplied();
  });

  btnRescan.addEventListener('click', triggerFreshExtraction);
  btnSaveSettings.addEventListener('click', saveUserSettings);
  btnClearHistory.addEventListener('click', clearApplicationHistory);

  btnComposeGmail.addEventListener('click', () => {
    const to = inputRecipient.value.trim();
    const subject = inputSubject.value.trim();
    const body = inputBody.value;
    const company = inputCompany.value.trim() || 'Company';
    const role = inputRole.value.trim() || 'Job Position';

    // 1. Save locally to storage history
    saveAppliedJobToLocalStorage(company, role, to);

    // 2. Send payload to background worker for Spring Boot server logging
    chrome.runtime.sendMessage({
      action: 'LOG_APPLICATION',
      payload: {
        companyName: company,
        roleName: role,
        recipientEmail: to,
        pageUrl: window.location.href
      }
    });

    showToast('Saved to Application History!');

    // 3. Launch Gmail Compose in Chrome
    const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    chrome.tabs.create({ url: gmailUrl });
  });

  function setAuthMode(mode) {
    authMode = mode;
    if (mode === 'create') {
      toggleCreateBtn.classList.add('active');
      toggleLoginBtn.classList.remove('active');
      authNameGroup.style.display = 'flex';
      authConfirmGroup.style.display = 'flex';
      authSubmitText.textContent = 'Create Account';
    } else {
      toggleLoginBtn.classList.add('active');
      toggleCreateBtn.classList.remove('active');
      authNameGroup.style.display = 'none';
      authConfirmGroup.style.display = 'none';
      authSubmitText.textContent = 'Login to QuickApply';
    }
  }

  async function handleAuthSubmit() {
    const email = authEmail.value.trim();
    const password = authPassword.value;
    const confirmPassword = authConfirmPassword.value;
    const name = authName.value.trim() || 'Tejeswar Mahankali';

    if (!email || !password) {
      showToast('Please enter both Email and Password.', true);
      return;
    }

    if (authMode === 'create') {
      if (password !== confirmPassword) {
        showToast('Passwords do not match! Check re-typed password.', true);
        return;
      }
    }

    try {
      const endpoint = authMode === 'create' ? `${BACKEND_URL}/auth/register` : `${BACKEND_URL}/auth/login`;
      const payload = authMode === 'create' ? {
        email: email,
        password: password,
        fullName: name
      } : {
        email: email,
        password: password
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (response.ok && data.token) {
        sessionState.token = data.token;
      }
    } catch (e) {
      console.log('Backend offline, proceeding with local auth session.', e);
    }

    sessionState.isLoggedIn = true;
    sessionState.email = email;
    sessionState.name = name;

    chrome.storage.local.set({
      isLoggedIn: true,
      applicantEmail: sessionState.email,
      applicantName: sessionState.name,
      authToken: sessionState.token
    }, () => {
      settingName.value = sessionState.name;
      showToast(authMode === 'create' ? 'Account created successfully!' : 'Logged in successfully!');
      renderAppState();
    });
  }

  function handleLogout() {
    sessionState.isLoggedIn = false;
    sessionState.email = '';
    sessionState.token = '';

    chrome.storage.local.set({ isLoggedIn: false, authToken: '' }, () => {
      showToast('Logged out.');
      renderAppState();
    });
  }

  function renderAppState() {
    if (sessionState.isLoggedIn) {
      navTabsContainer.classList.remove('hidden');
      viewAuth.classList.remove('active');
      switchDashboardTab('apply');
      triggerFreshExtraction();
    } else {
      navTabsContainer.classList.add('hidden');
      viewApply.classList.remove('active');
      viewSettings.classList.remove('active');
      viewHistory.classList.remove('active');
      viewAuth.classList.add('active');
    }
  }

  function switchDashboardTab(tabName) {
    tabApplyBtn.classList.remove('active');
    tabSettingsBtn.classList.remove('active');
    tabHistoryBtn.classList.remove('active');

    viewApply.classList.remove('active');
    viewSettings.classList.remove('active');
    viewHistory.classList.remove('active');

    if (tabName === 'apply') {
      tabApplyBtn.classList.add('active');
      viewApply.classList.add('active');
    } else if (tabName === 'settings') {
      tabSettingsBtn.classList.add('active');
      viewSettings.classList.add('active');
    } else if (tabName === 'history') {
      tabHistoryBtn.classList.add('active');
      viewHistory.classList.add('active');
    }
  }

  function saveAppliedJobToLocalStorage(company, role, recipientEmail) {
    const newEntry = {
      id: Date.now(),
      companyName: company,
      roleName: role,
      recipientEmail: recipientEmail,
      appliedAt: new Date().toISOString(),
      status: 'APPLIED'
    };

    appliedJobs.unshift(newEntry);
    chrome.storage.local.set({ appliedJobs: appliedJobs }, () => {
      checkIfAlreadyApplied();
    });
  }

  function checkIfAlreadyApplied() {
    const company = inputCompany.value.trim().toLowerCase();
    const role = inputRole.value.trim().toLowerCase();
    const email = inputRecipient.value.trim().toLowerCase();

    if (!company && !email) {
      alreadyAppliedBanner.classList.add('hidden');
      resetApplyButton();
      return;
    }

    const existingRecord = appliedJobs.find(item => {
      const cMatch = company && item.companyName && item.companyName.toLowerCase() === company;
      const rMatch = role && item.roleName && item.roleName.toLowerCase() === role;
      const eMatch = email && item.recipientEmail && item.recipientEmail.toLowerCase() === email;
      return (cMatch && rMatch) || (eMatch && eMatch.length > 5);
    });

    if (existingRecord) {
      alreadyAppliedBanner.classList.remove('hidden');
      alreadyAppliedDate.textContent = formatDate(existingRecord.appliedAt);

      btnComposeText.textContent = '⚠️ Already Applied (Click to re-send)';
      btnComposeGmail.classList.add('btn-warning');
    } else {
      alreadyAppliedBanner.classList.add('hidden');
      resetApplyButton();
    }
  }

  function resetApplyButton() {
    btnComposeText.textContent = 'Compose in Gmail & Save';
    btnComposeGmail.classList.remove('btn-warning');
  }

  function renderHistoryList() {
    if (!appliedJobs || appliedJobs.length === 0) {
      historyListContainer.innerHTML = '<div class="empty-history">No job applications logged yet. Click "Compose in Gmail & Save" on a job post!</div>';
      return;
    }

    historyListContainer.innerHTML = appliedJobs.map(app => `
      <div class="history-card">
        <div class="history-card-header">
          <span class="history-company">${escapeHtml(app.companyName || 'Company')}</span>
          <span class="history-status">${escapeHtml(app.status || 'APPLIED')}</span>
        </div>
        <div class="history-role">${escapeHtml(app.roleName || 'Position')}</div>
        <div class="history-email">✉️ ${escapeHtml(app.recipientEmail || '')}</div>
        <div class="history-date">📅 ${formatDate(app.appliedAt)}</div>
      </div>
    `).join('');
  }

  function clearApplicationHistory() {
    if (confirm('Are you sure you want to clear your application history?')) {
      appliedJobs = [];
      chrome.storage.local.set({ appliedJobs: [] }, () => {
        renderHistoryList();
        checkIfAlreadyApplied();
        showToast('History cleared!');
      });
    }
  }

  function loadAppState() {
    return new Promise((resolve) => {
      chrome.storage.local.get(['isLoggedIn', 'applicantEmail', 'applicantName', 'applicantResume', 'emailTemplate', 'appliedJobs', 'authToken'], (items) => {
        sessionState.isLoggedIn = !!items.isLoggedIn;
        sessionState.email = items.applicantEmail || '';
        sessionState.name = items.applicantName || 'Tejeswar Mahankali';
        sessionState.token = items.authToken || '';

        userProfile.resume = items.applicantResume || '';
        userProfile.template = items.emailTemplate || getDefaultTemplate();
        appliedJobs = items.appliedJobs || [];

        authEmail.value = sessionState.email;
        authName.value = sessionState.name;
        settingName.value = sessionState.name;
        settingResume.value = userProfile.resume;
        settingTemplate.value = userProfile.template;

        renderAppState();
        resolve();
      });
    });
  }

  function saveUserSettings() {
    sessionState.name = settingName.value.trim() || 'Tejeswar Mahankali';
    userProfile.resume = settingResume.value.trim();
    userProfile.template = settingTemplate.value.trim() || getDefaultTemplate();

    chrome.storage.local.set({
      applicantName: sessionState.name,
      applicantResume: userProfile.resume,
      emailTemplate: userProfile.template
    }, () => {
      showToast('Settings saved successfully!');
      updateGeneratedEmail();
    });
  }

  function triggerFreshExtraction() {
    badgeCompany.textContent = 'Scanning...';
    badgeRole.textContent = 'Scanning...';

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || tabs.length === 0) return;
      const activeTab = tabs[0];

      chrome.scripting.executeScript({
        target: { tabId: activeTab.id },
        func: extractCurrentDOMData
      }, (results) => {
        if (results && results[0] && results[0].result) {
          applyExtractedData(results[0].result);
        }
      });
    });
  }

  function extractCurrentDOMData() {
    const selectedText = window.getSelection() ? window.getSelection().toString().trim() : '';

    let activeContainerText = '';
    if (selectedText.length > 15) {
      activeContainerText = selectedText;
    } else {
      const posts = Array.from(document.querySelectorAll(
        '.feed-shared-update-v2, .job-details-jobs-unified-top-card, .jobs-search__job-details, div[data-urn], .occludable-update'
      ));

      if (posts.length > 0) {
        const viewportCenter = window.innerHeight / 2;
        let closestPost = null;
        let minDistance = Infinity;

        for (let post of posts) {
          const rect = post.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            const postCenter = rect.top + (rect.height / 2);
            const distance = Math.abs(postCenter - viewportCenter);
            if (distance < minDistance) {
              minDistance = distance;
              closestPost = post;
            }
          }
        }
        if (closestPost) activeContainerText = closestPost.innerText;
      }
    }

    const fullText = document.body ? document.body.innerText : '';
    const searchSource = activeContainerText && activeContainerText.length > 20 ? activeContainerText : fullText;

    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
    const matches = searchSource.match(emailRegex) || fullText.match(emailRegex) || [];
    const emails = [...new Set(matches)].filter(e => {
      const l = e.toLowerCase();
      return !l.endsWith('.png') && !l.endsWith('.jpg') && !l.endsWith('.svg');
    });
    let primaryEmail = emails.length > 0 ? emails[0] : '';

    let role = '';
    const linkedinRole = document.querySelector('.job-details-jobs-unified-top-card__job-title, .jobs-unified-top-card__job-title, h1.job-details-jobs-unified-top-card__job-title');
    if (linkedinRole && linkedinRole.innerText) role = linkedinRole.innerText.trim();

    if (!role) {
      const rolePatterns = [
        /(?:WE['’]?RE\s+)?HIRING\s*\|\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i,
        /Post\s*:\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i,
        /Job\s*Role\s*:\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i,
        /Role\s*:\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i,
        /Position\s*:\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i,
        /Profile\s*:\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i
      ];

      for (let pattern of rolePatterns) {
        const match = searchSource.match(pattern);
        if (match && match[1]) {
          role = match[1].split('\n')[0].replace(/^(experienced|proactive|senior|junior|lead)\s+/i, '').trim();
          break;
        }
      }
    }

    let company = '';
    const linkedinCompany = document.querySelector('.job-details-jobs-unified-top-card__company-name, .jobs-unified-top-card__company-name, .jobs-unified-top-card__subtitle-primary-grouping a');
    if (linkedinCompany && linkedinCompany.innerText) company = linkedinCompany.innerText.trim();

    if (!company && primaryEmail) {
      const domain = primaryEmail.split('@')[1];
      if (domain) {
        let mainDom = domain.split('.')[0];
        const generic = ['gmail', 'yahoo', 'hotmail', 'outlook', 'protonmail', 'icloud'];
        if (!generic.includes(mainDom.toLowerCase())) {
          company = mainDom.charAt(0).toUpperCase() + mainDom.slice(1);
        }
      }
    }

    return {
      company: company || 'Company',
      role: role || 'Job Position',
      primaryEmail: primaryEmail || ''
    };
  }

  function applyExtractedData(data) {
    const company = data.company || '';
    const role = data.role || '';
    const recipient = data.primaryEmail || '';

    badgeCompany.textContent = company || 'Unknown';
    badgeRole.textContent = role || 'Unknown';

    inputRecipient.value = recipient;
    inputCompany.value = company;
    inputRole.value = role;

    updateGeneratedEmail();
    checkIfAlreadyApplied();
  }

  function updateGeneratedEmail() {
    const company = inputCompany.value.trim() || 'Company';
    const role = inputRole.value.trim() || 'Job Position';
    const recipient = inputRecipient.value.trim();

    inputSubject.value = `Application for ${role} - ${sessionState.name}`;

    let body = userProfile.template
      .replace(/\{company\}/gi, company)
      .replace(/\{role\}/gi, role)
      .replace(/\{applicant_name\}/gi, sessionState.name)
      .replace(/\{recipient_name\}/gi, getRecipientFirstName(recipient));

    inputBody.value = body;
  }

  function getRecipientFirstName(email) {
    if (!email || !email.includes('@')) return 'Hiring Team';
    const namePart = email.split('@')[0];
    const cleanName = namePart.split('.')[0].replace(/[^a-zA-Z]/g, '');
    if (cleanName.length > 1) {
      return cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
    }
    return 'Hiring Team';
  }

  function getDefaultTemplate() {
    return `Dear Hiring team,

I hope you are doing well.

I am writing to apply for the {role} position at {company}. I am a 2025 B.Tech (Information Technology) graduate with 10 months of experience at Accenture, including a Java-focused internship and full-time experience in enterprise applications.

I have hands-on experience with Java, Spring Boot, REST APIs, MySQL, Git, and have built full-stack projects such as an AI-Powered Email Reply Generator. I am eager to contribute, learn, and grow in a challenging backend development environment.

Please find my resume attached for your consideration. I would be grateful for the opportunity to discuss my application further.

Thank you for your time and consideration.

Best regards,
{applicant_name}`;
  }

  function formatDate(dateString) {
    if (!dateString) return 'Recent';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return dateString;
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function(m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
    });
  }

  function showToast(message, isError = false) {
    toast.textContent = message;
    if (isError) {
      toast.classList.add('error-toast');
    } else {
      toast.classList.remove('error-toast');
    }
    toast.classList.remove('hidden');
    setTimeout(() => {
      toast.classList.add('hidden');
    }, 2800);
  }
});
