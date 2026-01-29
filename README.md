# Claude Prompt Picker

Chrome 擴展，讓你在 Claude 網頁版快速選擇並插入個人化的 prompts。

## 截圖

| Popup 管理介面 | Prompt 選擇器 |
|:---:|:---:|
| ![Popup](screenshots/popup.png) | ![Picker](screenshots/picker.png) |

## 功能

- **Prompt 管理**：透過擴展 Popup 介面新增、編輯、刪除個人化 prompts
- **快捷鍵觸發**：按下 `Option+C` 開啟選擇器（可自訂）
- **搜尋過濾**：在選擇器中快速搜尋 prompts
- **鍵盤導航**：支援方向鍵選擇、Enter 確認、Esc 關閉
- **深色模式**：自動適應系統主題

## 安裝

1. 開啟 Chrome，前往 `chrome://extensions/`
2. 開啟右上角「開發人員模式」
3. 點擊「載入未封裝項目」
4. 選擇此專案資料夾

## 使用方式

### 管理 Prompts

點擊工具列上的擴展圖示，開啟 Popup 管理介面：

- 點擊「+ 新增」建立新 prompt
- 點擊編輯圖示修改現有 prompt
- 點擊刪除圖示移除 prompt

### 插入 Prompt

1. 前往 https://claude.ai
2. 按下 `Option+C` 開啟選擇器
3. 輸入關鍵字搜尋或使用方向鍵瀏覽
4. 點擊或按 Enter 選擇 prompt
5. 內容會自動插入輸入框

### 自訂快捷鍵

1. 前往 `chrome://extensions/shortcuts`
2. 找到「Claude Prompt Picker」
3. 點擊「開啟 Prompt 選擇器」旁的輸入框
4. 按下你想要的快捷鍵組合

## 專案結構

```
claude-web-extension/
├── manifest.json           # 擴展配置（Manifest V3）
├── background/
│   └── background.js       # Service Worker，處理快捷鍵命令
├── content/
│   ├── content.js          # Content Script，選單 UI 與插入功能
│   └── content.css         # 選單樣式
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── popup/
    ├── popup.html          # Popup 管理介面
    ├── popup.css           # Popup 樣式
    └── popup.js            # Popup 邏輯（CRUD 操作）
```

## 技術架構

### 資料儲存

使用 `chrome.storage.sync` 儲存 prompts，資料會同步到使用者的 Google 帳號：

```javascript
{
  prompts: [
    { id: "uuid", name: "名稱", content: "內容", order: 0 }
  ]
}
```

### 通訊流程

```
快捷鍵 → background.js → chrome.tabs.sendMessage → content.js → 顯示選單
                                                                    ↓
                                                              用戶選擇
                                                                    ↓
                                                              插入輸入框
```

### 關鍵實作

**插入文字到 Claude 輸入框：**

Claude 使用 ProseMirror 編輯器，需要透過 `execCommand` 並觸發 `InputEvent` 確保 React 偵測到變化：

```javascript
editor.focus();
document.execCommand('insertText', false, text);
editor.dispatchEvent(new InputEvent('input', { bubbles: true }));
```

## 開發

### 修改後重新載入

1. 修改程式碼後，前往 `chrome://extensions/`
2. 點擊擴展卡片上的重新整理按鈕
3. 重新整理 Claude 頁面

### 偵錯

- **Popup**：右鍵點擊擴展圖示 → 檢查彈出式視窗
- **Content Script**：在 Claude 頁面開啟 DevTools
- **Background**：在 `chrome://extensions/` 點擊「Service Worker」連結

## 權限說明

- `storage`：儲存 prompts 資料
- `activeTab`：存取當前頁面以插入內容
- `host_permissions: claude.ai/*`：僅在 Claude 網站上運作

## License

MIT
