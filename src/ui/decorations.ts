import * as vscode from 'vscode';
import { DebugLogMatch } from '../models/DebugLogMatch';
import { DebugPattern } from '../models/DebugPattern';

/**
 * Manages editor decorations for debug logs
 */
export class DecorationManager {
  private decorationType: vscode.TextEditorDecorationType;
  private currentDecorations: Map<string, vscode.DecorationOptions[]> = new Map();

  constructor() {
    this.decorationType = vscode.window.createTextEditorDecorationType({
      backgroundColor: new vscode.ThemeColor('editor.findMatchHighlightBackground'),
      border: '1px dashed',
      borderColor: new vscode.ThemeColor('editorWarning.foreground'),
      borderRadius: '3px',
      overviewRulerColor: new vscode.ThemeColor('editorWarning.foreground'),
      overviewRulerLane: vscode.OverviewRulerLane.Right,
      after: {
        contentText: ' 🧹',
        color: new vscode.ThemeColor('editorWarning.foreground'),
      },
      isWholeLine: false,
    });
  }

  /**
   * Apply decorations to an editor based on matches
   */
  applyDecorations(editor: vscode.TextEditor, matches: DebugLogMatch[]): void {
    const config = vscode.workspace.getConfiguration('logbroom');
    const highlightEnabled = config.get<boolean>('highlightInEditor', true);

    if (!highlightEnabled) {
      return;
    }

    const filePath = vscode.workspace.asRelativePath(editor.document.uri);
    const fileMatches = matches.filter((m) => m.file === filePath);

    const decorations: vscode.DecorationOptions[] = fileMatches.map((match) => {
      const line = editor.document.lineAt(match.line - 1);

      return {
        range: line.range,
        hoverMessage: this.createHoverMessage(match),
      };
    });

    this.currentDecorations.set(filePath, decorations);
    editor.setDecorations(this.decorationType, decorations);
  }

  /**
   * Create hover message for a match
   */
  private createHoverMessage(match: DebugLogMatch): vscode.MarkdownString {
    const markdown = new vscode.MarkdownString();
    markdown.isTrusted = true;
    markdown.supportHtml = true;

    markdown.appendMarkdown('### Debug Log Detected\n\n');
    markdown.appendMarkdown(`**Pattern:** ${match.patternName}\n\n`);
    markdown.appendMarkdown(`**File:** ${match.file}:${match.line}\n\n`);
    markdown.appendMarkdown('---\n\n');
    markdown.appendMarkdown(
      'This log will be removed before commit if you run LogBroom.\n\n'
    );

    markdown.appendMarkdown(
      '[Remove Now](command:logbroom.removeCurrentLine) | '
    );
    markdown.appendMarkdown('[Scan Staged](command:logbroom.scanStaged)');

    return markdown;
  }

  /**
   * Clear decorations for an editor
   */
  clearDecorations(editor: vscode.TextEditor): void {
    editor.setDecorations(this.decorationType, []);
    const filePath = vscode.workspace.asRelativePath(editor.document.uri);
    this.currentDecorations.delete(filePath);
  }

  /**
   * Clear all decorations
   */
  clearAllDecorations(): void {
    vscode.window.visibleTextEditors.forEach((editor) => {
      this.clearDecorations(editor);
    });
    this.currentDecorations.clear();
  }

  /**
   * Refresh decorations for all visible editors
   */
  refreshAll(matches: DebugLogMatch[]): void {
    vscode.window.visibleTextEditors.forEach((editor) => {
      this.applyDecorations(editor, matches);
    });
  }

  /**
   * Dispose of decorations
   */
  dispose(): void {
    this.decorationType.dispose();
    this.currentDecorations.clear();
  }
}

/**
 * Hover provider for debug logs
 */
export class DebugLogHoverProvider implements vscode.HoverProvider {
  constructor(private patterns: DebugPattern[]) {}

  provideHover(
    document: vscode.TextDocument,
    position: vscode.Position
  ): vscode.ProviderResult<vscode.Hover> {
    const line = document.lineAt(position.line);
    const lineText = line.text;

    // Check if this line matches any pattern
    for (const pattern of this.patterns) {
      if (!pattern.enabled) {
        continue;
      }

      try {
        const regex = new RegExp(pattern.pattern);
        if (regex.test(lineText)) {
          const markdown = new vscode.MarkdownString();
          markdown.isTrusted = true;

          markdown.appendMarkdown('### Debug Log Detected\n\n');
          markdown.appendMarkdown(`**Pattern:** ${pattern.name}\n\n`);
          markdown.appendMarkdown(`**Description:** ${pattern.description}\n\n`);

          if (pattern.examples && pattern.examples.length > 0) {
            markdown.appendMarkdown('**Example matches:**\n');
            pattern.examples.slice(0, 2).forEach((example) => {
              markdown.appendCodeblock(example, 'javascript');
            });
          }

          return new vscode.Hover(markdown, line.range);
        }
      } catch (error) {
        // Invalid regex, skip
      }
    }

    return undefined;
  }
}
