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

### Usage Guide

#### 1. Install the extension

- **From the marketplace**: search `ABAP Offline Workbench` in the Extensions view (`Ctrl+Shift+X`) and click Install.
- **From a .vsix** (offline machines): `Ctrl+Shift+P` → `Extensions: Install from VSIX...` → pick the downloaded `.vsix` file → reload VS Code.

#### 2. Create your first development task

1. Open your ABAP workspace folder (`File → Open Folder`, e.g. `C:\workspace\abap`).
2. `Ctrl+Shift+P` → run **`ABAP: New Development Task`**.
3. Fill in the prompts:
   - **Task name** — the folder name, e.g. `print-picking-slip`;
   - **Program name** — must start with `Z` or `Y`, e.g. `ZRMMW1520`;
   - **Spec number** — the FS / DWP number from the spec document (optional);
   - **Description** — one line, e.g. `Picking slip report`;
   - **Site** — pick from your configured sites (CN / TW / EN by default).
4. The extension creates the folder tree, `rules/rules.txt`, `AI_PROMPT.md` and a program stub in `src/`, then opens `AI_PROMPT.md`.

#### 3. Import the spec documents

- Run **`ABAP: Import Spec Document`** (multi-select is supported) and choose the spec files — docx / pdf / xlsx / txt / screenshots are all fine.
- They are copied into `docs/` and the index in `AI_PROMPT.md` is updated automatically.
- Put table structures and field references into `aux/`, existing programs into `reference/` — either by drag & drop or Explorer.

#### 4. Develop with your AI tool

1. Open `AI_PROMPT.md`, copy the whole file, paste it as the opening message of your AI tool (Kimi, Copilot, Cursor, ChatGPT...).
2. The AI reads `rules/rules.txt`, the spec documents and the reference code, then writes the program into `src/`.
3. Discipline during development (the rules file tells the AI the same):
   - Before each significant change: **`ABAP: Backup Code`** (right-click the `.abap` file in the Explorer also works) → snapshot saved to `backup/<timestamp>/`;
   - At the end of each conversation: **`ABAP: Save Conversation Memory`** → saved to `memory/memory_<timestamp>.txt`;
   - At the start of the next conversation: let the AI read the `memory/` folder first to restore context.

#### 5. Paste back into SAP

1. Copy the final code from `src/<program>.abap`.
2. In the cloud desktop, open SE38 / SE80, paste, **syntax check → activate**.
3. Test, put test data and reports into `test-data/` and `test-reports/`.

#### 6. Multi-site migration (e.g. CN → TW)

1. Make sure both sites are defined in `aow.sites` (name / code language / program prefix / system version).
2. Run **`ABAP: Migrate Task to Another Site`** → pick the target site (e.g. `TW`).
3. A new folder `<task>_TW` appears with:
   - updated `.aow-task.json` (site, language, prefix, system version);
   - a regenerated `rules/rules.txt` for the target site;
   - a `MIGRATION.md` checklist — work through it before pasting into the target system (text elements, hard-coded values, forms/printers, number/date formats...).
4. Backup history stays with the source task.

#### 7. Tune the rules (no code changes needed)

| Want | Where |
| --- | --- |
| Extension UI language (EN / 简体中文) | setting `aow.uiLanguage` |
| Language of code comments / UI texts | setting `aow.codeLanguage` (dropdown, all common languages) |
| Program naming prefix | setting `aow.programPrefix` |
| Extra rules for every task | command **`ABAP: Add Custom Rule`**, or edit `aow.customRules` in settings |
| Replace the whole rules template with your company's standard | setting `aow.rulesTemplatePath` → point to your template file (placeholders `{PREFIX}`, `{SYSTEM_VERSION}`, `{CODE_LANGUAGE}` are supported) |
| Per-site language / prefix / system version | setting `aow.sites` |

> Changing `aow.codeLanguage` or custom rules affects **newly created** tasks; for existing tasks, edit their `rules/rules.txt` directly or re-run migration for a site refresh.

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

### 使用说明

#### 1. 安装插件

- **市場安裝**：擴展視圖（`Ctrl+Shift+X`）搜索 `ABAP Offline Workbench` 點 Install；
- **離線 .vsix 安裝**：`Ctrl+Shift+P` → `Extensions: Install from VSIX...` → 選擇 .vsix 文件 → 重載 VS Code。

#### 2. 創建第一個開發任務

1. 打開你的 ABAP 工作區（`文件 → 打開文件夾`，如 `C:\workspace\abap`）。
2. `Ctrl+Shift+P` → 執行 **`ABAP: New Development Task`**。
3. 依次填寫：
   - **任務名稱**——文件夾名，如 `print-picking-slip`；
   - **程式名稱**——必須以 `Z` 或 `Y` 開頭，如 `ZRMMW1520`；
   - **文檔編號**——開發文檔上的 FS / DWP 編號（可留空）；
   - **簡述**——一句話，如 `揀料單報表`；
   - **Site**——從已配置的站點中選擇（默認 CN / TW / EN）。
4. 插件自動創建目錄、`rules/rules.txt`、`AI_PROMPT.md` 和 `src/` 下的程式骨架，並打開 `AI_PROMPT.md`。

#### 3. 導入開發文檔

- 執行 **`ABAP: Import Spec Document`**（支持多選），選擇規格書——docx / pdf / xlsx / txt / 截圖都可以；
- 文件拷入 `docs/`，`AI_PROMPT.md` 的文檔索引自動更新；
- 表結構、字段參考放 `aux/`，現有程序放 `reference/`，拖放或用資源管理器均可。

#### 4. 用 AI 開發

1. 打開 `AI_PROMPT.md` 全文複製，作為開場白貼給你在用的 AI（Kimi、Copilot、Cursor、ChatGPT……）；
2. AI 讀取 `rules/rules.txt`、開發文檔和參考代碼後，把程序寫進 `src/`；
3. 開發紀律（規則文件也要求 AI 遵守）：
   - 每次重要修改前：**`ABAP: Backup Code`**（資源管理器右鍵 .abap 文件也行）→ 快照存入 `backup/<時間戳>/`；
   - 每輪對話結束：**`ABAP: Save Conversation Memory`** → 存入 `memory/memory_<時間戳>.txt`；
   - 下輪對話開始：讓 AI 先讀 `memory/` 恢復上下文。

#### 5. 貼回 SAP 系統

1. 複製 `src/<程式名>.abap` 的代碼；
2. 在雲桌面打開 SE38 / SE80，粘貼，**語法檢查 → 激活**；
3. 測試，測試數據和報告存入 `test-data/`、`test-reports/`。

#### 6. 多 Site 遷移（例：CN → TW）

1. 確認 `aow.sites` 里定義了兩個站點（名稱 / 代碼語言 / 程式前綴 / 系統版本）；
2. 執行 **`ABAP: Migrate Task to Another Site`** → 選目標站點（如 `TW`）；
3. 生成 `<任務>_TW` 文件夾，內含：
   - 更新後的 `.aow-task.json`（站點、語言、前綴、系統版本）；
   - 按目標站點重新生成的 `rules/rules.txt`；
   - `MIGRATION.md` 檢查清單——貼入目標系統前逐項核對（文本元素、硬編碼值、表單/打印機、數字日期格式……）。
4. 備份歷史保留在源任務中。

#### 7. 調整規則（無需改代碼）

| 需求 | 位置 |
| --- | --- |
| 插件界面語言（EN / 简体中文） | 設置 `aow.uiLanguage` |
| 代碼註釋 / 界面文本語言 | 設置 `aow.codeLanguage`（下拉框，含所有常用語言） |
| 程式命名前綴 | 設置 `aow.programPrefix` |
| 為每個任務追加規則 | 命令 **`ABAP: Add Custom Rule`**，或編輯設置 `aow.customRules` |
| 整體替換為公司規則模板 | 設置 `aow.rulesTemplatePath` 指向模板文件（支持 `{PREFIX}`、`{SYSTEM_VERSION}`、`{CODE_LANGUAGE}` 佔位符） |
| 各站點的語言 / 前綴 / 系統版本 | 設置 `aow.sites` |

> 修改 `aow.codeLanguage` 或自定義規則只影響**之後新建**的任務；已有任務請直接改它的 `rules/rules.txt`，或重新執行一次站點遷移刷新。

### 許可證

MIT
