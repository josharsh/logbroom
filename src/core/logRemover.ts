import * as vscode from 'vscode';
import * as path from 'path';
import { DebugLogMatch } from '../models/DebugLogMatch';
import { getGitRoot, stageFile, hasConflictMarkers } from './gitOperations';

/**
 * Remove debug logs from files
 */
export async function removeDebugLogs(
  matches: DebugLogMatch[],
  onProgress?: (current: number, total: number, file: string) => void
): Promise<{ success: boolean; filesModified: string[]; errors: string[] }> {
  // Group matches by file
  const matchesByFile = groupMatchesByFile(matches);
  const filesModified: string[] = [];
  const errors: string[] = [];

  let processed = 0;
  const totalFiles = matchesByFile.size;

  for (const [filePath, fileMatches] of matchesByFile.entries()) {
    processed++;
    onProgress?.(processed, totalFiles, filePath);

    try {
      const success = await removeLogsFromFile(filePath, fileMatches);
      if (success) {
        filesModified.push(filePath);
      }
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : 'Unknown error';
      errors.push(`${filePath}: ${errorMsg}`);
    }
  }

  return {
    success: errors.length === 0,
    filesModified,
    errors,
  };
}

/**
 * Remove logs from a single file
 */
async function removeLogsFromFile(
  filePath: string,
  matches: DebugLogMatch[]
): Promise<boolean> {
  const gitRoot = await getGitRoot();
  if (!gitRoot) {
    throw new Error('Not a git repository');
  }

  const fullPath = path.join(gitRoot, filePath);
  const uri = vscode.Uri.file(fullPath);

  // Read the current file content
  let content: string;
  try {
    const fileContent = await vscode.workspace.fs.readFile(uri);
    content = Buffer.from(fileContent).toString('utf8');
  } catch (error) {
    throw new Error(`Failed to read file: ${error}`);
  }

  // Check for conflict markers
  if (await hasConflictMarkers(content)) {
    throw new Error('File contains merge conflict markers');
  }

  const lines = content.split('\n');

  // Sort matches by line number (descending) to remove from bottom up
  // This preserves line numbers as we remove
  const sortedMatches = [...matches].sort((a, b) => b.line - a.line);

  // Track which lines to remove
  const linesToRemove = new Set<number>();

  for (const match of sortedMatches) {
    const lineIndex = match.line - 1; // Convert to 0-indexed

    // Verify the line still matches (in case file changed)
    if (lineIndex >= 0 && lineIndex < lines.length) {
      const currentLine = lines[lineIndex];

      // Check if the line content still matches what we expect
      if (currentLine.trim() === match.content) {
        linesToRemove.add(lineIndex);
      } else {
        console.warn(
          `Line ${match.line} in ${filePath} has changed since scan. Skipping.`
        );
      }
    }
  }

  // Remove the lines
  const newLines = lines.filter((_, index) => !linesToRemove.has(index));

  // Write back to file
  const newContent = newLines.join('\n');

  try {
    await vscode.workspace.fs.writeFile(uri, Buffer.from(newContent, 'utf8'));
  } catch (error) {
    throw new Error(`Failed to write file: ${error}`);
  }

  // Re-stage the file
  try {
    await stageFile(filePath);
  } catch (error) {
    throw new Error(`Failed to stage file: ${error}`);
  }

  return true;
}

/**
 * Remove a single log from the active editor
 */
export async function removeLogFromEditor(
  match: DebugLogMatch
): Promise<boolean> {
  const editor = vscode.window.activeTextEditor;

  if (!editor) {
    throw new Error('No active editor');
  }

  const filePath = vscode.workspace.asRelativePath(editor.document.uri);

  if (filePath !== match.file) {
    throw new Error('Match is not in the active editor');
  }

  const lineIndex = match.line - 1;
  const line = editor.document.lineAt(lineIndex);

  // Verify the line still matches
  if (line.text.trim() !== match.content) {
    throw new Error('Line content has changed since scan');
  }

  // Create an edit to delete the line
  const edit = new vscode.WorkspaceEdit();
  edit.delete(editor.document.uri, line.rangeIncludingLineBreak);

  const success = await vscode.workspace.applyEdit(edit);

  if (success) {
    // Save the document
    await editor.document.save();
  }

  return success;
}

/**
 * Preview removal (show a diff)
 */
export async function previewRemoval(matches: DebugLogMatch[]): Promise<void> {
  const matchesByFile = groupMatchesByFile(matches);

  for (const [filePath, fileMatches] of matchesByFile.entries()) {
    const gitRoot = await getGitRoot();
    if (!gitRoot) {
      continue;
    }

    const fullPath = path.join(gitRoot, filePath);
    const uri = vscode.Uri.file(fullPath);

    // Read current content
    const fileContent = await vscode.workspace.fs.readFile(uri);
    const content = Buffer.from(fileContent).toString('utf8');
    const lines = content.split('\n');

    // Create a preview of what would be removed
    const linesToRemove = new Set(fileMatches.map((m) => m.line - 1));
    const newLines = lines.filter((_, index) => !linesToRemove.has(index));

    // Create a temporary document with the new content
    const newContent = newLines.join('\n');
    const newDoc = await vscode.workspace.openTextDocument({
      content: newContent,
      language: path.extname(filePath).slice(1),
    });

    // Show diff
    await vscode.commands.executeCommand(
      'vscode.diff',
      uri,
      newDoc.uri,
      `${path.basename(filePath)} - Preview Cleanup`
    );
  }
}

/**
 * Group matches by file
 */
function groupMatchesByFile(
  matches: DebugLogMatch[]
): Map<string, DebugLogMatch[]> {
  const grouped = new Map<string, DebugLogMatch[]>();

  matches.forEach((match) => {
    const existing = grouped.get(match.file) || [];
    existing.push(match);
    grouped.set(match.file, existing);
  });

  return grouped;
}

/**
 * Backup file before modification
 */
export async function backupFile(filePath: string): Promise<string> {
  const gitRoot = await getGitRoot();
  if (!gitRoot) {
    throw new Error('Not a git repository');
  }

  const fullPath = path.join(gitRoot, filePath);
  const uri = vscode.Uri.file(fullPath);

  const content = await vscode.workspace.fs.readFile(uri);

  // Create backup with timestamp
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = `${fullPath}.logbroom-backup-${timestamp}`;
  const backupUri = vscode.Uri.file(backupPath);

  await vscode.workspace.fs.writeFile(backupUri, content);

  return backupPath;
}

/**
 * Restore from backup
 */
export async function restoreFromBackup(
  filePath: string,
  backupPath: string
): Promise<void> {
  const backupUri = vscode.Uri.file(backupPath);
  const fileUri = vscode.Uri.file(filePath);

  const content = await vscode.workspace.fs.readFile(backupUri);
  await vscode.workspace.fs.writeFile(fileUri, content);

  // Re-stage
  const gitRoot = await getGitRoot();
  if (gitRoot) {
    const relativePath = path.relative(gitRoot, filePath);
    await stageFile(relativePath);
  }
}

/**
 * Clean up old backup files
 */
export async function cleanupBackups(olderThanHours: number = 24): Promise<void> {
  const gitRoot = await getGitRoot();
  if (!gitRoot) {
    return;
  }

  const rootUri = vscode.Uri.file(gitRoot);
  const files = await vscode.workspace.fs.readDirectory(rootUri);

  const cutoffTime = Date.now() - olderThanHours * 60 * 60 * 1000;

  for (const [fileName, fileType] of files) {
    if (
      fileType === vscode.FileType.File &&
      fileName.includes('.logbroom-backup-')
    ) {
      const filePath = path.join(gitRoot, fileName);
      const fileUri = vscode.Uri.file(filePath);

      try {
        const stat = await vscode.workspace.fs.stat(fileUri);
        if (stat.mtime < cutoffTime) {
          await vscode.workspace.fs.delete(fileUri);
        }
      } catch (error) {
        // Ignore errors
      }
    }
  }
}
