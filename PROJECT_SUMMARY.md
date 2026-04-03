# LogBroom - Project Summary

**Brand Name:** LogBroom
**Tagline:** "Sweep away debug logs before they ship"
**Developer:** Harsh Joshi (@josharsh)
**Version:** 0.1.0
**License:** MIT

## What Is LogBroom?

LogBroom is a VSCode extension that prevents debug logs from being committed to version control. It scans git-staged files for debug logs using customizable regex patterns and offers to remove them before you commit.

## Why LogBroom?

### The Problem
Developers add debug logs during development (`console.log('🐛 user:', user)`) and forget to remove them. These logs ship to production, causing:
- Noisy monitoring/logging systems
- Performance overhead
- Security risks (leaked data)
- Unprofessional code in production

### The Solution
LogBroom integrates with git to catch debug logs at commit time:
1. You stage files: `git add .`
2. LogBroom scans staged files for patterns matching your debug style
3. You review and remove matched logs
4. You commit clean code: `git commit -m "..."`

### Key Differentiator
Unlike other solutions, LogBroom:
- ✅ **Scans only staged files** (not entire workspace)
- ✅ **Works with any logging style** (fully customizable patterns)
- ✅ **Doesn't require special markers** (matches existing code)
- ✅ **Team-shareable patterns** (standardize across organization)
- ✅ **Language agnostic** (works with JS, Python, Go, Rust, etc.)

## Brand Identity

### Visual Identity
- **Icon:** Broom sweeping away `console.log()` text
- **Colors:**
  - Primary: Clean Blue (#2196F3) - trust and cleanliness
  - Accent: Warm Orange (#FF9800) - warning/attention
  - Success: Green (#4CAF50) - clean code
  - Alert: Red (#F44336) - many logs

### Voice & Tone
- Friendly but professional
- Empowering, not judgmental
- Clear and direct
- Occasionally playful (acknowledging we've all done this)

### Taglines
- Primary: "Sweep away debug logs before they ship"
- Alternative: "Never ship debug logs again"
- Alternative: "Clean commits, every time"

## Core Features

### 1. Git Integration
- Scans only `git diff --staged` files
- Reads staged content with `git show :path`
- Auto re-stages files after cleanup
- Works with any git workflow

### 2. Pattern System
- 16 built-in patterns (JS, TS, Python, Go, Rust)
- Unlimited custom patterns (regex-based)
- Enable/disable per pattern
- File type restrictions per pattern
- Import/export for team sharing

### 3. User Experience
- Status bar integration (shows log count at a glance)
- Editor decorations (highlights matched logs)
- Hover tooltips (shows pattern info)
- Interactive review mode (review each log)
- Batch removal (clean everything in one click)
- Preview mode (see diff before removing)

### 4. Configuration
- File type filtering
- Path exclusions
- Whitelist for production logs
- Auto-scan on save
- Notification preferences

## Technical Architecture

### Stack
- TypeScript (strict mode)
- VSCode Extension API
- Node.js built-ins only (zero external dependencies)
- Git CLI integration

### Project Structure
```
src/
├── core/               # Business logic
│   ├── gitOperations   # Git integration
│   ├── patternManager  # Pattern CRUD
│   ├── patternMatcher  # Scanning engine
│   └── logRemover      # Safe removal
├── ui/                 # User interface
│   ├── scanResultsView # Results display
│   ├── statusBar       # Status bar integration
│   └── decorations     # Editor highlighting
├── models/             # TypeScript interfaces
├── constants/          # Default patterns
└── extension.ts        # Main entry point
```

### Key Design Decisions

1. **Git-aware, not file-aware**
   - Only scans staged files, not entire workspace
   - Uses git commands, not filesystem walking
   - Respects .gitignore automatically

2. **Pattern-based, not AST-based**
   - Regex patterns, not code parsing
   - Works with any language
   - Simple to customize

3. **Safe by default**
   - Verifies line content before removal
   - Auto re-stages modified files
   - Skips files with merge conflicts
   - Backs up on request

4. **Zero dependencies**
   - Only VSCode API + Node.js built-ins
   - Fast installation
   - No security vulnerabilities from deps
   - Easy to audit

## Built-in Patterns

### JavaScript/TypeScript (7 patterns)
1. 🐛 Emoji Bug Logs - `console.log('🐛', ...)`
2. 🔥 Emoji Fire Logs - `console.log('🔥', ...)`
3. 👀 Emoji Eyes Logs - `console.log('👀', ...)`
4. DEBUG Prefix - `console.log('DEBUG:', ...)`
5. TMP/XXX Markers - `console.log('XXX', ...)`
6. Commented Logs - `// console.log(...)`
7. Commented Debugger - `// debugger`

### Optional JS/TS Patterns (5 patterns)
8. Triple Slash - `console.log('///', ...)`
9. TODO Logs - `console.log('TODO:', ...)`
10. console.dir - `console.dir(...)`
11. console.table - `console.table(...)`
12. console.trace - `console.trace()`

### Python (2 patterns)
13. DEBUG Prints - `print("DEBUG:", ...)`
14. Commented Prints - `# print(...)`

### Go (1 pattern)
15. DEBUG Println - `fmt.Println("DEBUG:", ...)`

### Rust (1 pattern)
16. DEBUG Println - `println!("DEBUG: {:?}", ...)`

## Target Users

### Primary Audience
- Individual developers (all skill levels)
- Development teams (2-50 people)
- Open source projects

### Use Cases
1. **Solo developer** - Avoid embarrassing commits
2. **Team lead** - Standardize debug patterns
3. **Code reviewer** - Catch logs in PRs
4. **Junior developer** - Learn good practices
5. **Open source maintainer** - Keep codebase clean

## Adoption Strategy

### Phase 1: Individual Adoption
- Easy setup (works immediately with defaults)
- Visible value (catches logs on first use)
- Low friction (optional, not enforced)

### Phase 2: Team Adoption
- Shareable patterns (export/import)
- Committed config (`.vscode/logbroom.json`)
- Documentation for onboarding

### Phase 3: Organization Adoption
- CI/CD integration (fail builds with debug logs)
- Analytics (track most common patterns)
- Custom pattern packs

## Competitive Landscape

### Existing Solutions

| Solution | Approach | Limitations |
|----------|----------|-------------|
| Manual search | Developer remembers | Error-prone, tedious |
| Pre-commit hooks | Shell scripts | Hard to customize |
| ESLint rules | AST parsing | JS-only, requires setup |
| IDE search | Find & replace | Manual, not automated |
| Code review | Human reviewer | Late in process |

### LogBroom's Advantage

1. **Built into workflow** - Integrated with git staging
2. **Flexible patterns** - Match any debug style
3. **Language agnostic** - Works with all languages
4. **Visual feedback** - Status bar + decorations
5. **Team-friendly** - Easy to share patterns
6. **Zero setup** - Works immediately

## Success Metrics

### Individual Success
- ✅ Finds debug logs on first scan
- ✅ Removes logs successfully
- ✅ Prevents logs in commits

### Team Success
- ✅ All team members using extension
- ✅ Shared pattern config in repo
- ✅ Reduced debug logs in code reviews

### Community Success
- 1,000+ installs (6 months)
- 10,000+ installs (1 year)
- 4+ star rating on marketplace
- Active GitHub community

## Roadmap

### v0.1.0 (Current)
- ✅ Core scanning functionality
- ✅ Pattern management
- ✅ Status bar integration
- ✅ Editor decorations
- ✅ Import/export patterns

### v0.2.0 (Next Quarter)
- Git hook installation
- Statistics dashboard
- Pattern usage analytics
- Enhanced pattern editor with live preview
- Workspace-level settings

### v0.3.0 (Future)
- AI-powered pattern suggestions
- CI/CD integration examples
- Team analytics dashboard
- Auto-fix on save option
- Pattern marketplace

### v1.0.0 (6-12 months)
- Enterprise features
- SSO integration
- Audit logs
- Custom webhooks
- Advanced reporting

## Distribution

### VSCode Marketplace
- Primary distribution channel
- Free tier (all current features)
- Future: Pro tier for teams ($5/user/month)

### GitHub
- Open source repository
- MIT license
- Community contributions welcome
- Issue tracking
- Discussions for feature requests

### Website (Future)
- logbroom.dev
- Documentation
- Interactive demo
- Team plans
- Blog (best practices)

## Marketing & Positioning

### Key Messages

**For Individuals:**
"Stop wasting time manually searching for debug logs. LogBroom catches them automatically before you commit."

**For Teams:**
"Standardize your team's debug patterns and never ship debug logs to production again."

**For Managers:**
"Reduce code review time and prevent logging noise in production monitoring."

### Content Strategy

1. **Blog Posts**
   - "5 Debug Patterns Every JavaScript Developer Uses"
   - "How We Eliminated Debug Logs from Production"
   - "Building a VSCode Extension with Zero Dependencies"

2. **Videos**
   - 60-second demo
   - Team setup guide
   - Custom pattern tutorial

3. **Social Proof**
   - Case studies
   - User testimonials
   - GitHub stars

### Launch Plan

**Week 1:**
- Publish to VSCode Marketplace
- Post on Reddit (r/programming, r/webdev)
- Tweet announcement
- Product Hunt launch

**Week 2-4:**
- Blog post series
- YouTube demo video
- Reach out to tech influencers
- Post in dev communities (Dev.to, Hashnode)

**Month 2-3:**
- Gather feedback
- Fix bugs
- Add requested features
- Case studies from early adopters

## Support & Community

### Documentation
- README.md - Complete feature docs
- GETTING_STARTED.md - Quick start guide
- HOW_TO_TEST.md - Testing instructions
- CHANGELOG.md - Version history

### Support Channels
- GitHub Issues - Bug reports
- GitHub Discussions - Feature requests, questions
- Email - harsh@example.com (for private concerns)

### Contributing
- Open source (MIT license)
- Contribution guidelines in CONTRIBUTING.md
- Code of conduct in CODE_OF_CONDUCT.md
- Welcome first-time contributors

## Financial Model

### Current: Free & Open Source
- No cost for users
- Build reputation & portfolio
- Community feedback

### Future: Freemium
**Free Tier:**
- All current features
- Unlimited personal use
- Community support

**Pro Tier ($5/user/month):**
- Team analytics
- Priority support
- CI/CD integration
- SSO/SAML
- Audit logs

**Enterprise (Custom pricing):**
- On-premise deployment
- Custom integrations
- SLA guarantees
- Dedicated support

## Legal & Compliance

- **License:** MIT (permissive open source)
- **Privacy:** No data collection
- **Security:** Regular dependency audits
- **Terms:** Standard VSCode extension terms

## Contact & Links

- **Developer:** Harsh Joshi
- **GitHub:** https://github.com/josharsh
- **Repository:** https://github.com/josharsh/logbroom
- **Marketplace:** (To be published)
- **Email:** harsh@example.com

---

## Quick Start for Users

```bash
# 1. Install extension
code --install-extension josharsh.logbroom

# 2. Stage files
git add .

# 3. Scan for debug logs
# Press Cmd+Shift+L

# 4. Remove logs

# 5. Commit clean code
git commit -m "Feature complete"
```

---

**LogBroom: Never ship debug logs again. 🧹**
