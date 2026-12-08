// ABAP Offline Workbench — 離線 ABAP AI 開發工作台
// 核心思路：本地維護「任務目錄 + 規則 + 開發文檔 + 記憶 + 備份」，
// 由 AI（任意工具）根據規則與文檔產出代碼，用戶再貼回雲桌面上的 SAP 系統。
const vscode = require('vscode');
const fs = require('fs');
const path = require('path');

const TASK_META = '.aow-task.json';
const TASK_DIRS = [
  '開發文檔',
  '規則',
  '修改代碼',
  '備份代碼',
  '參考代碼',
  '記憶',
  '輔助資料',
  '測試數據',
  '測試報告'
];

/** @param {vscode.ExtensionContext} context */
function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('aow.newTask', newTask),
    vscode.commands.registerCommand('aow.importSpec', importSpec),
    vscode.commands.registerCommand('aow.backupCode', backupCode),
    vscode.commands.registerCommand('aow.saveMemory', saveMemory),
    vscode.commands.registerCommand('aow.genHeader', genHeader)
  );
}

function deactivate() {}

/* ---------------- 工具函數 ---------------- */

function getConfig() {
  return vscode.workspace.getConfiguration('aow');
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
    vscode.window.showErrorMessage('請先打開一個工作區文件夾（File → Open Folder）。');
    return undefined;
  }
  if (folders.length === 1) return folders[0];
  const picked = await vscode.window.showWorkspaceFolderPick({ placeHolder: '選擇任務所在的工作區' });
  return picked || undefined;
}

/** 從某個文件路徑向上尋找任務根目錄（含 .aow-task.json） */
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

function loadRulesTemplate() {
  const custom = getConfig().get('rulesTemplatePath');
  if (custom && fs.existsSync(custom)) {
    return fs.readFileSync(custom, 'utf8');
  }
  const builtin = path.join(__dirname, 'templates', 'rules-zh-tw.txt');
  if (fs.existsSync(builtin)) return fs.readFileSync(builtin, 'utf8');
  return DEFAULT_RULES;
}

/* ---------------- 命令：新建開發任務 ---------------- */

async function newTask() {
  const folder = await pickWorkspaceFolder();
  if (!folder) return;

  const taskName = await vscode.window.showInputBox({
    prompt: '任務名稱（將以此為文件夾名）',
    placeHolder: '例如：列印撿料單',
    validateInput: (v) => (v && v.trim() ? undefined : '任務名稱不能為空'),
    ignoreFocusOut: true
  });
  if (!taskName) return;

  const prefix = getConfig().get('programPrefix') || 'ZRMMW15';
  const progName = await vscode.window.showInputBox({
    prompt: '程式名稱（自訂程式請以 Z / Y 開頭）',
    value: prefix + 'xx',
    validateInput: (v) =>
      /^[ZY][A-Z0-9_]{2,39}$/i.test(v || '') ? undefined : '程式名稱須以 Z 或 Y 開頭，僅含字母、數字、底線',
    ignoreFocusOut: true
  });
  if (!progName) return;

  const specNo = await vscode.window.showInputBox({
    prompt: '開發文檔編號（FS 編號 / DWP 編號，可留空）',
    placeHolder: '例如：FS040 或 DWP123456',
    ignoreFocusOut: true
  });
  if (specNo === undefined) return;

  const desc = await vscode.window.showInputBox({
    prompt: '任務簡述（可留空）',
    placeHolder: '例如：列印揀料單報表開發',
    ignoreFocusOut: true
  });
  if (desc === undefined) return;

  const taskRoot = path.join(folder.uri.fsPath, taskName.trim());
  if (fs.existsSync(taskRoot)) {
    const overwrite = await vscode.window.showWarningMessage(
      `文件夾已存在：${taskRoot}`,
      { modal: true },
      '繼續使用該文件夾'
    );
    if (!overwrite) return;
  }

  // 1. 建立標準目錄
  fs.mkdirSync(taskRoot, { recursive: true });
  for (const d of TASK_DIRS) fs.mkdirSync(path.join(taskRoot, d), { recursive: true });

  // 2. 規則文件
  const rules = loadRulesTemplate()
    .replace(/\{PREFIX\}/g, prefix)
    .replace(/\{SYSTEM_VERSION\}/g, getConfig().get('systemVersion') || 'ECC 6.0')
    .replace(/\{LANGUAGE\}/g, getConfig().get('language') || '繁體中文')
    .replace(/\{PROGRAM\}/g, progName.toUpperCase());
  fs.writeFileSync(path.join(taskRoot, '規則', '基礎規則.txt'), rules, 'utf8');

  // 3. 任務元數據
  const meta = {
    taskName: taskName.trim(),
    programName: progName.toUpperCase(),
    specNo: (specNo || '').trim(),
    description: (desc || '').trim(),
    systemVersion: getConfig().get('systemVersion') || 'ECC 6.0',
    language: getConfig().get('language') || '繁體中文',
    createdAt: new Date().toISOString()
  };
  fs.writeFileSync(path.join(taskRoot, TASK_META), JSON.stringify(meta, null, 2), 'utf8');

  // 4. AI 指令文件（貼給任意 AI 的入口提示）
  fs.writeFileSync(path.join(taskRoot, 'AI指令.md'), buildAiPrompt(meta), 'utf8');

  // 5. 修改代碼夾中放一個佔位文件
  const stub = path.join(taskRoot, '修改代碼', `${progName.toUpperCase()}.abap`);
  if (!fs.existsSync(stub)) fs.writeFileSync(stub, buildProgramStub(meta), 'utf8');

  // 6. 刷新並打開
  await vscode.commands.executeCommand('workbench.files.action.refreshFilesExplorer');
  const doc = await vscode.workspace.openTextDocument(path.join(taskRoot, 'AI指令.md'));
  await vscode.window.showTextDocument(doc);
  vscode.window.showInformationMessage(`開發任務已創建：${taskRoot}`);
}

function buildAiPrompt(meta) {
  return `# ${meta.taskName} — AI 開發指令

## 任務資訊
- 程式名稱：${meta.programName}
- 開發文檔編號：${meta.specNo || '（待補充）'}
- 任務簡述：${meta.description || '（待補充）'}
- 目標系統：${meta.systemVersion}
- 語言要求：${meta.language}

## 給 AI 的固定要求（摘自「規則/基礎規則.txt」）
1. 嚴格按照開發規範編碼，遵循本目錄下的規則文件。
2. 所有註釋與界面文本統一使用${meta.language}，禁止混用。
3. 每次修改前，先把當前代碼備份到「備份代碼/<時間戳>/」。
4. 與 AI 的對話記憶保存為 txt 放入「記憶/」，每次對話開始前先讀取記憶對齊狀態。
5. 開發文檔中的圖片需要一併參考，不可忽略。
6. 「輔助資料/」中有開發文檔對應數據表的具體字段參考。
7. 程式頂部註釋根據開發文檔自動生成。
8. 特殊取值需做多語言處理，禁止硬編碼。
9. 最終代碼放入「修改代碼/」，由用戶複製後貼回 SAP 系統（本環境離線，AI 無法連接 SAP）。

## 目錄約定
- \`開發文檔/\`：開發規格書（docx/pdf/xlsx/截圖）
- \`修改代碼/\`：當前版本的程式代碼
- \`備份代碼/\`：每次修改前的時間戳快照
- \`參考代碼/\`：可參考的現有程序
- \`輔助資料/\`：表結構、字段說明等
- \`記憶/\`：AI 對話記憶
- \`測試數據/\`、\`測試報告/\`：測試相關資料

## 開發文檔索引
（使用「ABAP: 導入開發文檔」命令後自動更新）
`;
}

function buildProgramStub(meta) {
  const line = '&' + '-'.repeat(68) + '*';
  return `*${line}
*& Report  ${meta.programName}
*& ${meta.taskName}${meta.specNo ? '（' + meta.specNo + '）' : ''}
*& 說明：${meta.description || '待補充'}
*& 系統：${meta.systemVersion}
*& ${line.slice(1)}
REPORT ${meta.programName.toLowerCase()}.

* TODO: 根據「開發文檔」與「規則/基礎規則.txt」開始開發。
`;
}

/* ---------------- 命令：導入開發文檔 ---------------- */

async function importSpec() {
  const folder = await pickWorkspaceFolder();
  if (!folder) return;

  const picked = await vscode.window.showOpenDialog({
    canSelectFiles: true,
    canSelectFolders: false,
    canSelectMany: true,
    filters: {
      '開發文檔': ['docx', 'doc', 'pdf', 'xlsx', 'xls', 'txt', 'png', 'jpg', 'jpeg'],
      '所有文件': ['*']
    },
    title: '選擇要導入的開發文檔'
  });
  if (!picked || picked.length === 0) return;

  // 找任務根目錄：優先在當前打開的文件附近找，否則讓用戶選
  let taskRoot;
  const active = vscode.window.activeTextEditor?.document.uri.fsPath;
  if (active) taskRoot = findTaskRoot(active);
  if (!taskRoot) {
    const roots = findAllTaskRoots(folder.uri.fsPath);
    if (roots.length === 1) {
      taskRoot = roots[0];
    } else if (roots.length > 1) {
      const sel = await vscode.window.showQuickPick(
        roots.map((r) => ({ label: path.basename(r), description: r, root: r })),
        { placeHolder: '選擇目標開發任務' }
      );
      taskRoot = sel?.root;
    }
  }
  if (!taskRoot) {
    vscode.window.showWarningMessage('未找到開發任務（缺少 .aow-task.json），請先用「新建開發任務」。');
    return;
  }

  const specDir = path.join(taskRoot, '開發文檔');
  fs.mkdirSync(specDir, { recursive: true });
  const imported = [];
  for (const uri of picked) {
    const dest = path.join(specDir, path.basename(uri.fsPath));
    fs.copyFileSync(uri.fsPath, dest);
    imported.push(path.basename(uri.fsPath));
  }

  // 更新 AI指令.md 的文檔索引
  const promptFile = path.join(taskRoot, 'AI指令.md');
  if (fs.existsSync(promptFile)) {
    let content = fs.readFileSync(promptFile, 'utf8');
    const list = imported.map((f) => `- ${f}（導入於 ${today()}）`).join('\n');
    if (content.includes('（使用「ABAP: 導入開發文檔」命令後自動更新）')) {
      content = content.replace('（使用「ABAP: 導入開發文檔」命令後自動更新）', list);
    } else {
      content += '\n' + list + '\n';
    }
    fs.writeFileSync(promptFile, content, 'utf8');
  }

  await vscode.commands.executeCommand('workbench.files.action.refreshFilesExplorer');
  vscode.window.showInformationMessage(`已導入 ${imported.length} 個文檔到「開發文檔/」：${imported.join('、')}`);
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
    return roots; // 不再向下遞迴
  }
  for (const e of entries) {
    if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules') {
      roots.push(...findAllTaskRoots(path.join(dir, e.name), depth - 1));
    }
  }
  return roots;
}

/* ---------------- 命令：備份代碼 ---------------- */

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
        vscode.window.showWarningMessage('工作區中沒有 .abap 文件。');
        return;
      }
      const sel = await vscode.window.showQuickPick(
        abapFiles.map((f) => ({ label: path.basename(f), description: f, file: f })),
        { placeHolder: '選擇要備份的 .abap 文件' }
      );
      target = sel?.file;
    }
  }
  if (!target) return;

  const taskRoot = findTaskRoot(target);
  const stamp = timestamp();
  const destDir = taskRoot
    ? path.join(taskRoot, '備份代碼', stamp)
    : path.join(path.dirname(target), '備份代碼', stamp);
  fs.mkdirSync(destDir, { recursive: true });
  const dest = path.join(destDir, path.basename(target));
  fs.copyFileSync(target, dest);
  vscode.window.showInformationMessage(`已備份：${dest}`);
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
    if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules' && e.name !== '備份代碼') {
      out.push(...listFiles(full, filter, depth - 1));
    } else if (e.isFile() && filter(e.name)) {
      out.push(full);
    }
  }
  return out;
}

/* ---------------- 命令：保存對話記憶 ---------------- */

async function saveMemory(uri) {
  let taskRoot = uri?.fsPath ? findTaskRoot(uri.fsPath) : undefined;
  if (!taskRoot) {
    const active = vscode.window.activeTextEditor?.document.uri.fsPath;
    if (active) taskRoot = findTaskRoot(active);
  }
  if (!taskRoot) {
    const folder = await pickWorkspaceFolder();
    if (!folder) return;
    const roots = findAllTaskRoots(folder.uri.fsPath);
    if (roots.length === 0) {
      vscode.window.showWarningMessage('未找到開發任務，請先用「新建開發任務」。');
      return;
    }
    const sel = await vscode.window.showQuickPick(
      roots.map((r) => ({ label: path.basename(r), description: r, root: r })),
      { placeHolder: '選擇要保存記憶的開發任務' }
    );
    taskRoot = sel?.root;
  }
  if (!taskRoot) return;

  const memo = await vscode.window.showInputBox({
    prompt: '輸入本次對話記憶摘要（時間會自動記錄）',
    placeHolder: '例如：已完成取數邏輯，下一步處理打印格式',
    ignoreFocusOut: true
  });
  if (!memo) return;

  const dir = path.join(taskRoot, '記憶');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `memory_${timestamp()}.txt`);
  const meta = readTaskMeta(taskRoot);
  fs.writeFileSync(
    file,
    `任務：${meta?.taskName || path.basename(taskRoot)}\n程式：${meta?.programName || '未知'}\n時間：${new Date().toLocaleString()}\n\n${memo}\n`,
    'utf8'
  );
  vscode.window.showInformationMessage(`記憶已保存：${file}`);
}

/* ---------------- 命令：生成程式頭註釋 ---------------- */

async function genHeader() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage('請先打開一個 .abap 文件。');
    return;
  }
  const filePath = editor.document.uri.fsPath;
  const taskRoot = findTaskRoot(filePath);
  const meta = taskRoot ? readTaskMeta(taskRoot) : undefined;

  const progName = meta?.programName ||
    path.basename(filePath).replace(/\.abap$/i, '').toUpperCase();
  const specNo = meta?.specNo || '';
  const desc = meta?.description || meta?.taskName || '';

  const line = '&' + '-'.repeat(68) + '*';
  const title = [meta?.taskName, specNo && `文檔編號：${specNo}`].filter(Boolean).join('　');
  const header = `*${line}
*& Report  ${progName}
*& ${title}
*& 說明：${desc || '待補充'}
*& 系統：${meta?.systemVersion || getConfig().get('systemVersion') || 'ECC 6.0'}
*& 版本：V1.0    日期：${today()}    作者：
*& 備註：本程式由 AI 依據開發文檔輔助生成，請貼回系統前人工覆核。
*& ${line.slice(1)}
`;

  const pos = editor.selection.active;
  await editor.edit((eb) => eb.insert(pos, header));
}

/* ---------------- 內建規則模板（備用） ---------------- */

const DEFAULT_RULES = `1. 嚴格按照開發規範編碼
2. 所有註釋與界面文本統一使用{LANGUAGE}，禁止混用
3. 目標系統版本：{SYSTEM_VERSION}
4. 每次修改代碼前，先在「備份代碼」下建立時間戳資料夾存放歷史版本
5. 與 AI 的對話記憶保存為 txt 放入「記憶」資料夾，避免遺忘
6. 每次對話開始前先讀取「記憶」資料夾，確保狀態對齊
7. 最終代碼放入「修改代碼」資料夾
8. 開發文檔中的圖片需一併參考，不可忽略
9. 「輔助資料」中有開發文檔對應數據表的具體字段參考
10. 程式頂部註釋根據開發文檔自動生成，文檔編號直接複製
11. 特殊取值需做多語言處理，禁止硬編碼
12. 程式名稱規則：{PREFIX}xx
`;

module.exports = { activate, deactivate };
