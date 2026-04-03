import * as vscode from 'vscode';
import { ScanResult, DebugLogMatch } from '../models/DebugLogMatch';
import { removeDebugLogs, previewRemoval } from '../core/logRemover';

/**
 * Show scan results in a QuickPick UI
 */
export async function showScanResults(result: ScanResult): Promise<void> {
  if (result.totalMatches === 0) {
    vscode.window.showInformationMessage(
      '✓ No debug logs found in staged files!'
    );
    return;
  }

  // Show initial summary
  const action = await vscode.window.showWarningMessage(
    `Found ${result.totalMatches} debug log${
      result.totalMatches > 1 ? 's' : ''
    } across ${result.filesAffected} file${result.filesAffected > 1 ? 's' : ''}`,
    'Remove All',
    'Review Each',
    'Preview Changes',
    'Ignore'
  );

  if (!action || action === 'Ignore') {
    return;
  }

  if (action === 'Remove All') {
    await removeAllLogs(result);
  } else if (action === 'Preview Changes') {
    await previewRemoval(result.matches);
  } else if (action === 'Review Each') {
    await reviewEachLog(result);
  }
}

/**
 * Remove all matched logs
 */
async function removeAllLogs(result: ScanResult): Promise<void> {
  const confirm = await vscode.window.showWarningMessage(
    `Are you sure you want to remove ${result.totalMatches} debug logs from ${result.filesAffected} files?`,
    { modal: true },
    'Yes, Remove All',
    'Cancel'
  );

  if (confirm !== 'Yes, Remove All') {
    return;
  }

  await vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: 'Removing debug logs...',
      cancellable: false,
    },
    async (progress) => {
      const filesTotal = result.matchesByFile.size;
      let filesProcessed = 0;

      const removalResult = await removeDebugLogs(
        result.matches,
        (current, total, file) => {
          filesProcessed = current;
          progress.report({
            message: `Processing ${file} (${current}/${total})`,
            increment: (1 / total) * 100,
          });
        }
      );

      if (removalResult.success) {
        vscode.window.showInformationMessage(
          `✓ Removed ${result.totalMatches} debug logs from ${removalResult.filesModified.length} files`
        );
      } else {
        vscode.window.showErrorMessage(
          `Removed logs but encountered ${removalResult.errors.length} errors. Check output for details.`
        );
        removalResult.errors.forEach((err) => console.error(err));
      }
    }
  );
}

/**
 * Review each log individually
 */
async function reviewEachLog(result: ScanResult): Promise<void> {
  const matches = result.matches;
  let currentIndex = 0;
  const logsToRemove: DebugLogMatch[] = [];
  const logsToKeep: DebugLogMatch[] = [];

  while (currentIndex < matches.length) {
    const match = matches[currentIndex];

    // Build the review UI
    const items: vscode.QuickPickItem[] = [
      {
        label: '$(trash) Remove This Log',
        description: 'Remove and continue',
      },
      {
        label: '$(check) Keep This Log',
        description: 'Keep and continue',
      },
      {
        label: '$(file) Skip This File',
        description: 'Skip all logs in this file',
      },
      {
        label: '$(clear-all) Remove All Remaining',
        description: `Remove this and ${matches.length - currentIndex - 1} more`,
      },
      {
        label: '$(close) Cancel',
        description: 'Stop reviewing',
      },
    ];

    const quickPick = vscode.window.createQuickPick();
    quickPick.title = `Review Debug Logs (${currentIndex + 1}/${matches.length})`;
    quickPick.placeholder = `${match.file}:${match.line}`;
    quickPick.items = items;

    // Add description with context
    const description = [
      `File: ${match.file}:${match.line}`,
      `Pattern: ${match.patternName}`,
      '',
      'Content:',
      `  ${match.content}`,
    ];

    quickPick.value = description.join('\n');

    const action = await new Promise<string | undefined>((resolve) => {
      quickPick.onDidAccept(() => {
        const selected = quickPick.selectedItems[0];
        resolve(selected?.label);
        quickPick.hide();
      });
      quickPick.onDidHide(() => resolve(undefined));
      quickPick.show();
    });

    quickPick.dispose();

    if (!action || action.includes('Cancel')) {
      break;
    }

    if (action.includes('Remove This Log')) {
      logsToRemove.push(match);
      currentIndex++;
    } else if (action.includes('Keep This Log')) {
      logsToKeep.push(match);
      currentIndex++;
    } else if (action.includes('Skip This File')) {
      // Skip all remaining logs in this file
      const currentFile = match.file;
      while (currentIndex < matches.length && matches[currentIndex].file === currentFile) {
        logsToKeep.push(matches[currentIndex]);
        currentIndex++;
      }
    } else if (action.includes('Remove All Remaining')) {
      // Remove this and all remaining
      logsToRemove.push(...matches.slice(currentIndex));
      break;
    }
  }

  // Perform removal if any logs were marked
  if (logsToRemove.length > 0) {
    const removalResult = await removeDebugLogs(logsToRemove);

    if (removalResult.success) {
      vscode.window.showInformationMessage(
        `✓ Removed ${logsToRemove.length} debug logs`
      );
    } else {
      vscode.window.showErrorMessage(
        `Encountered errors while removing logs. Check output for details.`
      );
    }
  }
}

/**
 * Show detailed scan results in a TreeView
 */
export class ScanResultsTreeDataProvider
  implements vscode.TreeDataProvider<ScanResultItem>
{
  private _onDidChangeTreeData = new vscode.EventEmitter<
    ScanResultItem | undefined | null | void
  >();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  private result: ScanResult | null = null;

  refresh(result: ScanResult): void {
    this.result = result;
    this._onDidChangeTreeData.fire();
  }

  clear(): void {
    this.result = null;
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: ScanResultItem): vscode.TreeItem {
    return element;
  }

  getChildren(element?: ScanResultItem): Thenable<ScanResultItem[]> {
    if (!this.result) {
      return Promise.resolve([]);
    }

    if (!element) {
      // Root level - show files
      const items: ScanResultItem[] = [];
      this.result.matchesByFile.forEach((matches, file) => {
        items.push(new ScanResultItem(file, matches, 'file'));
      });
      return Promise.resolve(items);
    }

    if (element.type === 'file') {
      // Show matches for this file
      const items = element.matches.map(
        (match) => new ScanResultItem(`Line ${match.line}: ${match.content}`, [match], 'match')
      );
      return Promise.resolve(items);
    }

    return Promise.resolve([]);
  }
}

class ScanResultItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly matches: DebugLogMatch[],
    public readonly type: 'file' | 'match'
  ) {
    super(
      label,
      type === 'file'
        ? vscode.TreeItemCollapsibleState.Expanded
        : vscode.TreeItemCollapsibleState.None
    );

    if (type === 'file') {
      this.description = `${matches.length} log${matches.length > 1 ? 's' : ''}`;
      this.iconPath = new vscode.ThemeIcon('file-code');
      this.contextValue = 'file';
    } else {
      this.description = matches[0].patternName;
      this.iconPath = new vscode.ThemeIcon('warning');
      this.contextValue = 'match';
      this.command = {
        command: 'vscode.open',
        title: 'Go to Log',
        arguments: [
          vscode.Uri.file(matches[0].file),
          {
            selection: new vscode.Range(
              matches[0].line - 1,
              0,
              matches[0].line - 1,
              1000
            ),
          },
        ],
      };
    }
  }
}
