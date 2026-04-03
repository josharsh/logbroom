# Change Log

All notable changes to the "LogBroom" extension will be documented in this file.

## [0.1.2] - 2025-01-17

### Fixed
- Fixed logo whitespace issue for better marketplace display
- Improved logo centering and removed rounded corners

## [0.1.1] - 2025-01-17

### Changed
- Improved extension logo - cleaner, more professional design
- Better visual appearance in VSCode Marketplace

## [0.1.0] - 2025-01-15

### Initial Release

#### Features
- ✅ Git-aware scanning of staged files
- ✅ 16 built-in debug log patterns
- ✅ Custom pattern creation and management
- ✅ Pattern import/export for team sharing
- ✅ Interactive log removal with review mode
- ✅ Status bar integration showing log count
- ✅ Editor decorations highlighting matched logs
- ✅ Multi-language support (JS, TS, Python, Go, Rust, and more)
- ✅ Safe removal with verification
- ✅ Configurable file types and exclusion paths
- ✅ Pattern testing and validation

#### Commands
- Scan Staged Files for Debug Logs
- Clean Debug Logs from Staged Files
- Scan Current File for Debug Logs
- Manage Debug Patterns
- Test Pattern Against Current File

#### Keybindings
- `Cmd+Shift+L` / `Ctrl+Shift+L` - Scan staged files
- `Cmd+Alt+L` / `Ctrl+Alt+L` - Scan current file

#### Built-in Patterns
- Emoji debug logs (🐛, 🔥, 👀)
- DEBUG prefix logs
- TMP/XXX markers
- Commented console.log and debugger statements
- Python debug prints
- Go debug println
- Rust debug println
- And more...

### Known Issues
- Git hook installation not yet implemented
- Statistics dashboard not yet implemented
- Pattern suggestions not yet implemented

---

## Future Releases

### [0.2.0] - Planned
- Pre-commit git hook installation
- Statistics and analytics dashboard
- Pattern usage tracking
- Enhanced pattern editor with live preview

### [0.3.0] - Planned
- AI-powered pattern suggestions
- CI/CD integration examples
- Team analytics
- Auto-fix on save option

---

Check [README.md](README.md) for detailed documentation.
