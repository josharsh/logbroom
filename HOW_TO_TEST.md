# How to Test LogBroom

Complete guide for testing the extension in VSCode Extension Development Host.

## Prerequisites

✅ VSCode installed
✅ Node.js installed
✅ Git installed

## Quick Start

### 1. Open the Extension in VSCode

```bash
cd /Users/josharsh/Development/vscode_plugins/make-logs-go-away
code .
```

### 2. Launch Extension Development Host

**Option A: Keyboard Shortcut**
- Press `F5`

**Option B: Menu**
- Go to Run > Start Debugging
- Or click the green play button in the Debug panel

**Option C: Command Palette**
- `Cmd+Shift+P` → "Debug: Start Debugging"

This will open a new VSCode window titled **"[Extension Development Host]"** with LogBroom loaded.

### 3. Open the Test Workspace

In the Extension Development Host window:

```bash
# File > Open Folder
# Navigate to:
/Users/josharsh/Development/vscode_plugins/make-logs-go-away/test-workspace
```

### 4. Initialize Git

Open Terminal in the test-workspace:

```bash
git init
git config user.name "Test User"
git config user.email "test@example.com"
```

### 5. Run Your First Test

```bash
# Stage the sample file
git add sample.ts

# Press Cmd+Shift+L (or Ctrl+Shift+L on Windows/Linux)
# You should see: "Found 10 debug logs across 1 file"
```

## Complete Test Suite

### Test 1: Basic Scanning

**Goal:** Verify that LogBroom can find debug logs in staged files.

```bash
git add sample.ts
```

Press `Cmd+Shift+L`

**Expected:**
- Notification: "Found 10 debug logs across 1 file"
- Status bar shows: "$(alert) 10 debug logs!"

**Verify:**
The extension found these patterns:
- 2× 🐛 emoji logs
- 1× 👀 emoji log
- 1× 🔥 emoji log
- 1× DEBUG prefix
- 1× XXX marker
- 1× TMP marker
- 1× commented debugger
- 1× /// triple slash
- 1× TODO log

### Test 2: Remove All Logs

**Goal:** Verify safe log removal.

After Test 1, click "Remove All" in the dialog.

**Expected:**
- Progress notification: "Removing debug logs..."
- Success message: "✓ Removed 10 debug logs from 1 files"
- `sample.ts` is modified
- `sample.ts` is automatically re-staged
- Status bar shows: "$(pass) LogBroom"

**Verify:**
```bash
git diff --staged
```

You should see 10 lines removed (the debug logs).

### Test 3: Review Each Log

**Goal:** Verify interactive review mode.

```bash
# Reset the file
git checkout -- sample.ts
git add sample.ts
```

Press `Cmd+Shift+L`, choose "Review Each"

**Expected:**
- Shows QuickPick: "Review Debug Logs (1/10)"
- Shows file, line number, and log content
- Options: Remove, Keep, Skip File, Remove All Remaining, Cancel

**Verify:**
- Choose "Remove This Log" → Next log appears
- Choose "Keep This Log" → Next log appears (log stays in file)
- Choose "Remove All Remaining" → All remaining logs removed

### Test 4: Preview Changes

**Goal:** Verify diff preview.

```bash
# Reset again
git checkout -- sample.ts
git add sample.ts
```

Press `Cmd+Shift+L`, choose "Preview Changes"

**Expected:**
- Opens a diff view showing what will be removed
- Left side: current file
- Right side: file after cleanup

### Test 5: Clean File Detection

**Goal:** Verify no false positives.

```bash
git add clean.ts
```

Press `Cmd+Shift+L`

**Expected:**
- Message: "✓ No debug logs found in staged files!"
- Status bar: "$(pass) LogBroom"

**Verify:**
`clean.ts` contains legitimate production logs that should NOT be detected:
- `console.info()` - OK
- `console.error()` - OK
- `console.warn()` - OK
- Logger class methods - OK

### Test 6: Scan Current File (Unstaged)

**Goal:** Verify scanning without staging.

Open `sample.ts` in the editor (don't stage it).

Press `Cmd+Alt+L`

**Expected:**
- Message: "Found 10 debug logs in current file"
- Editor shows orange decorations on matched lines
- Hover over a matched line → Shows pattern info

### Test 7: Pattern Management

**Goal:** Verify pattern enable/disable.

1. Press `Cmd+Shift+P`
2. Run: "LogBroom: Manage Debug Patterns"

**Expected:**
- Shows list of all patterns
- Enabled patterns have `$(check)` icon
- Disabled patterns have `$(circle-outline)` icon

**Test:**
- Click on "🐛 Emoji Bug Logs" to disable it
- Stage `sample.ts` and scan again
- **Expected:** Only 8 logs found (the 2 emoji bug logs should be skipped)

### Test 8: Add Custom Pattern

**Goal:** Verify custom pattern creation.

1. Run: "LogBroom: Manage Debug Patterns"
2. Select "$(add) Add New Pattern"
3. Enter:
   - Name: "Test Pattern"
   - Pattern: `console\.log\(['"]TEST:`
   - Description: "My test pattern"

**Add this line to sample.ts:**
```typescript
console.log('TEST: custom pattern');
```

Stage and scan.

**Expected:**
- Now finds 11 logs (10 original + 1 custom)

### Test 9: Test Pattern Command

**Goal:** Verify pattern testing.

1. Open `sample.ts`
2. Run: "LogBroom: Test Pattern Against Current File"
3. Enter: `console\.log\(['"]🐛`

**Expected:**
- Message: "Found 2 matches in current file"

### Test 10: Multiple Files

**Goal:** Verify multi-file scanning.

```bash
cp sample.ts sample2.ts
git add sample.ts sample2.ts
```

Press `Cmd+Shift+L`

**Expected:**
- "Found 20 debug logs across 2 files"
- Status bar: "$(alert) 20 debug logs!"

### Test 11: Status Bar Integration

**Goal:** Verify status bar updates.

**Test Scenario:**

| State | Expected Status Bar |
|-------|-------------------|
| No git repo | "$(question) LogBroom" |
| Git repo, no staged files | "$(info) No staged files" |
| Clean files staged | "$(pass) LogBroom" |
| 1-5 logs in staged | "$(warning) X debug logs" |
| 6+ logs in staged | "$(alert) X debug logs!" |

**Verify:**
- Click status bar item → triggers scan

### Test 12: Editor Decorations

**Goal:** Verify visual highlighting.

1. Enable: Settings → "logbroom.highlightInEditor": true
2. Open `sample.ts`
3. Stage it and scan

**Expected:**
- Matched lines have orange background
- Hover shows: "Debug Log Detected" with pattern name
- Overview ruler shows orange marks

### Test 13: File Type Filtering

**Goal:** Verify file type restrictions.

1. Settings → "logbroom.fileTypes": [".ts", ".js"]
2. Create `test.py` with: `print("DEBUG:", data)`
3. Stage both `.ts` and `.py` files
4. Scan

**Expected:**
- Only `.ts` and `.js` files scanned
- `.py` file ignored

### Test 14: Exclusion Paths

**Goal:** Verify path exclusions.

1. Settings → "logbroom.excludePaths": ["test-workspace/"]
2. Stage files in test-workspace
3. Scan

**Expected:**
- No files scanned (all excluded)
- Message: "No files staged for commit" or similar

### Test 15: Import/Export Patterns

**Goal:** Verify pattern sharing.

1. Run: "LogBroom: Manage Debug Patterns"
2. Select: "Import/Export" → "Export Patterns to JSON"
3. Save the JSON file
4. Create a new pattern
5. Import the saved JSON
6. **Expected:** Original patterns restored

## Debugging the Extension

### View Extension Logs

1. In Extension Development Host window:
2. View → Output
3. Select "LogBroom" from dropdown
4. See console.log outputs from extension

### Debug Breakpoints

1. In main VSCode window (not Extension Development Host)
2. Open `src/extension.ts`
3. Set breakpoint (click left of line number)
4. In Extension Development Host, trigger the command
5. Debugger pauses at breakpoint

### Reload Extension

After making code changes:

**Option A:**
- In Extension Development Host: `Cmd+R` or `Ctrl+R`

**Option B:**
- Command Palette → "Developer: Reload Window"

**Option C:**
- Stop debugging (Shift+F5) and restart (F5)

## Common Issues

### "Command not found"

**Fix:** Reload the Extension Development Host window.

### "Not a git repository"

**Fix:**
```bash
cd test-workspace
git init
```

### "No files staged"

**Fix:**
```bash
git add sample.ts
```

### Status bar not showing

**Fix:**
1. Settings → "logbroom.statusBarEnabled": true
2. Reload window

### Patterns not matching

**Fix:**
1. Check pattern is enabled: Manage Patterns
2. Check file type: Settings → "logbroom.fileTypes"
3. Test pattern: Test Pattern command

## Performance Testing

### Large File Test

Create a file with 1000 debug logs:

```bash
for i in {1..1000}; do
  echo "console.log('🐛 test $i');" >> large.ts
done
git add large.ts
```

Press `Cmd+Shift+L`

**Expected:**
- Scans complete in < 5 seconds
- Finds all 1000 logs
- No UI freezing

### Multiple Files Test

Create 50 files with debug logs:

```bash
for i in {1..50}; do
  echo "console.log('🐛 test');" > "file$i.ts"
  git add "file$i.ts"
done
```

Press `Cmd+Shift+L`

**Expected:**
- Progress bar shows file-by-file progress
- Finds all logs across all files
- Completes in < 10 seconds

## Success Checklist

Extension is working if:

- ✅ Scans staged files only
- ✅ Finds all debug logs matching enabled patterns
- ✅ Ignores legitimate production logs
- ✅ Removes logs safely
- ✅ Re-stages files after modification
- ✅ Updates status bar correctly
- ✅ Shows editor decorations
- ✅ Custom patterns work
- ✅ Import/export works
- ✅ Pattern enable/disable works
- ✅ Handles multiple files
- ✅ Respects file type filters
- ✅ Respects exclusion paths
- ✅ Review mode works
- ✅ Preview mode works

## Next Steps

After testing:

1. **Package the extension:**
   ```bash
   npm install -g vsce
   vsce package
   ```

2. **Install locally:**
   ```bash
   code --install-extension logbroom-0.1.0.vsix
   ```

3. **Test in real projects:**
   - Use it in your actual codebases
   - Test with your team's debug patterns
   - Report any issues

4. **Publish to marketplace:**
   ```bash
   vsce publish
   ```

## Support

- **Issues:** https://github.com/josharsh/logbroom/issues
- **Documentation:** See README.md
- **Testing help:** See test-workspace/README.md

---

**Happy Testing! 🧹**
