// Background Service Worker for QuickApply for Gmail (Reliable Database Logger)

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "QUICK_APPLY_GMAIL",
    title: "Apply with QuickApply for Gmail",
    contexts: ["selection", "page"]
  });
  console.log("QuickApply extension background worker initialized.");
});

// Listener for logging application payloads reliably into Spring Boot & Database
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "LOG_APPLICATION") {
    const payload = request.payload;
    
    fetch("http://localhost:8080/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companyName: payload.companyName || "Company",
        roleName: payload.roleName || "Job Position",
        recipientEmail: payload.recipientEmail || "",
        pageUrl: payload.pageUrl || ""
      })
    })
    .then(res => res.json())
    .then(data => {
      console.log("✅ Successfully logged application to Database:", data);
      sendResponse({ success: true, data });
    })
    .catch(err => {
      console.error("❌ Error logging to Database:", err);
      sendResponse({ success: false, error: err.message });
    });

    return true; // Keep async channel open
  }
});
