const urlInput = document.getElementById("url-input");
const useTabBtn = document.getElementById("use-tab-btn");
const downloadBtn = document.getElementById("download-btn");
const statusEl = document.getElementById("status");

const YOUTUBE_REGEX =
  /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\/)[\w-]+/i;

function setStatus(message, type = "") {
  statusEl.textContent = message;
  statusEl.className = type ? `status ${type}` : "status";
}

function isValidYoutubeUrl(url) {
  return YOUTUBE_REGEX.test(url.trim());
}

async function getActiveTabUrl() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab?.url ?? "";
}

useTabBtn.addEventListener("click", async () => {
  const tabUrl = await getActiveTabUrl();

  if (!isValidYoutubeUrl(tabUrl)) {
    setStatus("L'onglet actuel n'est pas une vidéo YouTube.", "error");
    return;
  }

  urlInput.value = tabUrl;
  setStatus("URL récupérée depuis l'onglet actuel.", "success");
});

downloadBtn.addEventListener("click", async () => {
  const url = urlInput.value.trim();

  if (!isValidYoutubeUrl(url)) {
    setStatus("Veuillez entrer une URL YouTube valide.", "error");
    return;
  }

  downloadBtn.disabled = true;
  useTabBtn.disabled = true;
  setStatus("Téléchargement en cours…", "loading");

  chrome.runtime.sendMessage({ action: "download", url }, (response) => {
    downloadBtn.disabled = false;
    useTabBtn.disabled = false;

    if (chrome.runtime.lastError) {
      setStatus(chrome.runtime.lastError.message, "error");
      return;
    }

    if (!response?.ok) {
      setStatus(response?.error ?? "Erreur inconnue.", "error");
      return;
    }

    setStatus("MP3 téléchargé avec succès !", "success");
  });
});

(async () => {
  const tabUrl = await getActiveTabUrl();
  if (isValidYoutubeUrl(tabUrl)) {
    urlInput.value = tabUrl;
  }
})();
