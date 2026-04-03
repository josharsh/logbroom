# Contributing to LogBroom

Thanks for your interest in contributing to LogBroom!

## Getting Started

1. Fork and clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Compile the extension:
   ```bash
   npm run compile
   ```
4. Press `F5` in VS Code to launch the Extension Development Host

## Development

- Run `npm run watch` for live recompilation during development
- Use the `test-workspace/` folder to test pattern matching
- See [GETTING_STARTED.md](GETTING_STARTED.md) for detailed setup instructions

## Project Structure

```
src/
├── extension.ts              # Entry point, command registration
├── core/
│   ├── gitOperations.ts      # Git integration (staged files, diff)
│   ├── logRemover.ts         # Safe log removal logic
│   ├── patternManager.ts     # Pattern CRUD and persistence
│   └── patternMatcher.ts     # Regex matching engine
├── ui/
│   ├── decorations.ts        # Editor highlighting
│   ├── scanResultsView.ts    # Results display
│   └── statusBar.ts          # Status bar integration
├── models/
│   ├── DebugLogMatch.ts      # Match result model
│   ├── DebugPattern.ts       # Pattern definition model
│   └── Statistics.ts         # Usage statistics model
└── constants/
    └── defaultPatterns.ts    # Built-in pattern definitions
```

## Making Changes

1. Create a feature branch from `main`
2. Make your changes
3. Test manually in the Extension Development Host
4. Ensure the extension compiles without errors: `npm run compile`
5. Run the linter: `npm run lint`
6. Submit a pull request

## Adding New Patterns

To add a new built-in debug pattern:
1. Edit `src/constants/defaultPatterns.ts`
2. Add the pattern with a descriptive name, regex, and examples
3. Test it using `LogBroom: Test Pattern Against Current File`

## Reporting Issues

- Use [GitHub Issues](https://github.com/josharsh/logbroom/issues) to report bugs
- Include your VS Code version and OS
- Describe the steps to reproduce the issue

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
