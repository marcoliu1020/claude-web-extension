// Background Service Worker for Claude Prompt Picker

// Listen for keyboard shortcut command
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'open-prompt-picker') {
    // Get the active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (tab && tab.url && tab.url.includes('claude.ai')) {
      // Send message to content script to open picker
      try {
        await chrome.tabs.sendMessage(tab.id, { action: 'openPicker' });
      } catch (error) {
        console.error('Failed to send message to content script:', error);
      }
    }
  }
});

// Optional: Handle extension icon click to also open picker (alternative to popup)
// Uncomment if you want clicking the icon to open the picker instead of popup
/*
chrome.action.onClicked.addListener(async (tab) => {
  if (tab.url && tab.url.includes('claude.ai')) {
    try {
      await chrome.tabs.sendMessage(tab.id, { action: 'openPicker' });
    } catch (error) {
      console.error('Failed to send message to content script:', error);
    }
  }
});
*/
