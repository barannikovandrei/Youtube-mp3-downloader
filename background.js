const SERVER_URL = "http://127.0.0.1:8765";

async function checkServer() {
  try {
    const response = await fetch(`${SERVER_URL}/health`, { method: "GET" });
    if (!response.ok) return false;
    const data = await response.json();
    return data.status === "ok";
  } catch {
    return false;
  }
}

function downloadMp3(url) {
  return new Promise((resolve, reject) => {
    const downloadUrl = `${SERVER_URL}/download?url=${encodeURIComponent(url)}`;

    chrome.downloads.download({ url: downloadUrl, saveAs: false }, (downloadId) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(downloadId);
    });
  });
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action !== "download") {
    return false;
  }

  (async () => {
    try {
      const serverOnline = await checkServer();
      if (!serverOnline) {
        sendResponse({
          ok: false,
          error:
            "Serveur local indisponible. Lancez : python3 server.py",
        });
        return;
      }

      const downloadId = await downloadMp3(message.url);
      sendResponse({ ok: true, downloadId });
    } catch (error) {
      sendResponse({ ok: false, error: error.message });
    }
  })();

  return true;
});
