<p align="center">
  <img src="images/icon.png" width="128" alt="ABAP Offline Workbench logo" />
</p>

<h1 align="center">ABAP Offline Workbench</h1>

<p align="center">
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-0.3.1-blue.svg" alt="Version 0.3.1" /></a>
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
| `ABAP: New Development Task` | Ask for program name, FS number, DWP number, description, code language and system release; creates the standard English-named folder tree, `rules/rules.txt`, `AI_PROMPT.md`, a program stub and a folder-guide README in the chosen code language |
| `ABAP: Import Spec Document` | Copies spec documents (docx/pdf/xlsx/screenshots) into `docs/` and updates the document index in `AI_PROMPT.md` |
| `ABAP: Backup Code` | Saves the current `.abap` into `backup/<timestamp>/` (also in the Explorer right-click menu) |
| `ABAP: Save Conversation Memory` | Writes the conversation summary to `memory/memory_<timestamp>.txt`; read it first next time to align context |
| `ABAP: Generate Program Header` | Inserts a program header comment (Report / task / FS / DWP / system) in the task's code language |
| `ABAP: Add Custom Rule` | Quick-add a rule to `aow.customRules`; appended to every generated rules file |
| `ABAP: Migrate Task to Another Site` | Multi-site migration: copies the task to `<task>_<SITE>`, rewrites rules for the target site and writes a `MIGRATION.md` checklist |

Extras: basic ABAP syntax highlighting and snippets (`aowheader`, `sel`, `loop`, `form`); extension UI localised in English / 简体中文 (`aow.uiLanguage`); company rules template support (`aow.rulesTemplatePath`).

### Task folder structure

```
<workspace>/<task-name>/
├── .aow-task.json      ← task metadata (program, FS/DWP no., code language, system...)
├── README.md           ← folder guide, generated in the task's code language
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
   - **FS number** — the functional spec document number (optional);
   - **DWP number** — the DWP number (optional, separate from the FS number);
   - **Description** — one line, e.g. `Picking slip report`;
   - **Code language** — dropdown with 19 common languages, used for comments and UI texts;
   - **System release** — dropdown with common SAP releases (ECC 6.0, S/4HANA ...).
4. The extension creates the folder tree, `rules/rules.txt`, `AI_PROMPT.md` and a program stub in `src/`, then opens `AI_PROMPT.md`.

> Code language and system release are **independent** choices — pick any combination per task.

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

1. Define your sites in `aow.sites` (name / code language / program prefix / system version) — used as migration presets. The preconfigured TEST-CN / TEST-TW / TEST-EN entries are examples only; replace them with your real sites.
2. Run **`ABAP: Migrate Task to Another Site`** → pick the target site (e.g. `TEST-TW`).
3. A new folder `<task>_TW` appears with:
   - updated `.aow-task.json` (site, language, prefix, system version);
   - a regenerated `rules/rules.txt` for the target site;
   - a `MIGRATION.md` checklist — work through it before pasting into the target system (text elements, hard-coded values, forms/printers, number/date formats...).
4. Backup history stays with the source task.

#### 7. Tune the rules (no code changes needed)

| Want | Where |
| --- | --- |
| Extension UI language (EN / 简体中文) | setting `aow.uiLanguage` |
| Default code language (comments / UI texts) | setting `aow.codeLanguage` — 19 common languages |
| Default system release | setting `aow.systemVersion` — ECC 6.0 / S/4HANA ... |
| Program naming prefix | setting `aow.programPrefix` |
| Extra rules for every task | command **`ABAP: Add Custom Rule`**, or edit `aow.customRules` in settings |
| Replace the whole rules template with your company's standard | setting `aow.rulesTemplatePath` → point to your template file (placeholders `{PREFIX}`, `{SYSTEM_VERSION}`, `{CODE_LANGUAGE}` are supported) |
| Per-site presets for migration | setting `aow.sites` |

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

本插件把本地目录变成标准 AI 工作台：**初始化任务目录 → 自动生成规则文件 → 导入开发文档 → 交给任意 AI 开发 → 备份/记忆管理 → 贴回 SAP 系统**。所有数据只存在本地。

### 命令一览

| 命令 | 说明 |
| --- | --- |
| `ABAP: New Development Task` | 依次询问程序名、FS 编号、DWP 编号、简述、代码语言、系统版本，一键创建标准英文目录、`rules/rules.txt`、`AI_PROMPT.md` 与程序骨架 |
| `ABAP: Import Spec Document` | 把开发规格书（docx/pdf/xlsx/截图）拷入 `docs/` 并更新文档索引 |
| `ABAP: Backup Code` | 当前 `.abap` 存入 `backup/<时间戳>/`（资源管理器右键亦可） |
| `ABAP: Save Conversation Memory` | 对话摘要写入 `memory/memory_<时间戳>.txt`，下次对话先读取对齐 |
| `ABAP: Generate Program Header` | 按任务元数据生成程式头注释（含 FS / DWP 编号，使用该任务的代码语言） |
| `ABAP: Add Custom Rule` | 快速添加规则到 `aow.customRules`，自动追加到每个任务的规则文件 |
| `ABAP: Migrate Task to Another Site` | 多 Site 迁移：复制任务为 `<任务>_<SITE>`，按目标 Site 重写规则并生成 `MIGRATION.md` 检查清单 |

更多：`.abap` 基础语法高亮与代码片段；插件界面英文 / 简体中文（`aow.uiLanguage`）；公司规则模板替换（`aow.rulesTemplatePath`）。

### 使用说明

#### 1. 安装插件

- **市场安装**：扩展视图（`Ctrl+Shift+X`）搜索 `ABAP Offline Workbench` 点 Install；
- **离线 .vsix 安装**：`Ctrl+Shift+P` → `Extensions: Install from VSIX...` → 选择 .vsix 文件 → 重载 VS Code。

#### 2. 创建第一个开发任务

1. 打开你的 ABAP 工作区（`文件 → 打开文件夹`，如 `C:\workspace\abap`）。
2. `Ctrl+Shift+P` → 执行 **`ABAP: New Development Task`**。
3. 依次填写：
   - **任务名称**——文件夹名，如 `print-picking-slip`；
   - **程序名称**——必须以 `Z` 或 `Y` 开头，如 `ZRMMW1520`；
   - **FS 编号**——功能规格书文档编号（可留空）；
   - **DWP 编号**——DWP 编号（可留空，与 FS 编号是两个独立字段）；
   - **简述**——一句话，如 `拣料单报表`；
   - **代码语言**——下拉选择，19 种常用语言，决定注释与界面文本语言；
   - **系统版本**——下拉选择常见 SAP 版本（ECC 6.0、S/4HANA 等）。
4. 插件自动创建目录、`rules/rules.txt`、`AI_PROMPT.md` 和 `src/` 下的程序骨架，并打开 `AI_PROMPT.md`。

> 代码语言与系统版本是**相互独立**的选择，任意组合、按任务分别指定。

#### 3. 导入开发文档

- 执行 **`ABAP: Import Spec Document`**（支持多选），选择规格书——docx / pdf / xlsx / txt / 截图都可以；
- 文件拷入 `docs/`，`AI_PROMPT.md` 的文档索引自动更新；
- 表结构、字段参考放 `aux/`，现有程序放 `reference/`，拖放或用资源管理器均可。

#### 4. 用 AI 开发

1. 打开 `AI_PROMPT.md` 全文复制，作为开场白贴给你在用的 AI（Kimi、Copilot、Cursor、ChatGPT……）；
2. AI 读取 `rules/rules.txt`、开发文档和参考代码后，把程序写进 `src/`；
3. 开发纪律（规则文件也要求 AI 遵守）：
   - 每次重要修改前：**`ABAP: Backup Code`**（资源管理器右键 .abap 文件也行）→ 快照存入 `backup/<时间戳>/`；
   - 每轮对话结束：**`ABAP: Save Conversation Memory`** → 存入 `memory/memory_<时间戳>.txt`；
   - 下轮对话开始：让 AI 先读 `memory/` 恢复上下文。

#### 5. 贴回 SAP 系统

1. 复制 `src/<程序名>.abap` 的代码；
2. 在云桌面打开 SE38 / SE80，粘贴，**语法检查 → 激活**；
3. 测试，测试数据和报告存入 `test-data/`、`test-reports/`。

#### 6. 多 Site 迁移（例：CN → TW）

1. 在 `aow.sites` 里定义各站点预设（名称 / 代码语言 / 程序前缀 / 系统版本）；预置的 TEST-CN / TEST-TW / TEST-EN 仅为示例，请替换为你的真实站点；
2. 执行 **`ABAP: Migrate Task to Another Site`** → 选目标站点（如 `TEST-TW`）；
3. 生成 `<任务>_TW` 文件夹，内含：
   - 更新后的 `.aow-task.json`（站点、语言、前缀、系统版本）；
   - 按目标站点重新生成的 `rules/rules.txt`；
   - `MIGRATION.md` 检查清单——贴入目标系统前逐项核对（文本元素、硬编码值、表单/打印机、数字日期格式……）。
4. 备份历史保留在源任务中。

#### 7. 调整规则（无需改代码）

| 需求 | 位置 |
| --- | --- |
| 插件界面语言（EN / 简体中文） | 设置 `aow.uiLanguage` |
| 默认代码语言（注释 / 界面文本） | 设置 `aow.codeLanguage`——19 种常用语言下拉 |
| 默认系统版本 | 设置 `aow.systemVersion`——ECC 6.0 / S/4HANA 等下拉 |
| 程序命名前缀 | 设置 `aow.programPrefix` |
| 为每个任务追加规则 | 命令 **`ABAP: Add Custom Rule`**，或编辑设置 `aow.customRules` |
| 整体替换为公司规则模板 | 设置 `aow.rulesTemplatePath` 指向模板文件（支持 `{PREFIX}`、`{SYSTEM_VERSION}`、`{CODE_LANGUAGE}` 占位符） |
| 迁移用的站点预设 | 设置 `aow.sites` |

> 修改 `aow.codeLanguage` 或自定义规则只影响**之后新建**的任务；已有任务请直接改它的 `rules/rules.txt`，或重新执行一次站点迁移刷新。

### 许可证

MIT
