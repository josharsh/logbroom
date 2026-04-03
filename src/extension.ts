import * as vscode from 'vscode';
import { PatternManager } from './core/patternManager';
import { scanStagedFiles, scanCurrentFile } from './core/patternMatcher';
import { showScanResults } from './ui/scanResultsView';
import { StatusBarManager } from './ui/statusBar';
import { DecorationManager } from './ui/decorations';
import { isGitRepository } from './core/gitOperations';
import { ScanResult } from './models/DebugLogMatch';

let patternManager: PatternManager;
let statusBarManager: StatusBarManager;
let decorationManager: DecorationManager;
let lastScanResult: ScanResult | null = null;

export function activate(context: vscode.ExtensionContext) {
  console.log('LogBroom extension is now active!');

  // Initialize managers
  patternManager = PatternManager.initialize(context);
  statusBarManager = new StatusBarManager();
  decorationManager = new DecorationManager();

  // Register commands
  registerCommands(context);

  // Set up auto-scan on git operations (if enabled)
  setupAutoScan(context);

  // Initial status update
  updateStatus();

  console.log('LogBroom: All commands registered');
}

function registerCommands(context: vscode.ExtensionContext) {
  // Scan Staged Files
  context.subscriptions.push(
    vscode.commands.registerCommand('logbroom.scanStaged', async () => {
      await scanStagedCommand();
    })
  );

  // Clean Staged Files (scan + remove all)
  context.subscriptions.push(
    vscode.commands.registerCommand('logbroom.cleanStaged', async () => {
      await cleanStagedCommand();
    })
  );

  // Scan Current File
  context.subscriptions.push(
    vscode.commands.registerCommand('logbroom.scanCurrentFile', async () => {
      await scanCurrentFileCommand();
    })
  );

  // Manage Patterns
  context.subscriptions.push(
    vscode.commands.registerCommand('logbroom.managePatterns', async () => {
      await managePatternsCommand();
    })
  );

  // Test Pattern
  context.subscriptions.push(
    vscode.commands.registerCommand('logbroom.testPattern', async () => {
      await testPatternCommand();
    })
  );

  // Install Git Hook
  context.subscriptions.push(
    vscode.commands.registerCommand('logbroom.installGitHook', async () => {
      await installGitHookCommand();
    })
  );

  // Show Stats
  context.subscriptions.push(
    vscode.commands.registerCommand('logbroom.showStats', async () => {
      await showStatsCommand();
    })
  );
}

async function scanStagedCommand() {
  try {
    // Check if we're in a git repository
    const isGit = await isGitRepository();
    if (!isGit) {
      vscode.window.showErrorMessage(
        'LogBroom requires a git repository. Please initialize git first.'
      );
      statusBarManager.showNotGitRepo();
      return;
    }

    statusBarManager.showScanning();

    // Get enabled patterns
    const patterns = await patternManager.getEnabledPatterns();

    if (patterns.length === 0) {
      vscode.window.showWarningMessage(
        'No debug patterns enabled. Please enable at least one pattern in settings.'
      );
      return;
    }

    // Scan staged files with progress
    await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: 'Scanning staged files for debug logs...',
        cancellable: false,
      },
      async (progress) => {
        const result = await scanStagedFiles(patterns, (current, total, file) => {
          progress.report({
            message: `Scanning ${file} (${current}/${total})`,
            increment: (1 / total) * 100,
          });
        });

        lastScanResult = result;

        // Update status bar
        statusBarManager.updateWithScanResult(result);

        // Update decorations
        if (vscode.window.activeTextEditor) {
          decorationManager.applyDecorations(
            vscode.window.activeTextEditor,
            result.matches
          );
        }

        // Show results
        await showScanResults(result);

        return result;
      }
    );
  } catch (error) {
    vscode.window.showErrorMessage(
      `Error scanning files: ${error instanceof Error ? error.message : error}`
    );
    statusBarManager.updateStatusBar(0);
  }
}

async function cleanStagedCommand() {
  try {
    // Check if we're in a git repository
    const isGit = await isGitRepository();
    if (!isGit) {
      vscode.window.showErrorMessage(
        'LogBroom requires a git repository. Please initialize git first.'
      );
      return;
    }

    // Use last scan result if available and recent
    if (!lastScanResult) {
      vscode.window.showInformationMessage(
        'No scan results available. Running scan first...'
      );
      await scanStagedCommand();
      return;
    }

    if (lastScanResult.totalMatches === 0) {
      vscode.window.showInformationMessage('No debug logs found in staged files!');
      return;
    }

    // Confirm and clean
    const confirm = await vscode.window.showWarningMessage(
      `Remove ${lastScanResult.totalMatches} debug logs from ${lastScanResult.filesAffected} files?`,
      { modal: true },
      'Yes, Remove All'
    );

    if (confirm === 'Yes, Remove All') {
      // Import removeDebugLogs dynamically to avoid circular dependency
      const { removeDebugLogs } = await import('./core/logRemover');

      const result = await removeDebugLogs(lastScanResult.matches);

      if (result.success) {
        vscode.window.showInformationMessage(
          `✓ Removed ${lastScanResult.totalMatches} debug logs!`
        );
        // Re-scan to update
        await scanStagedCommand();
      } else {
        vscode.window.showErrorMessage(
          `Errors occurred. Check Output panel for details.`
        );
      }
    }
  } catch (error) {
    vscode.window.showErrorMessage(
      `Error cleaning files: ${error instanceof Error ? error.message : error}`
    );
  }
}

async function scanCurrentFileCommand() {
  try {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showWarningMessage('No active editor');
      return;
    }

    const patterns = await patternManager.getEnabledPatterns();

    const result = await scanCurrentFile(patterns);

    if (result.totalMatches === 0) {
      vscode.window.showInformationMessage('✓ No debug logs in current file!');
    } else {
      vscode.window.showWarningMessage(
        `Found ${result.totalMatches} debug log${result.totalMatches > 1 ? 's' : ''} in current file`
      );

      // Apply decorations
      decorationManager.applyDecorations(editor, result.matches);
    }
  } catch (error) {
    vscode.window.showErrorMessage(
      `Error scanning file: ${error instanceof Error ? error.message : error}`
    );
  }
}

async function managePatternsCommand() {
  const patterns = await patternManager.getAllPatterns();

  interface PatternQuickPickItem extends vscode.QuickPickItem {
    pattern?: any;
    action?: string;
  }

  const items: PatternQuickPickItem[] = [
    {
      label: '$(add) Add New Pattern',
      description: 'Create a custom debug pattern',
      action: 'add',
    },
    {
      label: '$(settings-gear) Import/Export Patterns',
      description: 'Share patterns with your team',
      action: 'import-export',
    },
    { label: '', kind: vscode.QuickPickItemKind.Separator },
    { label: 'Enabled Patterns', kind: vscode.QuickPickItemKind.Separator },
  ];

  // Add enabled patterns
  patterns
    .filter((p) => p.enabled)
    .forEach((pattern) => {
      items.push({
        label: `$(check) ${pattern.name}`,
        description: pattern.pattern,
        detail: pattern.description,
        pattern,
      });
    });

  items.push({ label: '', kind: vscode.QuickPickItemKind.Separator });
  items.push({ label: 'Disabled Patterns', kind: vscode.QuickPickItemKind.Separator });

  // Add disabled patterns
  patterns
    .filter((p) => !p.enabled)
    .forEach((pattern) => {
      items.push({
        label: `$(circle-outline) ${pattern.name}`,
        description: pattern.pattern,
        detail: pattern.description,
        pattern,
      });
    });

  const selected = await vscode.window.showQuickPick(items, {
    title: 'Manage Debug Patterns',
    placeHolder: 'Select a pattern to toggle or add a new one',
  });

  if (!selected) {
    return;
  }

  if (selected.action === 'add') {
    await addPatternDialog();
  } else if (selected.action === 'import-export') {
    await importExportDialog();
  } else if (selected.pattern) {
    // Toggle pattern
    const newState = !selected.pattern.enabled;
    await patternManager.setPatternEnabled(selected.pattern.id, newState);
    vscode.window.showInformationMessage(
      `${selected.pattern.name} ${newState ? 'enabled' : 'disabled'}`
    );
  }
}

async function addPatternDialog() {
  const name = await vscode.window.showInputBox({
    prompt: 'Pattern Name',
    placeHolder: 'e.g., My Debug Style',
  });

  if (!name) {
    return;
  }

  const pattern = await vscode.window.showInputBox({
    prompt: 'Regular Expression Pattern',
    placeHolder: 'e.g., console\\.log\\([\'">>>]',
    validateInput: (value) => {
      const validation = patternManager.validatePattern(value);
      return validation.valid ? undefined : validation.error;
    },
  });

  if (!pattern) {
    return;
  }

  const description = await vscode.window.showInputBox({
    prompt: 'Description (optional)',
    placeHolder: 'What does this pattern match?',
  });

  try {
    await patternManager.addPattern({
      name,
      pattern,
      description: description || '',
      enabled: true,
      examples: [],
    });

    vscode.window.showInformationMessage(`Pattern "${name}" added successfully!`);
  } catch (error) {
    vscode.window.showErrorMessage(
      `Failed to add pattern: ${error instanceof Error ? error.message : error}`
    );
  }
}

async function importExportDialog() {
  const action = await vscode.window.showQuickPick(
    ['Export Patterns to JSON', 'Import Patterns from JSON'],
    { title: 'Import/Export Patterns' }
  );

  if (!action) {
    return;
  }

  if (action.startsWith('Export')) {
    const json = await patternManager.exportPatterns();
    const doc = await vscode.workspace.openTextDocument({
      content: json,
      language: 'json',
    });
    await vscode.window.showTextDocument(doc);
    vscode.window.showInformationMessage(
      'Patterns exported! Save this file to share with your team.'
    );
  } else {
    const uris = await vscode.window.showOpenDialog({
      filters: { JSON: ['json'] },
      canSelectMany: false,
    });

    if (!uris || uris.length === 0) {
      return;
    }

    try {
      const content = await vscode.workspace.fs.readFile(uris[0]);
      const json = Buffer.from(content).toString('utf8');
      const count = await patternManager.importPatterns(json);
      vscode.window.showInformationMessage(`Imported ${count} pattern(s)!`);
    } catch (error) {
      vscode.window.showErrorMessage(
        `Failed to import: ${error instanceof Error ? error.message : error}`
      );
    }
  }
}

async function testPatternCommand() {
  const patternString = await vscode.window.showInputBox({
    prompt: 'Enter regex pattern to test',
    placeHolder: 'e.g., console\\.log\\([\'"]🐛',
  });

  if (!patternString) {
    return;
  }

  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage('No active editor to test against');
    return;
  }

  const content = editor.document.getText();
  const result = patternManager.testPattern(patternString, content);

  if (result.matchCount === 0) {
    vscode.window.showInformationMessage('No matches found in current file');
  } else {
    vscode.window.showInformationMessage(
      `Found ${result.matchCount} match${result.matchCount > 1 ? 'es' : ''} in current file`
    );
  }
}

async function installGitHookCommand() {
  vscode.window.showInformationMessage(
    'Git hook installation is coming soon! For now, you can manually add pre-commit checks.'
  );
}

async function showStatsCommand() {
  vscode.window.showInformationMessage(
    'Statistics dashboard coming soon! Track your debug log cleanup progress.'
  );
}

function setupAutoScan(context: vscode.ExtensionContext) {
  // Auto-scan on document save (if file is staged)
  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument(async () => {
      const config = vscode.workspace.getConfiguration('logbroom');
      const autoScan = config.get<boolean>('autoScanOnCommit', true);

      if (autoScan) {
        await updateStatus();
      }
    })
  );

  // Update decorations when editor changes
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor((editor) => {
      if (editor && lastScanResult) {
        decorationManager.applyDecorations(editor, lastScanResult.matches);
      }
    })
  );
}

async function updateStatus() {
  try {
    const isGit = await isGitRepository();
    if (!isGit) {
      statusBarManager.showNotGitRepo();
      return;
    }

    // Quick background scan to update status
    const patterns = await patternManager.getEnabledPatterns();
    if (patterns.length > 0) {
      const result = await scanStagedFiles(patterns);
      statusBarManager.updateWithScanResult(result);
      lastScanResult = result;
    }
  } catch (error) {
    // Silently fail status updates
    console.error('Error updating status:', error);
  }
}

export function deactivate() {
  statusBarManager?.dispose();
  decorationManager?.dispose();
}
