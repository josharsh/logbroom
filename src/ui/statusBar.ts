import * as vscode from 'vscode';
import { ScanResult } from '../models/DebugLogMatch';

/**
 * Manages the status bar item showing debug log count
 */
export class StatusBarManager {
  private statusBarItem: vscode.StatusBarItem;
  private currentCount: number = 0;

  constructor() {
    this.statusBarItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      100
    );
    this.statusBarItem.command = 'logbroom.scanStaged';
    this.statusBarItem.tooltip = 'Click to scan staged files for debug logs';
    this.updateStatusBar(0);
    this.show();
  }

  /**
   * Update status bar with scan results
   */
  updateWithScanResult(result: ScanResult | null): void {
    if (!result) {
      this.updateStatusBar(0);
      return;
    }

    this.updateStatusBar(result.totalMatches);
  }

  /**
   * Update status bar with count
   */
  updateStatusBar(count: number): void {
    this.currentCount = count;

    if (count === 0) {
      this.statusBarItem.text = '$(pass) LogBroom';
      this.statusBarItem.tooltip = 'No debug logs in staged files. Click to scan.';
      this.statusBarItem.backgroundColor = undefined;
      this.statusBarItem.color = undefined;
    } else if (count <= 5) {
      this.statusBarItem.text = `$(warning) ${count} debug log${count > 1 ? 's' : ''}`;
      this.statusBarItem.tooltip = `Found ${count} debug log${
        count > 1 ? 's' : ''
      } in staged files. Click to remove.`;
      this.statusBarItem.backgroundColor = new vscode.ThemeColor(
        'statusBarItem.warningBackground'
      );
    } else {
      this.statusBarItem.text = `$(alert) ${count} debug logs!`;
      this.statusBarItem.tooltip = `Found ${count} debug logs in staged files! Click to remove.`;
      this.statusBarItem.backgroundColor = new vscode.ThemeColor(
        'statusBarItem.errorBackground'
      );
    }
  }

  /**
   * Show scanning state
   */
  showScanning(): void {
    this.statusBarItem.text = '$(sync~spin) Scanning...';
    this.statusBarItem.tooltip = 'Scanning staged files for debug logs...';
    this.statusBarItem.backgroundColor = undefined;
  }

  /**
   * Show not a git repo state
   */
  showNotGitRepo(): void {
    this.statusBarItem.text = '$(question) LogBroom';
    this.statusBarItem.tooltip = 'Not a git repository';
    this.statusBarItem.backgroundColor = undefined;
  }

  /**
   * Show no staged files state
   */
  showNoStagedFiles(): void {
    this.statusBarItem.text = '$(info) No staged files';
    this.statusBarItem.tooltip = 'No files staged for commit';
    this.statusBarItem.backgroundColor = undefined;
  }

  /**
   * Show the status bar item
   */
  show(): void {
    const config = vscode.workspace.getConfiguration('logbroom');
    const enabled = config.get<boolean>('statusBarEnabled', true);

    if (enabled) {
      this.statusBarItem.show();
    }
  }

  /**
   * Hide the status bar item
   */
  hide(): void {
    this.statusBarItem.hide();
  }

  /**
   * Dispose of the status bar item
   */
  dispose(): void {
    this.statusBarItem.dispose();
  }

  /**
   * Get current count
   */
  getCount(): number {
    return this.currentCount;
  }
}
