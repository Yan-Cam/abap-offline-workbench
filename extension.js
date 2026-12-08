// ABAP Offline Workbench
// Offline ABAP AI development workbench.
//
// The extension never connects to any SAP system. It maintains a local
// "task folder" (docs / rules / src / backup / memory / ...) so that any AI
// tool can develop ABAP code against the spec documents; the developer then
// pastes the result into SAP via the cloud desktop.
//
// All user-facing strings are localised through t() — UI language is
// configurable (English / Simplified Chinese).
const vscode = require('vscode');
const fs = require('fs');
const path = require('path');

const TASK_META = '.aow-task.json';
const TASK_DIRS = [
  'docs',
  'rules',
  'src',
  'backup',
  'reference',
  'memory',
  'aux',
  'test-data',
  'test-reports'
];

// All common languages offered in the code-language dropdown.
const COMMON_LANGUAGES = [
  'English',
  '简体中文',
  '繁體中文',
  '日本語',
  '한국어',
  'Deutsch',
  'Français',
  'Español',
  'Português',
  'Italiano',
  'Nederlands',
  'Svenska',
  'Polski',
  'Русский',
  'Türkçe',
  'العربية',
  'ไทย',
  'Bahasa Indonesia',
  'Tiếng Việt'
];

// Common SAP system releases offered in the system-version dropdown.
const SYSTEM_RELEASES = [
  'ECC 6.0',
  'ECC 5.0',
  'R/3 4.6C',
  'R/3 Enterprise',
  'S/4HANA',
  'S/4HANA Cloud',
  'BW 7.5',
  'EWM 9.5'
];

/* ---------------- i18n ---------------- */

const STRINGS = {
  en: {
    noWorkspace: 'Please open a workspace folder first (File → Open Folder).',
    taskNamePrompt: 'Task name (used as the folder name)',
    taskNamePlaceholder: 'e.g. Print Picking Slip',
    taskNameEmpty: 'Task name cannot be empty',
    progNamePrompt: 'Program name (custom programs must start with Z / Y)',
    progNameInvalid: 'Program name must start with Z or Y, letters/digits/underscore only',
    fsNoPrompt: 'FS number — functional spec document number (optional)',
    fsNoPlaceholder: 'e.g. FS040',
    dwpNoPrompt: 'DWP number (optional)',
    dwpNoPlaceholder: 'e.g. DWP123456',
    langPrompt: 'Select the code language (comments & UI texts)',
    sysPrompt: 'Select the target SAP system release',
    descPrompt: 'Short description (optional)',
    descPlaceholder: 'e.g. Picking slip report development',
    sitePrompt: 'Select the target site',
    folderExists: 'Folder already exists:',
    useAnyway: 'Use this folder anyway',
    taskCreated: 'Development task created:',
    selectTargetTask: 'Select the target development task',
    noTaskFound: 'No development task found (missing .aow-task.json). Run "ABAP: New Development Task" first.',
    specImported: 'document(s) imported into "docs/":',
    pickSpec: 'Select spec document(s) to import',
    noAbapFiles: 'No .abap files found in the workspace.',
    pickBackup: 'Select the .abap file to back up',
    backedUp: 'Backed up:',
    pickMemoryTask: 'Select the task to save the memory to',
    memoryPrompt: 'Enter a summary of this conversation (timestamp is recorded automatically)',
    memoryPlaceholder: 'e.g. Selection logic done; next: print layout',
    memorySaved: 'Memory saved:',
    noEditor: 'Please open an .abap file first.',
    rulePrompt: 'Enter the custom rule text',
    rulePlaceholder: 'e.g. Never use SELECT * — always list fields explicitly',
    ruleAdded: 'Custom rule added to aow.customRules:',
    migratePickSite: 'Select the target site to migrate to',
    migrated: 'Task migrated to',
    migrateExists: 'Target folder already exists:',
    nothing: 'Operation cancelled.'
  },
  'zh-CN': {
    noWorkspace: '请先打开一个工作区文件夹（文件 → 打开文件夹）。',
    taskNamePrompt: '任务名称（将作为文件夹名）',
    taskNamePlaceholder: '例如：打印拣料单',
    taskNameEmpty: '任务名称不能为空',
    progNamePrompt: '程序名（自开发程序必须以 Z / Y 开头）',
    progNameInvalid: '程序名须以 Z 或 Y 开头，只能包含字母、数字、下划线',
    fsNoPrompt: 'FS 编号——功能规格书文档编号（可留空）',
    fsNoPlaceholder: '例如：FS040',
    dwpNoPrompt: 'DWP 编号（可留空）',
    dwpNoPlaceholder: '例如：DWP123456',
    langPrompt: '选择代码语言（注释与界面文本）',
    sysPrompt: '选择目标 SAP 系统版本',
    descPrompt: '任务简述（可留空）',
    descPlaceholder: '例如：拣料单报表开发',
    sitePrompt: '选择目标 Site',
    folderExists: '文件夹已存在：',
    useAnyway: '仍使用该文件夹',
    taskCreated: '开发任务已创建：',
    selectTargetTask: '选择目标开发任务',
    noTaskFound: '未找到开发任务（缺少 .aow-task.json），请先执行 "ABAP: New Development Task"。',
    specImported: '个文档已导入到 "docs/"：',
    pickSpec: '选择要导入的开发文档',
    noAbapFiles: '工作区中没有 .abap 文件。',
    pickBackup: '选择要备份的 .abap 文件',
    backedUp: '已备份：',
    pickMemoryTask: '选择要保存记忆的开发任务',
    memoryPrompt: '输入本次对话记忆摘要（时间会自动记录）',
    memoryPlaceholder: '例如：取数逻辑已完成，下一步处理打印格式',
    memorySaved: '记忆已保存：',
    noEditor: '请先打开一个 .abap 文件。',
    rulePrompt: '输入自定义规则内容',
    rulePlaceholder: '例如：禁止使用 SELECT *，必须显式列出字段',
    ruleAdded: '自定义规则已添加到 aow.customRules：',
    migratePickSite: '选择要迁移到的目标 Site',
    migrated: '任务已迁移到',
    migrateExists: '目标文件夹已存在：',
    nothing: '操作已取消。'
  }
};

function uiLang() {
  return getConfig().get('uiLanguage') || 'English';
}

function t(key) {
  const table = STRINGS[uiLang()] || STRINGS.en;
  return table[key] || STRINGS.en[key] || key;
}

/* ---------------- helpers ---------------- */

function getConfig() {
  return vscode.workspace.getConfiguration('aow');
}

function codeLanguage() {
  return getConfig().get('codeLanguage') || 'English';
}

function getSites() {
  const sites = getConfig().get('sites');
  return Array.isArray(sites) && sites.length > 0 ? sites : DEFAULT_SITES;
}

function timestamp() {
  const d = new Date();
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

async function pickWorkspaceFolder() {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders || folders.length === 0) {
    vscode.window.showErrorMessage(t('noWorkspace'));
    return undefined;
  }
  if (folders.length === 1) return folders[0];
  return (await vscode.window.showWorkspaceFolderPick({ placeHolder: t('selectTargetTask') })) || undefined;
}

/** Walk up from a file/directory to find the task root (folder containing .aow-task.json). */
function findTaskRoot(startPath) {
  let dir = fs.statSync(startPath).isDirectory() ? startPath : path.dirname(startPath);
  while (true) {
    if (fs.existsSync(path.join(dir, TASK_META))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}

function readTaskMeta(taskRoot) {
  try {
    return JSON.parse(fs.readFileSync(path.join(taskRoot, TASK_META), 'utf8'));
  } catch {
    return undefined;
  }
}

function findAllTaskRoots(dir, depth = 3) {
  const roots = [];
  if (depth < 0) return roots;
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return roots;
  }
  if (entries.some((e) => e.name === TASK_META)) {
    roots.push(dir);
    return roots;
  }
  for (const e of entries) {
    if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules') {
      roots.push(...findAllTaskRoots(path.join(dir, e.name), depth - 1));
    }
  }
  return roots;
}

/** Resolve the task root: from a given URI, the active editor, or a quick pick. */
async function resolveTaskRoot(uri) {
  if (uri?.fsPath) {
    const root = findTaskRoot(uri.fsPath);
    if (root) return root;
  }
  const active = vscode.window.activeTextEditor?.document.uri.fsPath;
  if (active) {
    const root = findTaskRoot(active);
    if (root) return root;
  }
  const folder = await pickWorkspaceFolder();
  if (!folder) return undefined;
  const roots = findAllTaskRoots(folder.uri.fsPath);
  if (roots.length === 0) {
    vscode.window.showWarningMessage(t('noTaskFound'));
    return undefined;
  }
  if (roots.length === 1) return roots[0];
  const sel = await vscode.window.showQuickPick(
    roots.map((r) => ({ label: path.basename(r), description: r, root: r })),
    { placeHolder: t('selectTargetTask') }
  );
  return sel?.root;
}

function listFiles(dir, filter, depth = 5) {
  const out = [];
  if (depth < 0) return out;
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules' && e.name !== 'backup') {
      out.push(...listFiles(full, filter, depth - 1));
    } else if (e.isFile() && filter(e.name)) {
      out.push(full);
    }
  }
  return out;
}

function copyDir(src, dest, exclude = []) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (exclude.includes(entry.name)) continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d, exclude);
    else if (entry.isFile()) fs.copyFileSync(s, d);
  }
}

/* ---------------- rule generation ---------------- */

function loadBuiltinRules() {
  const custom = getConfig().get('rulesTemplatePath');
  if (custom && fs.existsSync(custom)) {
    return fs.readFileSync(custom, 'utf8');
  }
  const builtin = path.join(__dirname, 'templates', 'rules.txt');
  if (fs.existsSync(builtin)) return fs.readFileSync(builtin, 'utf8');
  return DEFAULT_RULES;
}

/**
 * Build the numbered rules file: built-in general rules (with placeholders
 * resolved from settings) + user-defined custom rules from aow.customRules.
 */
function buildRules(meta) {
  const base = loadBuiltinRules()
    .replace(/\{PREFIX\}/g, meta.programPrefix || getConfig().get('programPrefix') || 'Z')
    .replace(/\{SYSTEM_VERSION\}/g, meta.systemVersion || getConfig().get('systemVersion') || 'ECC 6.0')
    .replace(/\{CODE_LANGUAGE\}/g, meta.codeLanguage || codeLanguage());
  const custom = getConfig().get('customRules') || [];
  const lines = base.trimEnd().split('\n');
  for (const rule of custom) {
    const text = String(rule).trim();
    if (text) lines.push(`${lines.length + 1}. ${text}`);
  }
  return lines.join('\n') + '\n';
}

/* ---------------- generated documents ---------------- */

function buildAiPrompt(meta) {
  return `# ${meta.taskName} — AI Development Brief

## Task
- Program: ${meta.programName}
- FS number: ${meta.fsNo || '(to be added)'}
- DWP number: ${meta.dwpNo || '(to be added)'}
- Description: ${meta.description || '(to be added)'}
- Target system: ${meta.systemVersion}
- Code language: ${meta.codeLanguage} (all comments and UI texts must be in this language)

## Fixed requirements for the AI (from "rules/rules.txt")
1. Follow the development standards strictly and obey the rules file.
2. All comments and UI texts must be in ${meta.codeLanguage}. Never mix languages.
3. Before every change, back up the current code to "backup/<timestamp>/".
4. Save conversation memories as .txt files under "memory/"; read them first at the start of every conversation to align context.
5. Images embedded in spec documents must be reviewed as well — do not ignore them.
6. "aux/" holds table structures and field references for the spec.
7. Generate the program header comment from the spec document; copy document numbers verbatim.
8. Language-dependent values must use text elements / multi-language handling — no hard-coded literals.
9. Final code goes into "src/". The developer copies it into SAP manually (offline environment — the AI cannot reach SAP).

## Folder conventions
- \`docs/\`      spec documents (filled by "ABAP: Import Spec Document")
- \`src/\`       current program code
- \`backup/\`    timestamped snapshots before every change
- \`reference/\` existing programs for reference
- \`aux/\`       table structures, field descriptions
- \`memory/\`    conversation memories
- \`test-data/\`, \`test-reports/\`

## Spec document index
(imported via "ABAP: Import Spec Document")
`;
}

/**
 * Per-task README explaining the folder structure, generated in the code
 * language chosen at task creation. Fully localised for English,
 * Simplified and Traditional Chinese; other languages fall back to English.
 */
const TASK_README_BUILDERS = {
  en: (m) => `# ${m.taskName}

| | |
| --- | --- |
| Program | ${m.programName} |
| FS number | ${m.fsNo || '—'} |
| DWP number | ${m.dwpNo || '—'} |
| Description | ${m.description || '—'} |
| Code language | ${m.codeLanguage} |
| System | ${m.systemVersion} |
| Created | ${today()} |

## What goes where

| Folder | Purpose |
| --- | --- |
| \`docs/\` | Spec documents — FS spec, screenshots, related files. Import via "ABAP: Import Spec Document". |
| \`rules/rules.txt\` | The rules the AI must follow. Generated at creation; edit freely. |
| \`src/\` | Current program code. The final version to paste into SAP. |
| \`backup/<timestamp>/\` | Snapshots of the code before every change. Create via "ABAP: Backup Code". |
| \`reference/\` | Existing programs or code snippets for the AI to follow as reference. |
| \`memory/\` | Conversation memories ("ABAP: Save Conversation Memory"). Read these first at the start of every new conversation. |
| \`aux/\` | Table structures, field descriptions and other supporting data referenced by the spec. |
| \`test-data/\` | Test data, screenshots of selection screens, sample inputs. |
| \`test-reports/\` | Test results and sign-off records. |

## Working with AI

1. Paste the content of \`AI_PROMPT.md\` into your AI tool as the opening message.
2. The AI must read \`rules/rules.txt\` first; at the start of each new conversation it must read \`memory/\` to restore context.
3. Back up before every significant change; save a memory at the end of every conversation.
4. The final code goes into \`src/\` — paste it into SAP manually. This environment is offline; the AI cannot access SAP.
`,

  'zh-CN': (m) => `# ${m.taskName}

| | |
| --- | --- |
| 程序 | ${m.programName} |
| FS 编号 | ${m.fsNo || '—'} |
| DWP 编号 | ${m.dwpNo || '—'} |
| 简述 | ${m.description || '—'} |
| 代码语言 | ${m.codeLanguage} |
| 系统版本 | ${m.systemVersion} |
| 创建时间 | ${today()} |

## 各文件夹说明

| 文件夹 | 用途 |
| --- | --- |
| \`docs/\` | 开发文档——规格书、截图、相关资料。用命令 "ABAP: Import Spec Document" 导入。 |
| \`rules/rules.txt\` | AI 必须遵守的规则。创建时生成，可手工修改。 |
| \`src/\` | 当前程序代码。最终版本，负责贴回 SAP 系统。 |
| \`backup/<时间戳>/\` | 每次修改前的代码快照。用命令 "ABAP: Backup Code" 创建。 |
| \`reference/\` | 供 AI 参考的现有程序或代码片段。 |
| \`memory/\` | 对话记忆（命令 "ABAP: Save Conversation Memory"）。每次新对话开始前先让 AI 读取，恢复上下文。 |
| \`aux/\` | 开发文档对应的表结构、字段说明等辅助资料。 |
| \`test-data/\` | 测试数据、选择界面截图、示例输入。 |
| \`test-reports/\` | 测试结果与签收记录。 |

## AI 协作方式

1. 把 \`AI_PROMPT.md\` 的全文作为开场白发给你使用的 AI 工具。
2. AI 必须先读 \`rules/rules.txt\`；每轮新对话开始前必须先读 \`memory/\` 恢复上下文。
3. 每次重要修改前先备份；每轮对话结束保存记忆。
4. 最终代码放入 \`src/\`，手工贴回 SAP 系统。本环境为离线开发，AI 无法访问 SAP。
`,

  'zh-TW': (m) => `# ${m.taskName}

| | |
| --- | --- |
| 程式 | ${m.programName} |
| FS 編號 | ${m.fsNo || '—'} |
| DWP 編號 | ${m.dwpNo || '—'} |
| 簡述 | ${m.description || '—'} |
| 代碼語言 | ${m.codeLanguage} |
| 系統版本 | ${m.systemVersion} |
| 建立時間 | ${today()} |

## 各資料夾說明

| 資料夾 | 用途 |
| --- | --- |
| \`docs/\` | 開發文檔——規格書、截圖、相關資料。用命令 "ABAP: Import Spec Document" 匯入。 |
| \`rules/rules.txt\` | AI 必須遵守的規則。建立時產生，可手工修改。 |
| \`src/\` | 當前程式代碼。最終版本，負責貼回 SAP 系統。 |
| \`backup/<時間戳>/\` | 每次修改前的代碼快照。用命令 "ABAP: Backup Code" 建立。 |
| \`reference/\` | 供 AI 參考的現有程式或代碼片段。 |
| \`memory/\` | 對話記憶（命令 "ABAP: Save Conversation Memory"）。每次新對話開始前先讓 AI 讀取，恢復上下文。 |
| \`aux/\` | 開發文檔對應的表結構、欄位說明等輔助資料。 |
| \`test-data/\` | 測試資料、選擇畫面截圖、範例輸入。 |
| \`test-reports/\` | 測試結果與簽收記錄。 |

## AI 協作方式

1. 把 \`AI_PROMPT.md\` 的全文作為開場白貼給你使用的 AI 工具。
2. AI 必須先讀 \`rules/rules.txt\`；每輪新對話開始前必須先讀 \`memory/\` 恢復上下文。
3. 每次重要修改前先備份；每輪對話結束保存記憶。
4. 最終代碼放入 \`src/\`，手工貼回 SAP 系統。本環境為離線開發，AI 無法訪問 SAP。
`
};

function buildTaskReadme(meta) {
  const builder =
    meta.codeLanguage === '简体中文' ? TASK_README_BUILDERS['zh-CN']
    : meta.codeLanguage === '繁體中文' ? TASK_README_BUILDERS['zh-TW']
    : TASK_README_BUILDERS.en;
  return builder(meta);
}

function buildProgramStub(meta) {
  const line = '&' + '-'.repeat(68) + '*';
  const title = [
    meta.taskName,
    meta.fsNo && `FS: ${meta.fsNo}`,
    meta.dwpNo && `DWP: ${meta.dwpNo}`
  ].filter(Boolean).join(' — ');
  return `*${line}
*& Report  ${meta.programName}
*& ${title}
*& Description: ${meta.description || 'TBD'}
*& System: ${meta.systemVersion}
*& ${line.slice(1)}
REPORT ${meta.programName.toLowerCase()}.

* TODO: Develop according to "docs/" and "rules/rules.txt".
`;
}

function buildMigrationNotes(meta, sourceMeta) {
  return `# Migration Notes: ${sourceMeta.site || '?'} → ${meta.site}

- Program: ${meta.programName}
- Source task: ${sourceMeta.taskName} (site ${sourceMeta.site || 'N/A'})
- Migrated at: ${new Date().toISOString()}
- Code language changed: ${sourceMeta.codeLanguage} → ${meta.codeLanguage}

## Checklist before pasting into the target system
1. Convert all text elements / comment literals from "${sourceMeta.codeLanguage}" to "${meta.codeLanguage}".
2. Review hard-coded values (plant codes, storage locations, movement types, form names) — they usually differ per site.
3. Check printer / form settings (SAPScript, SmartForms, Smartform names are often locale-specific).
4. Check number, date and quantity formats for the target locale.
5. Confirm naming convention: ${meta.programPrefix}xx (program prefix may differ per site).
6. Verify against the target system (${meta.systemVersion}) — the AI cannot access it; validation is manual via the cloud desktop.
7. Rules have been regenerated for the target site: see "rules/rules.txt". Backup history starts fresh in this folder.
`;
}

/* ---------------- activation ---------------- */

/** @param {vscode.ExtensionContext} context */
function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('aow.newTask', newTask),
    vscode.commands.registerCommand('aow.importSpec', importSpec),
    vscode.commands.registerCommand('aow.backupCode', backupCode),
    vscode.commands.registerCommand('aow.saveMemory', saveMemory),
    vscode.commands.registerCommand('aow.genHeader', genHeader),
    vscode.commands.registerCommand('aow.addRule', addRule),
    vscode.commands.registerCommand('aow.migrateTask', migrateTask)
  );
}

function deactivate() {}

/* ---------------- command: new task ---------------- */

async function newTask() {
  const folder = await pickWorkspaceFolder();
  if (!folder) return;

  const taskName = await vscode.window.showInputBox({
    prompt: t('taskNamePrompt'),
    placeHolder: t('taskNamePlaceholder'),
    validateInput: (v) => (v && v.trim() ? undefined : t('taskNameEmpty')),
    ignoreFocusOut: true
  });
  if (!taskName) return;

  const prefix = getConfig().get('programPrefix') || 'Z';
  const progName = await vscode.window.showInputBox({
    prompt: t('progNamePrompt'),
    value: /^[ZY]/i.test(prefix) ? prefix + 'xx' : prefix.toUpperCase() + 'xx',
    validateInput: (v) =>
      /^[ZY][A-Z0-9_]{2,39}$/i.test(v || '') ? undefined : t('progNameInvalid'),
    ignoreFocusOut: true
  });
  if (!progName) return;

  const fsNo = await vscode.window.showInputBox({
    prompt: t('fsNoPrompt'),
    placeHolder: t('fsNoPlaceholder'),
    ignoreFocusOut: true
  });
  if (fsNo === undefined) return;

  const dwpNo = await vscode.window.showInputBox({
    prompt: t('dwpNoPrompt'),
    placeHolder: t('dwpNoPlaceholder'),
    ignoreFocusOut: true
  });
  if (dwpNo === undefined) return;

  const desc = await vscode.window.showInputBox({
    prompt: t('descPrompt'),
    placeHolder: t('descPlaceholder'),
    ignoreFocusOut: true
  });
  if (desc === undefined) return;

  // Code language and system release are independent choices (not bound to any site).
  const defLang = codeLanguage();
  const langSel = await vscode.window.showQuickPick(
    [defLang, ...COMMON_LANGUAGES.filter((l) => l !== defLang)].map((l) => ({
      label: l,
      picked: l === defLang,
      lang: l
    })),
    { placeHolder: t('langPrompt'), ignoreFocusOut: true }
  );
  if (!langSel) return;

  const defSys = getConfig().get('systemVersion') || SYSTEM_RELEASES[0];
  const sysSel = await vscode.window.showQuickPick(
    [defSys, ...SYSTEM_RELEASES.filter((s) => s !== defSys)].map((s) => ({
      label: s,
      picked: s === defSys,
      sys: s
    })),
    { placeHolder: t('sysPrompt'), ignoreFocusOut: true }
  );
  if (!sysSel) return;

  const taskRoot = path.join(folder.uri.fsPath, taskName.trim());
  if (fs.existsSync(taskRoot)) {
    const go = await vscode.window.showWarningMessage(
      `${t('folderExists')} ${taskRoot}`,
      { modal: true },
      t('useAnyway')
    );
    if (!go) return;
  }

  // 1. Standard directory tree (English names by convention)
  fs.mkdirSync(taskRoot, { recursive: true });
  for (const d of TASK_DIRS) fs.mkdirSync(path.join(taskRoot, d), { recursive: true });

  const meta = {
    taskName: taskName.trim(),
    programName: progName.toUpperCase(),
    fsNo: (fsNo || '').trim(),
    dwpNo: (dwpNo || '').trim(),
    description: (desc || '').trim(),
    codeLanguage: langSel.lang,
    programPrefix: getConfig().get('programPrefix') || 'Z',
    systemVersion: sysSel.sys,
    createdAt: new Date().toISOString()
  };

  // 2. Rules file (built-in + custom rules from settings)
  fs.writeFileSync(path.join(taskRoot, 'rules', 'rules.txt'), buildRules(meta), 'utf8');

  // 3. Task metadata
  fs.writeFileSync(path.join(taskRoot, TASK_META), JSON.stringify(meta, null, 2), 'utf8');

  // 4. AI brief (entry prompt for any AI tool)
  fs.writeFileSync(path.join(taskRoot, 'AI_PROMPT.md'), buildAiPrompt(meta), 'utf8');

  // 5. Folder guide, generated in the code language chosen above
  fs.writeFileSync(path.join(taskRoot, 'README.md'), buildTaskReadme(meta), 'utf8');

  // 6. Program stub in src/
  const stub = path.join(taskRoot, 'src', `${meta.programName}.abap`);
  if (!fs.existsSync(stub)) fs.writeFileSync(stub, buildProgramStub(meta), 'utf8');

  await vscode.commands.executeCommand('workbench.files.action.refreshFilesExplorer');
  const doc = await vscode.workspace.openTextDocument(path.join(taskRoot, 'README.md'));
  await vscode.window.showTextDocument(doc);
  vscode.window.showInformationMessage(`${t('taskCreated')} ${taskRoot}`);
}

/* ---------------- command: import spec document ---------------- */

async function importSpec() {
  const folder = await pickWorkspaceFolder();
  if (!folder) return;

  const picked = await vscode.window.showOpenDialog({
    canSelectFiles: true,
    canSelectFolders: false,
    canSelectMany: true,
    filters: {
      'Spec documents': ['docx', 'doc', 'pdf', 'xlsx', 'xls', 'txt', 'png', 'jpg', 'jpeg'],
      'All files': ['*']
    },
    title: t('pickSpec')
  });
  if (!picked || picked.length === 0) return;

  const taskRoot = await resolveTaskRoot();
  if (!taskRoot) return;

  const docsDir = path.join(taskRoot, 'docs');
  fs.mkdirSync(docsDir, { recursive: true });
  const imported = [];
  for (const uri of picked) {
    fs.copyFileSync(uri.fsPath, path.join(docsDir, path.basename(uri.fsPath)));
    imported.push(path.basename(uri.fsPath));
  }

  const promptFile = path.join(taskRoot, 'AI_PROMPT.md');
  if (fs.existsSync(promptFile)) {
    let content = fs.readFileSync(promptFile, 'utf8');
    const list = imported.map((f) => `- ${f} (imported ${today()})`).join('\n');
    if (content.includes('(imported via "ABAP: Import Spec Document")')) {
      content = content.replace('(imported via "ABAP: Import Spec Document")', list);
    } else {
      content += '\n' + list + '\n';
    }
    fs.writeFileSync(promptFile, content, 'utf8');
  }

  await vscode.commands.executeCommand('workbench.files.action.refreshFilesExplorer');
  vscode.window.showInformationMessage(`${imported.length} ${t('specImported')} ${imported.join(', ')}`);
}

/* ---------------- command: backup code ---------------- */

async function backupCode(uri) {
  let target = uri?.fsPath;
  if (!target) {
    const active = vscode.window.activeTextEditor?.document.uri.fsPath;
    if (active && active.toLowerCase().endsWith('.abap')) {
      target = active;
    } else {
      const folder = await pickWorkspaceFolder();
      if (!folder) return;
      const abapFiles = listFiles(folder.uri.fsPath, (f) => f.toLowerCase().endsWith('.abap'));
      if (abapFiles.length === 0) {
        vscode.window.showWarningMessage(t('noAbapFiles'));
        return;
      }
      const sel = await vscode.window.showQuickPick(
        abapFiles.map((f) => ({ label: path.basename(f), description: f, file: f })),
        { placeHolder: t('pickBackup') }
      );
      target = sel?.file;
    }
  }
  if (!target) return;

  const taskRoot = findTaskRoot(target);
  const destDir = taskRoot
    ? path.join(taskRoot, 'backup', timestamp())
    : path.join(path.dirname(target), 'backup', timestamp());
  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(target, path.join(destDir, path.basename(target)));
  vscode.window.showInformationMessage(`${t('backedUp')} ${path.join(destDir, path.basename(target))}`);
}

/* ---------------- command: save conversation memory ---------------- */

async function saveMemory(uri) {
  const taskRoot = await resolveTaskRoot(uri);
  if (!taskRoot) return;

  const memo = await vscode.window.showInputBox({
    prompt: t('memoryPrompt'),
    placeHolder: t('memoryPlaceholder'),
    ignoreFocusOut: true
  });
  if (!memo) return;

  const dir = path.join(taskRoot, 'memory');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `memory_${timestamp()}.txt`);
  const meta = readTaskMeta(taskRoot);
  fs.writeFileSync(
    file,
    `Task: ${meta?.taskName || path.basename(taskRoot)}\nProgram: ${meta?.programName || 'unknown'}\nSite: ${meta?.site || 'N/A'}\nTime: ${new Date().toLocaleString()}\n\n${memo}\n`,
    'utf8'
  );
  vscode.window.showInformationMessage(`${t('memorySaved')} ${file}`);
}

/* ---------------- command: generate program header ---------------- */

const HEADER_LABELS = {
  English: { report: 'Report', description: 'Description', system: 'System', version: 'Version', author: 'Author', note: 'Note' },
  '简体中文': { report: '报表', description: '说明', system: '系统', version: '版本', author: '作者', note: '备注' },
  '繁體中文': { report: '報表', description: '說明', system: '系統', version: '版本', author: '作者', note: '備註' }
};

async function genHeader() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage(t('noEditor'));
    return;
  }
  const filePath = editor.document.uri.fsPath;
  const meta = readTaskMeta(findTaskRoot(filePath) || filePath) || {};
  const L = HEADER_LABELS[meta.codeLanguage] || HEADER_LABELS.English;

  const progName = meta.programName ||
    path.basename(filePath).replace(/\.abap$/i, '').toUpperCase();
  const line = '&' + '-'.repeat(68) + '*';
  const header = `*${line}
*& ${L.report}  ${progName}
*& ${[meta.taskName, meta.fsNo && `FS: ${meta.fsNo}`, meta.dwpNo && `DWP: ${meta.dwpNo}`].filter(Boolean).join(' — ')}
*& ${L.description}: ${meta.description || 'TBD'}
*& ${L.system}: ${meta.systemVersion || getConfig().get('systemVersion') || 'ECC 6.0'}
*& ${L.version}: V1.0    Date: ${today()}    ${L.author}:
*& ${L.note}: AI-generated from the spec documents — review before activating in SAP.
*& ${line.slice(1)}
`;

  await editor.edit((eb) => eb.insert(editor.selection.active, header));
}

/* ---------------- command: add custom rule ---------------- */

async function addRule() {
  const rule = await vscode.window.showInputBox({
    prompt: t('rulePrompt'),
    placeHolder: t('rulePlaceholder'),
    ignoreFocusOut: true
  });
  if (!rule) {
    vscode.window.showInformationMessage(t('nothing'));
    return;
  }
  const cfg = getConfig();
  const rules = cfg.get('customRules') || [];
  await cfg.update('customRules', [...rules, rule], vscode.ConfigurationTarget.Global);
  vscode.window.showInformationMessage(`${t('ruleAdded')} ${rule}`);
}

/* ---------------- command: migrate task to another site ---------------- */

async function migrateTask(uri) {
  const taskRoot = await resolveTaskRoot(uri);
  if (!taskRoot) return;
  const meta = readTaskMeta(taskRoot);
  if (!meta) {
    vscode.window.showWarningMessage(t('noTaskFound'));
    return;
  }

  const sites = getSites().filter((s) => s.name !== meta.site);
  if (sites.length === 0) {
    vscode.window.showWarningMessage('No other sites defined. Edit "aow.sites" in settings.');
    return;
  }
  const sel = await vscode.window.showQuickPick(
    sites.map((s) => ({
      label: s.name,
      description: `${s.codeLanguage} · ${s.systemVersion} · prefix ${s.programPrefix || getConfig().get('programPrefix')}`,
      site: s
    })),
    { placeHolder: t('migratePickSite') }
  );
  if (!sel) return;
  const target = sel.site;

  const destRoot = `${taskRoot}_${target.name}`;
  if (fs.existsSync(destRoot)) {
    vscode.window.showWarningMessage(`${t('migrateExists')} ${destRoot}`);
    return;
  }

  // Copy the task tree; backup history stays with the source task
  copyDir(taskRoot, destRoot, ['backup', '.git']);

  const newMeta = {
    ...meta,
    site: target.name,
    codeLanguage: target.codeLanguage || meta.codeLanguage,
    programPrefix: target.programPrefix || meta.programPrefix,
    systemVersion: target.systemVersion || meta.systemVersion,
    migratedFrom: meta.site,
    migratedAt: new Date().toISOString()
  };
  fs.writeFileSync(path.join(destRoot, TASK_META), JSON.stringify(newMeta, null, 2), 'utf8');

  // Regenerate rules for the target site
  fs.writeFileSync(path.join(destRoot, 'rules', 'rules.txt'), buildRules(newMeta), 'utf8');

  // Migration checklist
  fs.writeFileSync(path.join(destRoot, 'MIGRATION.md'), buildMigrationNotes(newMeta, meta), 'utf8');

  await vscode.commands.executeCommand('workbench.files.action.refreshFilesExplorer');
  vscode.window.showInformationMessage(`${t('migrated')} ${target.name} — ${destRoot}`);
}

/* ---------------- defaults ---------------- */

const DEFAULT_SITES = [
  { name: 'TEST-CN', codeLanguage: '简体中文', programPrefix: 'ZRMMW15', systemVersion: 'ECC 6.0' },
  { name: 'TEST-TW', codeLanguage: '繁體中文', programPrefix: 'ZRMMW15', systemVersion: 'ECC 6.0' },
  { name: 'TEST-EN', codeLanguage: 'English', programPrefix: 'ZRMMW15', systemVersion: 'S/4HANA' }
];

const DEFAULT_RULES = `1. Follow the development standards strictly.
2. All comments and UI texts must be in {CODE_LANGUAGE}. Never mix languages.
3. Target system release: {SYSTEM_VERSION} (adjust if needed).
4. Before every code change, create a timestamped folder under "backup/" and save the current version there.
5. Save all AI conversation memories as .txt files under "memory/".
6. At the start of every conversation, read the "memory/" folder first to align context.
7. The final code goes into "src/"; the developer copies it into SAP manually.
8. Images embedded in spec documents must be reviewed, not ignored.
9. "aux/" contains table structures and field references for the spec.
10. The program header comment is generated from the spec document; copy document numbers verbatim.
11. Language-dependent values must use text elements / multi-language handling — no hard-coded literals.
12. Program naming convention: {PREFIX}xx.
13. This environment is offline — the AI cannot connect to SAP; all in-system verification is done by the developer via the cloud desktop.
`;

module.exports = { activate, deactivate };
