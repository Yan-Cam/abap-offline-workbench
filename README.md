# ABAP Offline Workbench

An **offline ABAP AI development workbench** — for teams that cannot (or do not want to) let an AI tool connect to their SAP system:

- SAP is only reachable through a VPN + cloud desktop, so the local machine cannot talk to the system directly;
- compliance rules forbid plugging AI tools into DEV/QAS/PRD;
- but you still want AI-assisted ABAP development.

This extension turns a local folder into a standard AI workbench: **scaffold a task → generate the rules file → import spec documents → let any AI tool develop against them → manage backups & memories → paste the result back into SAP**. Everything stays on your machine.

## Features

| Command | What it does |
| --- | --- |
| `ABAP: New Development Task` | Ask for program name, spec number, description and site; creates the standard English-named folder tree, `rules/rules.txt`, `AI_PROMPT.md` and a program stub |
| `ABAP: Import Spec Document` | Copies spec documents (docx/pdf/xlsx/screenshots) into `docs/` and updates the document index in `AI_PROMPT.md` |
| `ABAP: Backup Code` | Saves the current `.abap` into `backup/<timestamp>/` (also available from the Explorer right-click menu) |
| `ABAP: Save Conversation Memory` | Writes the conversation summary to `memory/memory_<timestamp>.txt`; read it first next time to align context |
| `ABAP: Generate Program Header` | Inserts a program header comment based on task metadata (right-click in the editor) |
| `ABAP: Add Custom Rule` | Quick-add a rule to `aow.customRules`; it is appended to every generated rules file |
| `ABAP: Migrate Task to Another Site` | Multi-site migration: copies the task to `<task>_<SITE>`, rewrites rules for the target site (language, prefix, system version) and writes a `MIGRATION.md` checklist |

Bundled extras:

- Basic ABAP syntax highlighting, comment configuration and snippets (`aowheader`, `sel`, `loop`, `form`);
- UI of the extension itself is localised — English / 简体中文 (`aow.uiLanguage`);
- The full rules template can be replaced with your company's standard via `aow.rulesTemplatePath`.

## Task folder structure

```
<workspace>/<task-name>/
├── .aow-task.json      ← task metadata (program, spec no., site, code language...)
├── AI_PROMPT.md        ← entry prompt for any AI tool: rules summary + doc index
├── docs/               ← spec documents (filled by "Import Spec Document")
├── rules/rules.txt     ← AI rules (generated; editable afterwards)
├── src/                ← current program code
├── backup/<timestamp>/ ← snapshot before every change
├── reference/          ← existing programs for reference
├── memory/             ← conversation memories
├── aux/                ← table structures, field references
├── test-data/
└── test-reports/
```

## Typical workflow

1. `Ctrl+Shift+P` → `ABAP: New Development Task`, enter program name (e.g. `ZRMMW1520`), FS number, pick a site.
2. Drop the spec into `docs/`, or run `ABAP: Import Spec Document`.
3. Open `AI_PROMPT.md`, copy everything, paste it into whatever AI tool you use.
4. Before each significant change run `ABAP: Backup Code`; at the end of each conversation run `ABAP: Save Conversation Memory`.
5. Final code lives in `src/` — paste it into SAP (SE38/SE80) on the cloud desktop, activate and test.

## Multi-site migration

For programs developed at one site and rolled out to another (e.g. `Z001` developed at the **CN** site, then migrated to the **TW** site):

1. Define your sites in `aow.sites` (name, code language, program prefix, system version) — CN / TW / EN are preconfigured.
2. Run `ABAP: Migrate Task to Another Site`, pick the target site.
3. The extension creates `<task>_<SITE>` with fresh metadata, site-specific rules (language, naming convention, system release) and a `MIGRATION.md` checklist covering text-element conversion, hard-coded values, printer/form settings and locale formats. Backup history stays with the source task.

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| `aow.uiLanguage` | `English` | UI language of the extension (English / 简体中文) |
| `aow.codeLanguage` | `English` | Language for code comments and UI texts — dropdown with all common languages |
| `aow.programPrefix` | `ZRMMW15` | Default custom program prefix |
| `aow.systemVersion` | `ECC 6.0` | Default target SAP release |
| `aow.customRules` | `[]` | Custom rules appended to every generated rules file |
| `aow.sites` | CN / TW / EN | Site definitions for multi-site development & migration |
| `aow.rulesTemplatePath` | `""` | Path to a company-specific rules template |

## Offline guarantee

This extension **never connects to any SAP system** and never uploads code or documents — everything lives in your local workspace. Suitable for teams with strict compliance requirements.

## License

MIT
