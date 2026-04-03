# How to Publish LogBroom Extension

## ✅ You Now Have: `logbroom-0.1.0.vsix`

**Location:** `/Users/josharsh/Development/vscode_plugins/make-logs-go-away/logbroom-0.1.0.vsix`
**Size:** 62 KB
**Publisher:** Josharsh

## 🎨 Branding

- **Logo:** Blue broom with golden bristles sweeping away logs ✅
- **Icon file:** `media/icons/logo.png` (128x128 PNG) ✅
- **Publisher name:** Josharsh ✅
- **Display name:** LogBroom - Pre-Commit Debug Cleaner ✅
- **Color theme:** Clean Blue (#2196F3) ✅

---

## Option 1: Install Locally (Test First!)

Before publishing to the marketplace, test the extension locally:

```bash
# Install from VSIX file
code --install-extension logbroom-0.1.0.vsix

# Or in VSCode:
# 1. Open VSCode
# 2. Press Cmd+Shift+P
# 3. Type "Extensions: Install from VSIX"
# 4. Select logbroom-0.1.0.vsix
```

### Test It

```bash
# Open test workspace
cd test-workspace
git init
git add sample.ts

# Press Cmd+Shift+L to scan
# Should find 10 debug logs!
```

---

## Option 2: Share with Friends/Team

Simply send them the `logbroom-0.1.0.vsix` file and they can install it:

```bash
code --install-extension logbroom-0.1.0.vsix
```

---

## Option 3: Publish to VSCode Marketplace (Official)

### Prerequisites

1. **Create a Microsoft/Azure account** (free)
2. **Create a publisher** on Visual Studio Marketplace
3. **Get a Personal Access Token (PAT)**

### Step-by-Step

#### 1. Create Azure DevOps Account

- Go to: https://dev.azure.com
- Sign in with Microsoft account
- Create a new organization (if needed)

#### 2. Get Personal Access Token

1. Click your profile icon (top right)
2. Select "Personal access tokens"
3. Click "+ New Token"
4. Settings:
   - **Name:** "VSCode Extension Publishing"
   - **Organization:** All accessible organizations
   - **Expiration:** 90 days (or custom)
   - **Scopes:**
     - Click "Show all scopes"
     - Check **"Marketplace"** → **"Manage"**
5. Click "Create"
6. **COPY THE TOKEN** (you can't see it again!)

#### 3. Create Publisher

```bash
# Login to vsce with your PAT
vsce login Josharsh

# It will ask for your Personal Access Token
# Paste the token you copied above
```

Or create publisher on the web:
- Go to: https://marketplace.visualstudio.com/manage
- Click "Create Publisher"
- Publisher ID: `Josharsh` (must match package.json)
- Display name: `Harsh Joshi` or `Josharsh`

#### 4. Publish the Extension

```bash
# Make sure you're in the project directory
cd /Users/josharsh/Development/vscode_plugins/make-logs-go-away

# Publish!
vsce publish

# Or publish with a specific version
vsce publish 0.1.0

# Or publish from the .vsix file directly
vsce publish --packagePath logbroom-0.1.0.vsix
```

#### 5. Verify Publication

After publishing:
1. Wait 5-10 minutes for review (usually automatic)
2. Check: https://marketplace.visualstudio.com/items?itemName=Josharsh.logbroom
3. Install from marketplace: `ext install Josharsh.logbroom`

---

## Option 4: Publish to GitHub Releases

### Share via GitHub

1. **Create GitHub repository:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: LogBroom v0.1.0"
   git remote add origin https://github.com/josharsh/logbroom.git
   git push -u origin main
   ```

2. **Create a release:**
   - Go to: https://github.com/josharsh/logbroom/releases
   - Click "Create a new release"
   - Tag: `v0.1.0`
   - Title: `LogBroom v0.1.0 - Initial Release`
   - Description: Copy from CHANGELOG.md
   - **Attach the .vsix file:** `logbroom-0.1.0.vsix`
   - Click "Publish release"

3. **Share the download link:**
   ```
   https://github.com/josharsh/logbroom/releases/download/v0.1.0/logbroom-0.1.0.vsix
   ```

---

## Troubleshooting

### "Publisher 'Josharsh' doesn't exist"

**Fix:** Create the publisher first:
```bash
vsce login Josharsh
# Or create at https://marketplace.visualstudio.com/manage
```

### "Personal Access Token is invalid"

**Fix:** Make sure your PAT has "Marketplace → Manage" scope enabled.

### "Extension validation failed"

**Fix:** Check the error message. Common issues:
- Missing README.md ✅ (we have it!)
- Missing LICENSE ✅ (we have it!)
- Missing icon ✅ (we have it!)
- Invalid package.json ✅ (validated!)

### "Icon is not square"

**Fix:** Our logo.png is 128x128, so this should be fine. If needed:
```bash
cd media/icons
sips -z 128 128 logo.png
```

---

## What's Included in the Package

✅ **37 files, 61.72 KB total:**

**Documentation:**
- README.md (complete user guide)
- GETTING_STARTED.md (quick start)
- HOW_TO_TEST.md (testing guide)
- CHANGELOG.md (version history)
- LICENSE (MIT)

**Code:**
- All compiled JavaScript in `out/` directory
- Source maps for debugging
- 16 built-in patterns
- Full TypeScript implementation

**Assets:**
- Broom logo (PNG + SVG)
- Gallery banner settings

**Configuration:**
- Commands (7 total)
- Keybindings (2 total)
- Settings (8 configurable options)
- Menus integration

---

## Marketing Your Extension

### 1. Announcement Tweet

```
🎉 Just launched LogBroom for VSCode!

🧹 Never ship debug logs to production again
✅ Scans git-staged files before commit
🎨 16 built-in patterns + custom patterns
💻 Works with JS/TS/Python/Go/Rust

Try it: [marketplace link]

#VSCode #DevTools #CleanCode
```

### 2. Reddit Posts

**r/vscode:**
> Title: "I built LogBroom - Catches debug logs before you commit them"
>
> [Screenshot of extension in action]
>
> I kept shipping console.log() statements to production, so I built an extension that scans staged files and removes debug logs before commit.
>
> Features:
> - Git-aware (only scans staged files)
> - 16 built-in patterns
> - Custom pattern support
> - Team-shareable patterns
>
> Feedback welcome!

**r/webdev, r/javascript:**
> Similar format, emphasize the problem it solves

### 3. Product Hunt

- Launch page with screenshots
- Demo video (60 seconds)
- Clear value proposition
- Call to action: "Try it free"

### 4. Dev.to Blog Post

Title: "How I Built a VSCode Extension with Zero Dependencies"

Outline:
1. The problem
2. Why existing solutions don't work
3. Technical architecture
4. Key implementation details
5. Lessons learned
6. Try it yourself

---

## Update Strategy

When you want to release v0.2.0:

```bash
# 1. Update version in package.json
"version": "0.2.0"

# 2. Update CHANGELOG.md
Add your new features

# 3. Commit changes
git commit -m "Release v0.2.0"

# 4. Create git tag
git tag v0.2.0
git push --tags

# 5. Package and publish
npm run compile
vsce publish
# Or: vsce publish minor (auto-increments version)
```

---

## Support & Maintenance

After publishing:

1. **Monitor issues:** https://github.com/josharsh/logbroom/issues
2. **Respond to reviews:** Marketplace reviews section
3. **Track metrics:** https://marketplace.visualstudio.com/manage
4. **Update regularly:** Fix bugs, add features
5. **Build community:** Discord/Slack for users

---

## Quick Reference

**Local install:**
```bash
code --install-extension logbroom-0.1.0.vsix
```

**Publish to marketplace:**
```bash
vsce login Josharsh
vsce publish
```

**Update version:**
```bash
vsce publish patch  # 0.1.0 → 0.1.1
vsce publish minor  # 0.1.0 → 0.2.0
vsce publish major  # 0.1.0 → 1.0.0
```

**Check package contents:**
```bash
vsce ls --tree
```

---

## Success! 🎉

Your extension is ready to publish. Here's what to do next:

1. ✅ Test locally: `code --install-extension logbroom-0.1.0.vsix`
2. ✅ Test with test-workspace
3. ✅ Test with real projects
4. ✅ Get feedback from friends
5. ✅ Create publisher account
6. ✅ Publish to marketplace
7. ✅ Share on social media
8. ✅ Monitor feedback and iterate

**Your extension is professional, well-documented, and ready for the world! 🚀**

---

**Questions?**
- VSCode Publishing docs: https://code.visualstudio.com/api/working-with-extensions/publishing-extension
- vsce CLI docs: https://github.com/microsoft/vscode-vsce
- Marketplace: https://marketplace.visualstudio.com/manage
