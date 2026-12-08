# Change Log

## 0.3.1

- Site presets renamed to TEST-CN / TEST-TW / TEST-EN to make clear they are examples — replace them with real sites in `aow.sites`.
- Task creation now also generates a README inside the task folder explaining every folder's purpose; generated in the code language chosen at creation (fully localised for English / 简体中文 / 繁體中文, English fallback for other languages).

## 0.3.0

- Code language and system release are now independent per-task dropdowns at task creation (no longer bound to sites).
- Code language expanded to 19 common languages; system release offered as a dropdown (ECC 6.0 / S/4HANA ...).
- FS number and DWP number are separate metadata fields, shown in AI_PROMPT.md, program stubs and generated headers.
- README Chinese section now in Simplified Chinese.

## 0.2.0

- Full English rewrite of the extension and all generated files; generated folder tree is now English-named (`docs/`, `rules/`, `src/`, `backup/`, `reference/`, `memory/`, `aux/`, `test-data/`, `test-reports/`).
- Extension UI localisation: `aow.uiLanguage` (English / 简体中文).
- New `aow.codeLanguage` setting — dropdown with all common languages, injected into the generated rules so the AI writes comments/UI texts in the chosen language.
- New `ABAP: Add Custom Rule` command — quick-add rules to `aow.customRules`, appended to every generated rules file.
- New `ABAP: Migrate Task to Another Site` command — multi-site migration (e.g. CN → TW): copies the task, rewrites rules for the target site and generates a `MIGRATION.md` checklist.
- New `aow.sites` setting — per-site code language, program prefix and system version.

## 0.1.0

- Initial version: task scaffolding, spec import, code backup, conversation memory, program header generation, basic ABAP syntax highlighting and snippets.
