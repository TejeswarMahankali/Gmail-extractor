// Content Script: Viewport-Aware LinkedIn Scraper
(function () {
  function extractJobDetails() {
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

        if (closestPost) {
          activeContainerText = closestPost.innerText;
        }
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
    if (!primaryEmail) {
      const mailto = document.querySelector('a[href^="mailto:"]');
      if (mailto) primaryEmail = mailto.href.replace('mailto:', '').split('?')[0].trim();
    }

    let role = '';
    const linkedinRole = document.querySelector('.job-details-jobs-unified-top-card__job-title, .jobs-unified-top-card__job-title, h1.job-details-jobs-unified-top-card__job-title');
    if (linkedinRole && linkedinRole.innerText) {
      role = linkedinRole.innerText.trim();
    }

    if (!role) {
      const rolePatterns = [
        /(?:WE['’]?RE\s+)?HIRING\s*\|\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i,
        /Post\s*:\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i,
        /Job\s*Role\s*:\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i,
        /Role\s*:\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i,
        /Position\s*:\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i,
        /Profile\s*:\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i,
        /Hiring\s*(?:for)?\s*:\s*([a-zA-Z0-9\s&/#+\.\-]{3,45})/i,
        /looking for (?:an?|a)?\s*(?:experienced|proactive|senior|junior|lead)?\s*([a-zA-Z0-9\s&/#+\.\-]{3,45}?)\s+to join/i
      ];

      for (let pattern of rolePatterns) {
        const match = searchSource.match(pattern);
        if (match && match[1]) {
          role = match[1].split('\n')[0].replace(/^(experienced|proactive|senior|junior|lead)\s+/i, '').trim();
          break;
        }
      }
    }

    if (!role) {
      const h1 = document.querySelector('h1');
      if (h1 && h1.innerText && h1.innerText.length < 60) role = h1.innerText.trim();
    }

    let company = '';
    const linkedinCompany = document.querySelector('.job-details-jobs-unified-top-card__company-name, .jobs-unified-top-card__company-name, .jobs-unified-top-card__subtitle-primary-grouping a');
    if (linkedinCompany && linkedinCompany.innerText) {
      company = linkedinCompany.innerText.trim();
    }

    if (!company) {
      const companyPatterns = [
        /at\s+([A-Z][a-zA-Z0-9\s&]{1,25})/i,
        /([A-Z][a-zA-Z0-9\s&]{1,25})\s+is hiring/i,
        /([A-Z][a-zA-Z0-9\s&]{1,25})\s+is looking for/i,
        /join our team at\s+([A-Z][a-zA-Z0-9\s&]{1,25})/i
      ];

      for (let pattern of companyPatterns) {
        const match = searchSource.match(pattern);
        if (match && match[1]) {
          company = match[1].trim();
          break;
        }
      }
    }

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
      success: true,
      primaryEmail: primaryEmail,
      allEmails: emails,
      company: company || 'Company',
      role: role || 'Job Position',
      selectedText: selectedText,
      pageTitle: document.title || '',
      pageUrl: window.location.href || ''
    };
  }

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'EXTRACT_JOB_DATA') {
      const details = extractJobDetails();
      sendResponse(details);
    }
    return true;
  });
})();
