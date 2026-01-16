document.getElementById('pingBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;
  chrome.tabs.sendMessage(tab.id, { type: 'PING' }, (resp) => {
    const status = document.getElementById('status');
    if (chrome.runtime.lastError) {
      status.textContent = 'No content script: ' + chrome.runtime.lastError.message;
    } else if (resp && resp.type === 'PONG') {
      status.textContent = 'PONG received';
    } else {
      status.textContent = 'No response';
    }
  });
});
