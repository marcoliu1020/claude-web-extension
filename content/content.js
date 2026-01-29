// Prompt Picker UI for Claude
(function() {
  let pickerContainer = null;

  // Create picker UI
  function createPicker(prompts) {
    // Remove existing picker if any
    removePicker();

    pickerContainer = document.createElement('div');
    pickerContainer.id = 'claude-prompt-picker';
    pickerContainer.innerHTML = `
      <div class="cpp-overlay"></div>
      <div class="cpp-modal">
        <div class="cpp-header">
          <h2>選擇 Prompt</h2>
          <button class="cpp-close">&times;</button>
        </div>
        <div class="cpp-search">
          <input type="text" placeholder="搜尋 prompt..." autofocus>
        </div>
        <div class="cpp-list">
          ${prompts.length === 0 ?
            '<div class="cpp-empty">尚無 Prompt，請點擊擴展圖示新增</div>' :
            prompts.map(p => `
              <div class="cpp-item" data-id="${p.id}">
                <div class="cpp-item-name">${escapeHtml(p.name)}</div>
                <div class="cpp-item-preview">${escapeHtml(p.content.substring(0, 80))}${p.content.length > 80 ? '...' : ''}</div>
              </div>
            `).join('')
          }
        </div>
      </div>
    `;

    document.body.appendChild(pickerContainer);

    // Event listeners
    const overlay = pickerContainer.querySelector('.cpp-overlay');
    const closeBtn = pickerContainer.querySelector('.cpp-close');
    const searchInput = pickerContainer.querySelector('.cpp-search input');
    const items = pickerContainer.querySelectorAll('.cpp-item');

    overlay.addEventListener('click', removePicker);
    closeBtn.addEventListener('click', removePicker);

    // Search functionality
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      items.forEach(item => {
        const name = item.querySelector('.cpp-item-name').textContent.toLowerCase();
        const preview = item.querySelector('.cpp-item-preview').textContent.toLowerCase();
        if (name.includes(query) || preview.includes(query)) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });

    // Item click
    items.forEach(item => {
      item.addEventListener('click', () => {
        const id = item.dataset.id;
        const prompt = prompts.find(p => p.id === id);
        if (prompt) {
          insertPrompt(prompt.content);
          removePicker();
        }
      });
    });

    // Keyboard navigation
    document.addEventListener('keydown', handleKeydown);

    // Focus search
    setTimeout(() => searchInput.focus(), 50);
  }

  // Handle keyboard events
  function handleKeydown(e) {
    if (!pickerContainer) return;

    if (e.key === 'Escape') {
      removePicker();
    }

    // Arrow key navigation
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const items = Array.from(pickerContainer.querySelectorAll('.cpp-item:not([style*="display: none"])'));
      const currentIndex = items.findIndex(item => item.classList.contains('cpp-selected'));

      let newIndex;
      if (e.key === 'ArrowDown') {
        newIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
      } else {
        newIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
      }

      items.forEach(item => item.classList.remove('cpp-selected'));
      if (items[newIndex]) {
        items[newIndex].classList.add('cpp-selected');
        items[newIndex].scrollIntoView({ block: 'nearest' });
      }
    }

    // Enter to select
    if (e.key === 'Enter') {
      const selected = pickerContainer.querySelector('.cpp-item.cpp-selected');
      if (selected) {
        selected.click();
      }
    }
  }

  // Remove picker
  function removePicker() {
    if (pickerContainer) {
      pickerContainer.remove();
      pickerContainer = null;
      document.removeEventListener('keydown', handleKeydown);
    }
  }

  // Insert prompt into Claude's input
  function insertPrompt(text) {
    // Claude uses ProseMirror editor with contenteditable
    const editor = document.querySelector('[contenteditable="true"]') ||
                   document.querySelector('div[data-placeholder]') ||
                   document.querySelector('.ProseMirror');

    if (!editor) {
      console.error('Claude Prompt Picker: Could not find input element');
      return;
    }

    editor.focus();

    // Clear existing content if empty placeholder
    if (editor.textContent.trim() === '' || editor.querySelector('[data-placeholder]')) {
      editor.innerHTML = '';
    }

    // Use execCommand for better React/ProseMirror compatibility
    document.execCommand('insertText', false, text);

    // Dispatch input event to ensure React detects the change
    editor.dispatchEvent(new InputEvent('input', {
      bubbles: true,
      cancelable: true,
      inputType: 'insertText',
      data: text
    }));

    // Also try dispatching a regular Event for broader compatibility
    editor.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Escape HTML
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Listen for messages from background script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'openPicker') {
      // Load prompts and show picker
      chrome.storage.sync.get(['prompts'], (result) => {
        const prompts = result.prompts || [];
        createPicker(prompts);
      });
      sendResponse({ success: true });
    }
    return true;
  });
})();
