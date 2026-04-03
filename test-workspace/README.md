# LogBroom Test Workspace

This directory contains sample files for testing the LogBroom extension.

## Files

### sample.ts
Contains various debug logs that should be detected by LogBroom:
- 🐛 Emoji bug logs (2 instances)
- 👀 Emoji eyes log (1 instance)
- 🔥 Emoji fire log (1 instance)
- DEBUG prefix log (1 instance)
- XXX marker (1 instance)
- TMP marker (1 instance)
- Commented debugger (1 instance)
- /// triple slash (1 instance)
- TODO log (1 instance)

**Total: 10 debug logs**

### clean.ts
Contains NO debug logs. All logs are legitimate production logs (console.info, console.error, console.warn).

**Total: 0 debug logs**

## Testing Instructions

### Setup

1. Initialize a git repository in this directory:
   ```bash
   cd test-workspace
   git init
   ```

2. Stage the sample files:
   ```bash
   git add sample.ts
   ```

### Test Scenarios

#### Scenario 1: Scan Staged Files

1. Make sure `sample.ts` is staged
2. Press `Cmd+Shift+L` (Mac) or `Ctrl+Shift+L` (Windows/Linux)
3. **Expected:** LogBroom should find 10 debug logs
4. **Verify:** Status bar shows "10 debug logs!"

#### Scenario 2: Remove All Logs

1. After scanning, click "Remove All"
2. **Expected:** All 10 debug logs are removed from `sample.ts`
3. **Verify:**
   - File is modified
   - File is automatically re-staged
   - Status bar shows "Clean"

#### Scenario 3: Review Each Log

1. Stage `sample.ts` again (with debug logs)
2. Scan and choose "Review Each"
3. **Expected:** UI walks through each of the 10 logs
4. **Verify:** You can choose to keep or remove each one

#### Scenario 4: Scan Clean File

1. Stage `clean.ts`:
   ```bash
   git add clean.ts
   ```
2. Press `Cmd+Shift+L`
3. **Expected:** "No debug logs found in staged files!"
4. **Verify:** Status bar shows "Clean"

#### Scenario 5: Scan Current File (Unstaged)

1. Open `sample.ts` in editor (don't stage it)
2. Press `Cmd+Alt+L` (Mac) or `Ctrl+Alt+L` (Windows/Linux)
3. **Expected:** Finds logs even though file isn't staged
4. **Verify:** Editor shows decorations on matched lines

#### Scenario 6: Test Custom Pattern

1. Open Command Palette
2. Run: "LogBroom: Test Pattern Against Current File"
3. Enter pattern: `console\.log\(['"]🐛`
4. **Expected:** Shows "Found 2 matches" (the two 🐛 logs)

#### Scenario 7: Manage Patterns

1. Open Command Palette
2. Run: "LogBroom: Manage Debug Patterns"
3. **Expected:** Shows list of all patterns
4. Toggle a pattern off
5. Scan again
6. **Expected:** That pattern's matches no longer appear

#### Scenario 8: Add Custom Pattern

1. Run: "LogBroom: Manage Debug Patterns"
2. Select "Add New Pattern"
3. Name: "Test Pattern"
4. Pattern: `console\.log\(['"]TEST`
5. Add this line to `sample.ts`: `console.log('TEST:', 'value')`
6. Stage and scan
7. **Expected:** Your custom pattern is detected!

#### Scenario 9: Multiple Files

1. Create a copy of sample.ts:
   ```bash
   cp sample.ts sample2.ts
   ```
2. Stage both files:
   ```bash
   git add sample.ts sample2.ts
   ```
3. Scan
4. **Expected:** Shows debug logs from both files (20 total)

#### Scenario 10: Excluded Path

1. Create a logger file:
   ```bash
   mkdir src/logger
   echo 'console.log("🐛 test")' > src/logger/index.ts
   ```
2. Add to settings:
   ```json
   {
     "logbroom.whitelist": ["src/logger/**"]
   }
   ```
3. Stage all files and scan
4. **Expected:** Logger file is skipped

## Expected Behavior Summary

| Action | Expected Result |
|--------|----------------|
| Scan sample.ts | Finds 10 debug logs |
| Scan clean.ts | Finds 0 debug logs |
| Remove all from sample.ts | All logs removed, file re-staged |
| Scan with all patterns disabled | Finds 0 matches |
| Add custom pattern | Detects custom pattern |
| Scan multiple files | Shows combined results |

## Troubleshooting

### "Not a git repository"
Make sure you ran `git init` in the test-workspace directory.

### "No files staged"
Run `git add sample.ts` to stage the file.

### Patterns not matching
Check that the pattern is enabled in "Manage Debug Patterns".

### Clean file showing matches
Make sure you're scanning `clean.ts`, not `sample.ts`.

## Clean Up

To reset the test workspace:

```bash
rm -rf .git
git init
# Edit sample.ts to restore debug logs if removed
```

## Success Criteria

LogBroom is working correctly if:
- ✅ Scans only staged files, not entire workspace
- ✅ Finds all 10 debug logs in sample.ts
- ✅ Finds 0 debug logs in clean.ts
- ✅ Removes logs safely without affecting other code
- ✅ Re-stages files after modification
- ✅ Shows accurate count in status bar
- ✅ Highlights matched logs in editor
- ✅ Respects enabled/disabled patterns
- ✅ Handles multiple files correctly
- ✅ Custom patterns work as expected
