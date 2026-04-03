# Getting Started with LogBroom

Welcome to LogBroom! This guide will help you get the extension up and running.

## Installation

### From VSCode Marketplace (Recommended)

1. Open VSCode
2. Go to Extensions (`Cmd+Shift+X` or `Ctrl+Shift+X`)
3. Search for "LogBroom"
4. Click "Install"

### From VSIX File

```bash
code --install-extension logbroom-0.1.0.vsix
```

### From Source (Development)

```bash
cd make-logs-go-away
npm install
npm run compile
# Press F5 in VSCode to launch Extension Development Host
```

## First Run

After installation, LogBroom is ready to use immediately with sensible defaults!

### Check Status Bar

Look at the bottom-left of VSCode. You should see:
- `$(pass) LogBroom` - Everything is ready!
- `$(question) LogBroom` - Not a git repository yet

### Initialize Git (If Needed)

If you see "Not a git repository":

```bash
git init
```

Reload VSCode and the status should update.

## Your First Scan

Let's catch some debug logs!

### Step 1: Create a Test File

Create a file `test.ts`:

```typescript
export function greet(name: string) {
  console.log('🐛 greet called with:', name);
  return `Hello, ${name}!`;
}
```

### Step 2: Stage the File

```bash
git add test.ts
```

### Step 3: Scan for Debug Logs

Press `Cmd+Shift+L` (Mac) or `Ctrl+Shift+L` (Windows/Linux)

Or:
1. Open Command Palette (`Cmd+Shift+P`)
2. Type "LogBroom: Scan Staged Files"
3. Press Enter

### Step 4: Review Results

LogBroom will show:
```
Found 1 debug log across 1 file
```

Choose an action:
- **Remove All** - Instantly clean up
- **Review Each** - Manually decide on each log
- **Preview Changes** - See what will be removed
- **Ignore** - Keep logs this time

### Step 5: Commit Clean Code

After removing logs:

```bash
git commit -m "Add greet function"
```

Your commit is now free of debug logs!

## Understanding Patterns

LogBroom uses regex patterns to find debug logs.

### View All Patterns

1. Command Palette → "LogBroom: Manage Debug Patterns"
2. See all built-in and custom patterns
3. Patterns with `$(check)` are enabled

### Common Built-in Patterns

| Pattern | What It Matches |
|---------|----------------|
| 🐛 Emoji Bug Logs | `console.log('🐛 test')` |
| DEBUG Prefix | `console.log('DEBUG:', data)` |
| XXX/TMP Markers | `console.log('XXX temp')` |
| Commented Logs | `// console.log('test')` |

### Test a Pattern

1. Open a file with debug logs
2. Command Palette → "LogBroom: Test Pattern"
3. Enter a pattern: `console\.log\(['"]🐛`
4. See how many matches it finds

## Creating Your First Custom Pattern

Let's say you use `console.log('>>>', ...)` for debugging.

### Add the Pattern

1. Command Palette → "LogBroom: Manage Debug Patterns"
2. Select "$(add) Add New Pattern"
3. Fill in:
   - **Name**: Triple Arrow Debug
   - **Pattern**: `console\.log\(['"]>>>`
   - **Description**: My personal debug style

### Test It

Create a test file:

```typescript
console.log('>>> testing');
console.log('regular log');
```

Scan the file - only the first line should match!

## Working with Your Team

### Share Patterns

**Option 1: Export/Import**

1. Manage Patterns → Import/Export → Export
2. Share the JSON file with your team
3. Team members: Import the JSON file

**Option 2: Commit Configuration**

Create `.vscode/logbroom.json`:

```json
{
  "patterns": [
    {
      "id": "team-debug",
      "name": "Team Debug",
      "pattern": "console\\.log\\(['\"]\\[DEBUG\\]",
      "enabled": true
    }
  ]
}
```

Commit this file. Everyone gets the same patterns!

## Best Practices

### 1. Scan Before Every Commit

Make it a habit:

```bash
git add .
# Press Cmd+Shift+L
git commit -m "Your message"
```

### 2. Enable Auto-Scan

In Settings:

```json
{
  "logbroom.autoScanOnCommit": true
}
```

### 3. Use Consistent Debug Markers

Pick a style and stick with it:
- Emoji: `console.log('🐛', data)`
- Prefix: `console.log('DEBUG:', data)`
- Comment: `// console.log(data)`

### 4. Whitelist Production Logs

If you have a logger utility:

```json
{
  "logbroom.whitelist": [
    "src/logger/**",
    "src/monitoring/**"
  ]
}
```

### 5. Check Status Bar

Glance at the status bar before committing. If you see `$(warning)`, you have debug logs!

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd+Shift+L` / `Ctrl+Shift+L` | Scan staged files |
| `Cmd+Alt+L` / `Ctrl+Alt+L` | Scan current file |

## Configuration

Open Settings (`Cmd+,`) and search for "LogBroom":

### Essential Settings

```jsonc
{
  // Show status bar item
  "logbroom.statusBarEnabled": true,

  // Highlight matched logs in editor
  "logbroom.highlightInEditor": true,

  // Auto-scan on save
  "logbroom.autoScanOnCommit": true,

  // File types to scan
  "logbroom.fileTypes": [
    ".js", ".ts", ".jsx", ".tsx", ".py", ".go"
  ],

  // Paths to never scan
  "logbroom.excludePaths": [
    "node_modules/", "dist/", "build/"
  ]
}
```

## Troubleshooting

### Q: I ran a scan but nothing happened

**A:** Check if you have files staged:

```bash
git status
```

If nothing is staged, LogBroom has nothing to scan.

### Q: The pattern isn't matching my logs

**A:**
1. Check if the pattern is enabled (Manage Patterns)
2. Test the pattern against your file (Test Pattern command)
3. Verify your file extension is in `logbroom.fileTypes`

### Q: I see "Not a git repository"

**A:**

```bash
git init
```

Then reload VSCode.

### Q: Status bar says "No staged files"

**A:**

```bash
git add <your-files>
```

Then scan again.

### Q: How do I disable a built-in pattern?

**A:**
1. Manage Patterns
2. Click on the pattern (it has a checkmark)
3. It will be disabled

## Next Steps

Now that you're set up:

1. **Scan your codebase** - Find all existing debug logs
2. **Create custom patterns** - Match your debug style
3. **Share with your team** - Get everyone using LogBroom
4. **Build the habit** - Scan before every commit

## Need Help?

- **Documentation**: See [README.md](README.md)
- **Issues**: https://github.com/josharsh/logbroom/issues
- **Questions**: Open a GitHub Discussion

---

**Happy cleaning! Never ship debug logs again.**
