const editor = document.getElementById('editor');
const simplifyBtn = document.getElementById('simplifyBtn');
const statusEl = document.getElementById('status');
const historyEl = document.getElementById('history');
const textUpload = document.getElementById('textUpload');
const imageUpload = document.getElementById('imageUpload');
const preview = document.getElementById('preview');
const levelSelect = document.getElementById('levelSelect');
const modelSelect = document.getElementById('modelSelect');
const apiKeyInput = document.getElementById('apiKeyInput');
const rememberKey = document.getElementById('rememberKey');

const API_KEY_STORAGE_KEY = 'simpler_openai_api_key';

function loadStoredKey() {
  const storedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
  if (storedKey) {
    apiKeyInput.value = storedKey;
    rememberKey.checked = true;
  }
}

function saveOrClearStoredKey() {
  if (rememberKey.checked && apiKeyInput.value.trim()) {
    localStorage.setItem(API_KEY_STORAGE_KEY, apiKeyInput.value.trim());
  } else {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
  }
}

function getSelectionInsideEditor() {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) {
    return null;
  }

  const range = selection.getRangeAt(0);
  if (!editor.contains(range.commonAncestorContainer)) {
    return null;
  }

  const selectedText = selection.toString().trim();
  if (!selectedText) {
    return null;
  }

  return { selection, range, selectedText };
}

function addHistory(originalText, simplifiedText, level) {
  const item = document.createElement('li');
  item.textContent = `[${level}] ${originalText} → ${simplifiedText}`;
  historyEl.prepend(item);
}

textUpload.addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  const text = await file.text();
  editor.textContent = text;
  statusEl.textContent = `Loaded text file: ${file.name}`;
});

imageUpload.addEventListener('change', (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  const objectUrl = URL.createObjectURL(file);
  preview.src = objectUrl;
  preview.style.display = 'block';
  statusEl.textContent = `Loaded infographic: ${file.name}`;
});

apiKeyInput.addEventListener('input', saveOrClearStoredKey);
rememberKey.addEventListener('change', saveOrClearStoredKey);

simplifyBtn.addEventListener('click', async () => {
  const selected = getSelectionInsideEditor();

  if (!selected) {
    statusEl.textContent = 'Select text inside the document first.';
    return;
  }

  const readingLevel = levelSelect.value;
  const model = modelSelect.value;
  const apiKey = apiKeyInput.value.trim();

  simplifyBtn.disabled = true;
  statusEl.textContent = 'Simplifying selection...';

  try {
    const response = await fetch('/api/simplify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        selectedText: selected.selectedText,
        contextText: editor.innerText,
        readingLevel,
        model,
        apiKey
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Request failed.');
    }

    selected.range.deleteContents();
    selected.range.insertNode(document.createTextNode(data.simplifiedText));

    if (selected.selection.removeAllRanges) {
      selected.selection.removeAllRanges();
    }

    addHistory(selected.selectedText, data.simplifiedText, readingLevel);
    statusEl.textContent = 'Selection simplified. You can select again and repeat.';
    saveOrClearStoredKey();
  } catch (error) {
    statusEl.textContent = `Error: ${error.message}`;
  } finally {
    simplifyBtn.disabled = false;
  }
});

loadStoredKey();
