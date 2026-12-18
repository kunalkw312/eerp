const form = document.getElementById("appSettingsForm");
const appNameInput = document.getElementById("appName");
const shortNameInput = document.getElementById("shortName");
const appLinkInput = document.getElementById("appLink");
const themeColorInput = document.getElementById("themeColor");
const displayModeSelect = document.getElementById("displayMode");
const metaThemeColor = document.getElementById("metaThemeColor");
const logoInput = document.getElementById("logoInput");
const logoImg = document.getElementById("logoImg");
const logoInitials = document.getElementById("logoInitials");
const removeLogoBtn = document.getElementById("removeLogoBtn");
const statusBanner = document.getElementById("statusBanner");
const installBtn = document.getElementById("installBtn");
const installInfoToast = document.getElementById("installInfoToast");
const shareLinkInput = document.getElementById("shareLinkInput");
const copyShareLinkBtn = document.getElementById("copyShareLinkBtn");
const openShareLinkBtn = document.getElementById("openShareLinkBtn");
const toggleManifestBtn = document.getElementById("toggleManifestBtn");
const manifestPanel = document.getElementById("manifestPanel");
const manifestCode = document.getElementById("manifestCode");
const copyManifestBtn = document.getElementById("copyManifestBtn");
const downloadManifestBtn = document.getElementById("downloadManifestBtn");

let currentManifestUrl = null;
let currentLogoDataUrl = localStorage.getItem("erpAppLogo") || "";

// Update live accent color across CSS variable and browser theme meta tag
function applyAccentColor(color) {
  document.documentElement.style.setProperty("--accent", color);
  if (metaThemeColor) {
    metaThemeColor.setAttribute("content", color);
  }
}

// Update browser tab icon (favicon) dynamically
function updateFavicon(dataUrl) {
  let favicon = document.querySelector("link[rel='icon']");
  if (!favicon) {
    favicon = document.createElement("link");
    favicon.rel = "icon";
    document.head.appendChild(favicon);
  }
  favicon.href = dataUrl || "/icons/icon-192.png";
}

// Build manifest object dynamically for the current institute
function buildManifest() {
  const name = appNameInput.value.trim() || "Enterprise Resource Planning";
  const shortName = shortNameInput.value.trim() || "ERP";
  const startUrl = appLinkInput.value.trim() || "/";
  const themeColor = themeColorInput.value || "#f59e0b";
  const display = displayModeSelect.value || "standalone";

  const icons = currentLogoDataUrl
    ? [
        { src: currentLogoDataUrl, sizes: "192x192", type: "image/png" },
        { src: currentLogoDataUrl, sizes: "512x512", type: "image/png" }
      ]
    : [
        { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }
      ];

  return {
    name,
    short_name: shortName,
    description: `${name} progressive web app`,
    start_url: startUrl,
    scope: "/",
    display,
    background_color: "#000000",
    theme_color: themeColor,
    icons
  };
}

// Inject the dynamic in-memory manifest Blob URL into the document head
function applyDynamicManifest(manifest) {
  const manifestLink = document.getElementById("dynamicManifestLink");
  if (!manifestLink) return;

  if (currentManifestUrl) {
    URL.revokeObjectURL(currentManifestUrl);
  }

  const blob = new Blob([JSON.stringify(manifest, null, 2)], {
    type: "application/manifest+json"
  });
  currentManifestUrl = URL.createObjectURL(blob);
  manifestLink.setAttribute("href", currentManifestUrl);

  document.title = `${manifest.name} - App Settings`;
  updateFavicon(currentLogoDataUrl);
  refreshManifestPreview(manifest);
}

// Update the live manifest.json code panel
function refreshManifestPreview(manifest) {
  if (!manifestCode) return;
  manifestCode.textContent = JSON.stringify(
    manifest || buildManifest(),
    null,
    2
  );
  updateShareLink();
}

// Build an automatic shareable link with the institute's config in URL params
function updateShareLink() {
  if (!shareLinkInput) return;
  const base = window.location.origin + window.location.pathname;
  const params = new URLSearchParams();
  params.set("name", appNameInput.value.trim() || "Enterprise Resource Planning");
  params.set("short", shortNameInput.value.trim() || "ERP");
  params.set("url", appLinkInput.value.trim() || "/");
  params.set("theme", themeColorInput.value || "#f59e0b");
  params.set("display", displayModeSelect.value || "standalone");
  shareLinkInput.value = `${base}?${params.toString()}`;
}

// Download a duplicate manifest JSON file for the institute
function downloadDuplicateCopy(manifest) {
  const safeShortName = (manifest.short_name || "institute")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-");

  const blob = new Blob([JSON.stringify(manifest, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${safeShortName}-manifest.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Live theme color update
themeColorInput.addEventListener("input", () => {
  applyAccentColor(themeColorInput.value);
  refreshManifestPreview();
});

// Auto-update logo initials from Short Name
shortNameInput.addEventListener("input", () => {
  const val = shortNameInput.value.trim();
  logoInitials.textContent = val ? val.slice(0, 2).toUpperCase() : "ER";
  refreshManifestPreview();
});

// Keep live manifest preview synced with Name, Link, and Display Mode edits
appNameInput.addEventListener("input", () => refreshManifestPreview());
appLinkInput.addEventListener("input", () => refreshManifestPreview());
displayModeSelect.addEventListener("change", () => refreshManifestPreview());

// Toggle collapsible Manifest File panel
toggleManifestBtn.addEventListener("click", () => {
  refreshManifestPreview();
  manifestPanel.classList.toggle("hidden");
});

// Copy manifest.json using document.execCommand for broad compatibility
copyManifestBtn.addEventListener("click", () => {
  refreshManifestPreview();
  const textarea = document.createElement("textarea");
  textarea.value = manifestCode.textContent;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
    const originalText = copyManifestBtn.textContent;
    copyManifestBtn.textContent = "✅ Copied!";
    setTimeout(() => {
      copyManifestBtn.textContent = originalText;
    }, 2000);
  } catch (err) {
    // Ignore copy failure
  }
  document.body.removeChild(textarea);
});

// Download manifest.json from the preview panel
downloadManifestBtn.addEventListener("click", () => {
  downloadDuplicateCopy(buildManifest());
});

// Copy automatic institute link
copyShareLinkBtn.addEventListener("click", () => {
  updateShareLink();
  shareLinkInput.select();
  try {
    document.execCommand("copy");
    const originalText = copyShareLinkBtn.textContent;
    copyShareLinkBtn.textContent = "✅ LINK COPIED!";
    setTimeout(() => {
      copyShareLinkBtn.textContent = originalText;
    }, 2000);
  } catch (err) {
    // Ignore copy failure
  }
});

// Open the generated dynamic institute link in a new tab
openShareLinkBtn.addEventListener("click", () => {
  updateShareLink();
  window.open(shareLinkInput.value, "_blank");
});

// Upload logo -> update preview, favicon, and dynamic manifest Blob URL
logoInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    currentLogoDataUrl = reader.result;
    logoImg.src = currentLogoDataUrl;
    logoImg.classList.remove("hidden");
    logoInitials.classList.add("hidden");
    localStorage.setItem("erpAppLogo", currentLogoDataUrl);
    applyDynamicManifest(buildManifest());
  };
  reader.readAsDataURL(file);
});

// Remove logo and revert to initials & default icons
removeLogoBtn.addEventListener("click", () => {
  logoInput.value = "";
  currentLogoDataUrl = "";
  logoImg.src = "";
  logoImg.classList.add("hidden");
  logoInitials.classList.remove("hidden");
  localStorage.removeItem("erpAppLogo");
  applyDynamicManifest(buildManifest());
});

// Load saved settings OR dynamic URL parameters (URL params take priority)
window.addEventListener("DOMContentLoaded", () => {
  const saved = localStorage.getItem("erpOriginalSettings");
  if (saved) {
    try {
      const data = JSON.parse(saved);
      if (data.name) appNameInput.value = data.name;
      if (data.short_name) {
        shortNameInput.value = data.short_name;
        logoInitials.textContent = data.short_name.slice(0, 2).toUpperCase();
      }
      if (data.start_url) appLinkInput.value = data.start_url;
      if (data.theme_color) {
        themeColorInput.value = data.theme_color;
        applyAccentColor(data.theme_color);
      }
      if (data.display) displayModeSelect.value = data.display;
    } catch (err) {
      // Ignore malformed localStorage data
    }
  }

  // Override form & branding automatically when opened via an institute link
  const params = new URLSearchParams(window.location.search);
  if (params.has("name")) appNameInput.value = params.get("name");
  if (params.has("short")) {
    const s = params.get("short");
    shortNameInput.value = s;
    logoInitials.textContent = s ? s.slice(0, 2).toUpperCase() : "ER";
  }
  if (params.has("url")) appLinkInput.value = params.get("url");
  if (params.has("theme")) {
    const t = params.get("theme");
    themeColorInput.value = t;
    applyAccentColor(t);
  }
  if (params.has("display")) {
    displayModeSelect.value = params.get("display");
  }

  if (currentLogoDataUrl) {
    logoImg.src = currentLogoDataUrl;
    logoImg.classList.remove("hidden");
    logoInitials.classList.add("hidden");
  }

  applyAccentColor(themeColorInput.value);
  applyDynamicManifest(buildManifest());
  updateShareLink();
});

// Save Updates: save original locally, update dynamic manifest, download duplicate
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const manifest = buildManifest();

  // Save original copy
  localStorage.setItem("erpOriginalSettings", JSON.stringify(manifest));

  // Update live manifest, favicon & automatic share link
  applyDynamicManifest(manifest);
  updateShareLink();

  // Automatically download duplicate copy for the institute
  downloadDuplicateCopy(manifest);

  statusBanner.textContent =
    "✅ Saved locally, institute link updated & manifest downloaded!";
  statusBanner.classList.remove("hidden");
  setTimeout(() => statusBanner.classList.add("hidden"), 4500);
});

// Register Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

// Handle PWA Install button without alert()
let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
});

installBtn.addEventListener("click", async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
  } else {
    installInfoToast.textContent =
      "To install: open this app on http://localhost:8002 with your sw.js and icons folder, then click the Install icon in the browser address bar.";
    installInfoToast.classList.remove("hidden");
    setTimeout(() => installInfoToast.classList.add("hidden"), 5000);
  }
});