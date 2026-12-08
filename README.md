<p align="center">
  <img src="images/icon.png" width="128" alt="ABAP Offline Workbench logo" />
</p>

<h1 align="center">ABAP Offline Workbench</h1>

<p align="center">
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-0.2.0-blue.svg" alt="Version 0.2.0" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/VS%20Code-%5E1.85.0-007ACC.svg" alt="VS Code ^1.85.0" />
  <img src="https://img.shields.io/badge/SAP-offline-orange.svg" alt="SAP offline" />
</p>

<p align="center">
  <b>English</b> · <a href="#中文说明">中文说明</a>
</p>

---

## English

An **offline ABAP AI development workbench** — for teams that cannot (or do not want to) let an AI tool connect to their SAP system:

- SAP is only reachable through a VPN + cloud desktop, so the local machine cannot talk to the system directly;
- compliance rules forbid plugging AI tools into DEV/QAS/PRD;
- but you still want AI-assisted ABAP development.

This extension turns a local folder into a standard AI workbench: **scaffold a task → generate the rules file → import spec documents → let any AI tool develop against them → manage backups & memories → paste the result back into SAP**. Everything stays on your machine.

### Commands

| Command | What it does |
| --- | --- |
| `ABAP: New Development Task` | Ask for program name, spec number, description and site; creates the standard English-named folder tree, `rules/rules.txt`, `AI_PROMPT.md` and a program stub |
| `ABAP: Import Spec Document` | Copies spec documents (docx/pdf/xlsx/screenshots) into `docs/` and updates the document index in `AI_PROMPT.md` |
| `ABAP: Backup Code` | Saves the current `.abap` into `backup/<timestamp>/` (also in the Explorer right-click menu) |
| `ABAP: Save Conversation Memory` | Writes the conversation summary to `memory/memory_<timestamp>.txt`; read it first next time to align context |
| `ABAP: Generate Program Header` | Inserts a program header comment based on task metadata (right-click in the editor) |
| `ABAP: Add Custom Rule` | Quick-add a rule to `aow.customRules`; appended to every generated rules file |
| `ABAP: Migrate Task to Another Site` | Multi-site migration: copies the task to `<task>_<SITE>`, rewrites rules for the target site and writes a `MIGRATION.md` checklist |

Extras: basic ABAP syntax highlighting and snippets (`aowheader`, `sel`, `loop`, `form`); extension UI localised in English / 简体中文 (`aow.uiLanguage`); company rules template support (`aow.rulesTemplatePath`).

### Task folder structure

```
<workspace>/<task-name>/
├── .aow-task.json      ← task metadata (program, spec no., site, code language...)
├── AI_PROMPT.md        ← entry prompt for any AI tool
├── docs/               ← spec documents
├── rules/rules.txt     ← AI rules (generated; editable)
├── src/                ← current program code
├── backup/<timestamp>/ ← snapshots before every change
├── reference/          ← existing programs for reference
├── memory/             ← conversation memories
├── aux/                ← table structures, field references
├── test-data/
└── test-reports/
```

### Typical workflow

1. `Ctrl+Shift+P` → `ABAP: New Development Task` — enter program name (e.g. `ZRMMW1520`), FS number, pick a site.
2. Drop the spec into `docs/`, or run `ABAP: Import Spec Document`.
3. Open `AI_PROMPT.md`, copy everything, paste it into whatever AI tool you use.
4. Before each significant change run `ABAP: Backup Code`; at the end of each conversation run `ABAP: Save Conversation Memory`.
5. Final code lives in `src/` — paste it into SAP (SE38/SE80) on the cloud desktop, activate and test.

### Multi-site migration

For programs developed at one site and rolled out to another (e.g. `Z001` developed at the **CN** site, then migrated to the **TW** site):

1. Define your sites in `aow.sites` (name, code language, program prefix, system version) — CN / TW / EN are preconfigured.
2. Run `ABAP: Migrate Task to Another Site`, pick the target site.
3. The extension creates `<task>_<SITE>` with fresh metadata, site-specific rules and a `MIGRATION.md` checklist (text elements, hard-coded values, forms/printers, locale formats). Backup history stays with the source task.

### Settings

| Setting | Default | Description |
| --- | --- | --- |
| `aow.uiLanguage` | `English` | UI language of the extension (English / 简体中文) |
| `aow.codeLanguage` | `English` | Language for code comments and UI texts — dropdown with all common languages |
| `aow.programPrefix` | `ZRMMW15` | Default custom program prefix |
| `aow.systemVersion` | `ECC 6.0` | Default target SAP release |
| `aow.customRules` | `[]` | Custom rules appended to every generated rules file |
| `aow.sites` | CN / TW / EN | Site definitions for multi-site development & migration |
| `aow.rulesTemplatePath` | `""` | Path to a company-specific rules template |

### Offline guarantee

This extension **never connects to any SAP system** and never uploads code or documents — everything lives in your local workspace.

### License

MIT

---

<a id="中文说明"></a>

## 中文说明

**离线 ABAP AI 开发工作台** —— 针对无法（或不放心）让 AI 工具直连 SAP 系统的团队：

- 公司只能通过 VPN + 云桌面操作 SAP，本机无法直连系统；
- 合规要求禁止把 AI 工具接入 DEV/QAS/PRD；
- 但仍希望用 AI 辅助完成 ABAP 开发。

本插件把本地目錄變成標準 AI 工作台：**初始化任務目錄 → 自動生成規則文件 → 導入開發文檔 → 交給任意 AI 開發 → 備份/記憶管理 → 貼回 SAP 系統**。所有數據只存在本地。

### 命令一覽

| 命令 | 說明 |
| --- | --- |
| `ABAP: New Development Task` | 輸入程式名、文檔編號、簡述、Site 後，一鍵創建標準英文目錄、`rules/rules.txt`、`AI_PROMPT.md` 與程式骨架 |
| `ABAP: Import Spec Document` | 把開發規格書（docx/pdf/xlsx/截圖）拷入 `docs/` 並更新文檔索引 |
| `ABAP: Backup Code` | 當前 `.abap` 存入 `backup/<時間戳>/`（資源管理器右鍵亦可） |
| `ABAP: Save Conversation Memory` | 對話摘要寫入 `memory/memory_<時間戳>.txt`，下次對話先讀取對齊 |
| `ABAP: Generate Program Header` | 按任務元數據生成程式頭註釋（編輯器右鍵） |
| `ABAP: Add Custom Rule` | 快速添加規則到 `aow.customRules`，自動追加到每個任務的規則文件 |
| `ABAP: Migrate Task to Another Site` | 多 Site 遷移：複製任務為 `<任務>_<SITE>`，按目標 Site 重寫規則並生成 `MIGRATION.md` 檢查清單 |

更多：`.abap` 基礎語法高亮與代碼片段；插件界面英文 / 简体中文（`aow.uiLanguage`）；公司規則模板替換（`aow.rulesTemplatePath`）。

### 使用流程

1. `Ctrl+Shift+P` → `ABAP: New Development Task`，填程式名（如 `ZRMMW1520`）、FS 編號、選 Site。
2. 把規格書拖入 `docs/` 或執行 `ABAP: Import Spec Document`。
3. 打開 `AI_PROMPT.md` 全文複製，貼給你在用的任意 AI 工具。
4. 每次重要修改前 `ABAP: Backup Code`；每輪對話結束 `ABAP: Save Conversation Memory`。
5. 最終代碼在 `src/`，複製到雲桌面 SAP（SE38/SE80）激活測試。

### 多 Site 遷移

程式在 CN Site 開發完成後要遷移到 TW Site（如 `Z001`）：

1. 在 `aow.sites` 定義各 Site 的代碼語言、程式前綴、系統版本（預置 CN / TW / EN）。
2. 執行 `ABAP: Migrate Task to Another Site`，選目標 Site。
3. 自動生成 `<task>_<SITE>`：新元數據 + 目標 Site 規則 + `MIGRATION.md` 檢查清單（文本元素轉換、硬編碼值、表單/打印、格式）。備份歷史保留在源任務。

### 設置

| 設置項 | 默認值 | 說明 |
| --- | --- | --- |
| `aow.uiLanguage` | `English` | 插件界面語言（English / 简体中文） |
| `aow.codeLanguage` | `English` | 代碼註釋與界面文本語言，下拉含所有常用語言 |
| `aow.programPrefix` | `ZRMMW15` | 自訂程式名稱前綴 |
| `aow.systemVersion` | `ECC 6.0` | 目標 SAP 系統版本 |
| `aow.customRules` | `[]` | 追加到每個規則文件的自定義規則 |
| `aow.sites` | CN / TW / EN | 多 Site 開發與遷移的站點定義 |
| `aow.rulesTemplatePath` | `""` | 公司自定義規則模板路徑 |

### 離線聲明

本插件**不連接任何 SAP 系統**，不上傳任何代碼與文檔，所有數據僅保存在本地工作區。

### 許可證

MIT
