// DOM Elements
const promptList = document.getElementById('prompt-list');
const emptyState = document.getElementById('empty-state');
const addBtn = document.getElementById('add-btn');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const promptForm = document.getElementById('prompt-form');
const promptIdInput = document.getElementById('prompt-id');
const promptNameInput = document.getElementById('prompt-name');
const promptContentInput = document.getElementById('prompt-content');
const cancelBtn = document.getElementById('cancel-btn');

// Generate UUID
function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Load prompts from storage
async function loadPrompts() {
  const result = await chrome.storage.sync.get(['prompts']);
  return result.prompts || [];
}

// Save prompts to storage
async function savePrompts(prompts) {
  await chrome.storage.sync.set({ prompts });
}

// Render prompt list
async function renderPrompts() {
  const prompts = await loadPrompts();

  if (prompts.length === 0) {
    promptList.style.display = 'none';
    emptyState.style.display = 'block';
    return;
  }

  promptList.style.display = 'flex';
  emptyState.style.display = 'none';

  // Sort by order
  prompts.sort((a, b) => (a.order || 0) - (b.order || 0));

  promptList.innerHTML = prompts.map(prompt => `
    <div class="prompt-item" data-id="${prompt.id}">
      <div class="prompt-info">
        <div class="prompt-name">${escapeHtml(prompt.name)}</div>
        <div class="prompt-preview">${escapeHtml(prompt.content.substring(0, 50))}${prompt.content.length > 50 ? '...' : ''}</div>
      </div>
      <div class="prompt-actions">
        <button class="btn-icon edit" title="編輯">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button class="btn-icon delete" title="刪除">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      </div>
    </div>
  `).join('');

  // Add event listeners
  promptList.querySelectorAll('.edit').forEach(btn => {
    btn.addEventListener('click', handleEdit);
  });

  promptList.querySelectorAll('.delete').forEach(btn => {
    btn.addEventListener('click', handleDelete);
  });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Show modal
function showModal(title, prompt = null) {
  modalTitle.textContent = title;
  promptIdInput.value = prompt?.id || '';
  promptNameInput.value = prompt?.name || '';
  promptContentInput.value = prompt?.content || '';
  modal.style.display = 'flex';
  promptNameInput.focus();
}

// Hide modal
function hideModal() {
  modal.style.display = 'none';
  promptForm.reset();
}

// Handle add button click
addBtn.addEventListener('click', () => {
  showModal('新增 Prompt');
});

// Handle cancel button click
cancelBtn.addEventListener('click', hideModal);

// Handle form submit
promptForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const prompts = await loadPrompts();
  const id = promptIdInput.value;
  const name = promptNameInput.value.trim();
  const content = promptContentInput.value.trim();

  if (!name || !content) return;

  if (id) {
    // Edit existing
    const index = prompts.findIndex(p => p.id === id);
    if (index !== -1) {
      prompts[index].name = name;
      prompts[index].content = content;
    }
  } else {
    // Add new
    prompts.push({
      id: generateId(),
      name,
      content,
      order: prompts.length
    });
  }

  await savePrompts(prompts);
  hideModal();
  renderPrompts();
});

// Handle edit button click
async function handleEdit(e) {
  const item = e.target.closest('.prompt-item');
  const id = item.dataset.id;
  const prompts = await loadPrompts();
  const prompt = prompts.find(p => p.id === id);

  if (prompt) {
    showModal('編輯 Prompt', prompt);
  }
}

// Handle delete button click
async function handleDelete(e) {
  const item = e.target.closest('.prompt-item');
  const id = item.dataset.id;

  if (!confirm('確定要刪除這個 Prompt 嗎？')) return;

  let prompts = await loadPrompts();
  prompts = prompts.filter(p => p.id !== id);

  await savePrompts(prompts);
  renderPrompts();
}

// Close modal when clicking outside
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    hideModal();
  }
});

// Handle escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.style.display === 'flex') {
    hideModal();
  }
});

// Handle customize shortcut link
document.getElementById('customize-shortcut').addEventListener('click', (e) => {
  e.preventDefault();
  chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
});

// Update shortcut display
async function updateShortcutDisplay() {
  const commands = await chrome.commands.getAll();
  const pickerCommand = commands.find(cmd => cmd.name === 'open-prompt-picker');
  const shortcutEl = document.getElementById('current-shortcut');

  if (pickerCommand && pickerCommand.shortcut) {
    // Convert to Mac-friendly format
    let shortcut = pickerCommand.shortcut;
    if (navigator.platform.includes('Mac')) {
      shortcut = shortcut
        .replace('Alt', 'Option')
        .replace('Ctrl', '⌃')
        .replace('Shift', '⇧')
        .replace('Command', '⌘');
    }
    shortcutEl.textContent = shortcut;
  } else {
    shortcutEl.textContent = '未設定';
  }
}

// Initial render
renderPrompts();
updateShortcutDisplay();
