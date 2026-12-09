const methodSelect = document.getElementById('methodSelect');
const urlInput = document.getElementById('urlInput');
const headersInput = document.getElementById('headersInput');
const bodyInput = document.getElementById('bodyInput');
const sendBtn = document.getElementById('sendBtn');
const responseOutput = document.getElementById('responseOutput');
const statusBadge = document.getElementById('statusBadge');
const timeBadge = document.getElementById('timeBadge');
const sizeBadge = document.getElementById('sizeBadge');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const codePreview = document.getElementById('codePreview');

let rawResponseText = '';
let requestHistory = JSON.parse(localStorage.getItem('pulsehook_history') || '[]');

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'codeTab') updateCodeSnippets();
  });
});

document.querySelectorAll('.preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    methodSelect.value = btn.dataset.method;
    urlInput.value = btn.dataset.url;
    bodyInput.value = btn.dataset.body ? JSON.stringify(JSON.parse(btn.dataset.body), null, 2) : '';
    updateCodeSnippets();
    executeRequest();
  });
});

function highlightJSON(jsonStr) {
  const escaped = jsonStr
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return escaped.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      let cls = 'json-number';
      if (/^"/.test(match)) {
        cls = /:$/.test(match) ? 'json-key' : 'json-string';
      } else if (/true|false/.test(match)) {
        cls = 'json-boolean';
      } else if (/null/.test(match)) {
        cls = 'json-null';
      }
      return `<span class="${cls}">${match}</span>`;
    }
  );
}

function generateSnippets() {
  const method = methodSelect.value;
  const url = urlInput.value.trim();
  const headersRaw = headersInput.value.trim();
  const bodyRaw = bodyInput.value.trim();

  let curl = `curl -X ${method} "${url}"`;
  let headersObj = {};

  try {
    if (headersRaw) headersObj = JSON.parse(headersRaw);
  } catch (e) {}

  Object.entries(headersObj).forEach(([k, v]) => {
    curl += ` \\\n  -H "${k}: ${v}"`;
  });

  if (['POST', 'PUT', 'PATCH'].includes(method) && bodyRaw) {
    curl += ` \\\n  -d '${bodyRaw.replace(/\n/g, '')}'`;
  }

  const fetchOptions = { method, headers: headersObj };
  if (['POST', 'PUT', 'PATCH'].includes(method) && bodyRaw) {
    fetchOptions.body = bodyRaw;
  }

  const fetchCode = `fetch("${url}", ${JSON.stringify(fetchOptions, null, 2)})\n  .then(res => res.json())\n  .then(data => console.log(data));`;

  return { curl, fetchCode };
}

function updateCodeSnippets() {
  const { curl, fetchCode } = generateSnippets();
  codePreview.textContent = `# cURL Command\n${curl}\n\n// JavaScript fetch()\n${fetchCode}`;
}

async function executeRequest() {
  const method = methodSelect.value;
  const url = urlInput.value.trim();

  if (!url) {
    alert('Please enter a valid API URL.');
    return;
  }

  let parsedHeaders = {};
  try {
    if (headersInput.value.trim()) {
      parsedHeaders = JSON.parse(headersInput.value);
    }
  } catch (err) {
    responseOutput.textContent = `Invalid JSON in Headers:\n${err.message}`;
    return;
  }

  const options = { method, headers: parsedHeaders };

  if (['POST', 'PUT', 'PATCH'].includes(method) && bodyInput.value.trim()) {
    try {
      JSON.parse(bodyInput.value);
      options.body = bodyInput.value;
    } catch (err) {
      responseOutput.textContent = `Invalid JSON in Request Body:\n${err.message}`;
      return;
    }
  }

  sendBtn.textContent = 'Sending...';
  sendBtn.disabled = true;
  const startTime = performance.now();

  try {
    const res = await fetch(url, options);
    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);
    const text = await res.text();
    const sizeKB = (new TextEncoder().encode(text).length / 1024).toFixed(2);

    statusBadge.textContent = `Status: ${res.status} ${res.statusText}`;
    statusBadge.className = `metric-pill ${res.ok ? 'status-ok' : 'status-err'}`;
    timeBadge.textContent = `Time: ${duration} ms`;
    sizeBadge.textContent = `Size: ${sizeKB} KB`;

    try {
      const jsonObj = JSON.parse(text);
      rawResponseText = JSON.stringify(jsonObj, null, 2);
      responseOutput.innerHTML = highlightJSON(rawResponseText);
    } catch {
      rawResponseText = text;
      responseOutput.textContent = text || '(Empty Response Body)';
    }

    saveToHistory({ method, url, headers: headersInput.value, body: bodyInput.value });
  } catch (error) {
    statusBadge.textContent = 'Status: Network / CORS Error';
    statusBadge.className = 'metric-pill status-err';
    timeBadge.textContent = 'Time: —';
    sizeBadge.textContent = 'Size: —';
    responseOutput.textContent = `Request Failed: ${error.message}\n\nNote: Browser CORS policies may block endpoints that do not send Access-Control-Allow-Origin headers.`;
  } finally {
    sendBtn.textContent = 'Send Request';
    sendBtn.disabled = false;
  }
}

function saveToHistory(entry) {
  requestHistory = requestHistory.filter((item) => !(item.method === entry.method && item.url === entry.url));
  requestHistory.unshift(entry);
  if (requestHistory.length > 15) requestHistory.pop();
  localStorage.setItem('pulsehook_history', JSON.stringify(requestHistory));
  renderHistory();
}

function renderHistory() {
  if (!requestHistory.length) {
    historyList.innerHTML = '<li class="empty-state">No requests yet. Run a preset to start.</li>';
    return;
  }

  historyList.innerHTML = requestHistory
    .map(
      (item, idx) => `
      <li class="history-item" data-index="${idx}">
        <span class="history-method">${item.method}</span>
        <span class="history-url">${item.url}</span>
      </li>`
    )
    .join('');

  document.querySelectorAll('.history-item').forEach((el) => {
    el.addEventListener('click', () => {
      const item = requestHistory[el.dataset.index];
      methodSelect.value = item.method;
      urlInput.value = item.url;
      headersInput.value = item.headers;
      bodyInput.value = item.body;
      updateCodeSnippets();
    });
  });
}

document.getElementById('copyCurlBtn').addEventListener('click', () => {
  navigator.clipboard.writeText(generateSnippets().curl);
  alert('cURL command copied!');
});

document.getElementById('copyFetchBtn').addEventListener('click', () => {
  navigator.clipboard.writeText(generateSnippets().fetchCode);
  alert('JavaScript fetch() snippet copied!');
});

document.getElementById('copyResponseBtn').addEventListener('click', () => {
  if (!rawResponseText) return;
  navigator.clipboard.writeText(rawResponseText);
  alert('Response copied to clipboard!');
});

clearHistoryBtn.addEventListener('click', () => {
  requestHistory = [];
  localStorage.removeItem('pulsehook_history');
  renderHistory();
});

sendBtn.addEventListener('click', executeRequest);
renderHistory();
updateCodeSnippets();
                                
