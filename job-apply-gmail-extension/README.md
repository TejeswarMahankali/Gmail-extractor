# 🚀 QuickApply for Gmail — Chrome Extension

**QuickApply for Gmail** is a Manifest V3 Chrome Extension designed to automate sending job application emails via Gmail. With a single click, it extracts the **Company Name**, **Job Role**, and **Contact Email** from any webpage or text selection, pre-fills your cover letter template, and opens Gmail Compose in your browser.

---

## 📁 Installation Guide (Chrome Unpacked Extension)

Follow these simple steps to install the extension into Google Chrome:

1. Open **Google Chrome**.
2. Navigate to `chrome://extensions/` in your address bar (or go to **Menu ➔ Extensions ➔ Manage Extensions**).
3. Enable **Developer mode** using the toggle switch in the top-right corner.
4. Click the **"Load unpacked"** button in the top-left corner.
5. Select the folder where this project is located:
   `C:\Users\Admin\.gemini\antigravity\scratch\job-apply-gmail-extension`
6. The **QuickApply for Gmail** extension icon will appear in your Chrome toolbar!

---

## 🧪 How to Test

1. Double click or open [`test_job_posting.html`](file:///C:/Users/Admin/.gemini/antigravity/scratch/job-apply-gmail-extension/test_job_posting.html) in your Chrome browser.
2. Click the **QuickApply for Gmail** extension icon in your toolbar.
3. Watch as it automatically extracts:
   - **Company:** `Coeo`
   - **Role:** `PostgreSQL DBA`
   - **Recipient Email:** `krishna.chaitanya@coeo.com`
4. Click the **"Settings"** tab in the extension to set your Name, Phone Number, and Resume link.
5. Click **"Compose in Gmail"**. A new tab will open with Gmail pre-filled with the recipient, subject line, and personalized cover email!

---

## ✨ Features

- **Automated Extraction:** Intelligent DOM parser scans page text, mailto links, and headings for emails, roles, and company names.
- **Text Selection Support:** Highlight text on any website and open QuickApply or right-click to extract from selection.
- **Editable Fields:** Review and edit the recipient address, subject line, or body before launching Gmail.
- **Customizable Templates:** Save your applicant profile and define custom application templates using dynamic tags:
  - `{company}`
  - `{role}`
  - `{recipient_name}`
  - `{applicant_name}`
  - `{applicant_phone}`
  - `{applicant_resume}`
- **Context Menu Integration:** Right-click selected job text and click *"Apply with QuickApply for Gmail"*.
