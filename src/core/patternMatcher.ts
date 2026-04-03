import * as vscode from 'vscode';
import { DebugPattern } from '../models/DebugPattern';
import { DebugLogMatch, ScanResult } from '../models/DebugLogMatch';
import { shouldApplyPattern } from '../constants/defaultPatterns';
import { getStagedFiles, getStagedContent, getWorkingContent } from './gitOperations';

/**
 * Scan a single file for debug log matches
 */
export async function scanFile(
  filePath: string,
  content: string,
  patterns: DebugPattern[]
): Promise<DebugLogMatch[]> {
  const matches: DebugLogMatch[] = [];
  const lines = content.split('\n');

  for (const pattern of patterns) {
    if (!shouldApplyPattern(pattern, filePath)) {
      continue;
    }

    try {
      const regex = new RegExp(pattern.pattern, 'gm');

      lines.forEach((line, index) => {
        // Reset regex lastIndex for each line
        regex.lastIndex = 0;

        if (regex.test(line)) {
          matches.push({
            file: filePath,
            line: index + 1, // 1-indexed
            content: line.trim(),
            patternId: pattern.id,
            patternName: pattern.name,
            column: line.search(regex),
          });
        }
      });
    } catch (error) {
      console.error(`Error matching pattern ${pattern.name}:`, error);
    }
  }

  return matches;
}

/**
 * Scan staged files for debug logs
 */
export async function scanStagedFiles(
  patterns: DebugPattern[],
  onProgress?: (current: number, total: number, file: string) => void
): Promise<ScanResult> {
  const startTime = Date.now();

  // Get config for file types
  const config = vscode.workspace.getConfiguration('logbroom');
  const supportedFileTypes = config.get<string[]>('fileTypes', []);
  const excludePaths = config.get<string[]>('excludePaths', []);

  // Get staged files
  const stagedFiles = await getStagedFiles(supportedFileTypes);

  // Filter excluded paths
  const filesToScan = stagedFiles.filter((file) => {
    return !excludePaths.some((exclude) => file.includes(exclude));
  });

  const allMatches: DebugLogMatch[] = [];
  let processed = 0;

  for (const file of filesToScan) {
    processed++;
    onProgress?.(processed, filesToScan.length, file);

    try {
      const content = await getStagedContent(file);
      const fileMatches = await scanFile(file, content, patterns);
      allMatches.push(...fileMatches);
    } catch (error) {
      console.error(`Error scanning file ${file}:`, error);
    }
  }

  return createScanResult(allMatches, Date.now() - startTime);
}

/**
 * Scan current file in editor
 */
export async function scanCurrentFile(
  patterns: DebugPattern[]
): Promise<ScanResult> {
  const startTime = Date.now();
  const editor = vscode.window.activeTextEditor;

  if (!editor) {
    throw new Error('No active editor');
  }

  const filePath = vscode.workspace.asRelativePath(editor.document.uri);
  const content = editor.document.getText();

  const matches = await scanFile(filePath, content, patterns);

  return createScanResult(matches, Date.now() - startTime);
}

/**
 * Scan working directory files (not just staged)
 */
export async function scanWorkingFiles(
  patterns: DebugPattern[],
  files: string[],
  onProgress?: (current: number, total: number, file: string) => void
): Promise<ScanResult> {
  const startTime = Date.now();

  const config = vscode.workspace.getConfiguration('logbroom');
  const excludePaths = config.get<string[]>('excludePaths', []);

  const filesToScan = files.filter((file) => {
    return !excludePaths.some((exclude) => file.includes(exclude));
  });

  const allMatches: DebugLogMatch[] = [];
  let processed = 0;

  for (const file of filesToScan) {
    processed++;
    onProgress?.(processed, filesToScan.length, file);

    try {
      const content = await getWorkingContent(file);
      const fileMatches = await scanFile(file, content, patterns);
      allMatches.push(...fileMatches);
    } catch (error) {
      console.error(`Error scanning file ${file}:`, error);
    }
  }

  return createScanResult(allMatches, Date.now() - startTime);
}

/**
 * Create a scan result with grouped data
 */
function createScanResult(
  matches: DebugLogMatch[],
  duration: number
): ScanResult {
  // Group by file
  const matchesByFile = new Map<string, DebugLogMatch[]>();
  matches.forEach((match) => {
    const existing = matchesByFile.get(match.file) || [];
    existing.push(match);
    matchesByFile.set(match.file, existing);
  });

  // Group by pattern
  const matchesByPattern = new Map<string, DebugLogMatch[]>();
  matches.forEach((match) => {
    const existing = matchesByPattern.get(match.patternName) || [];
    existing.push(match);
    matchesByPattern.set(match.patternName, existing);
  });

  return {
    matches,
    totalMatches: matches.length,
    filesAffected: matchesByFile.size,
    matchesByFile,
    matchesByPattern,
    scanDuration: duration,
  };
}

/**
 * Add context (surrounding lines) to matches
 */
export async function addContextToMatches(
  matches: DebugLogMatch[],
  contextLines: number = 2
): Promise<DebugLogMatch[]> {
  // Group matches by file
  const matchesByFile = new Map<string, DebugLogMatch[]>();
  matches.forEach((match) => {
    const existing = matchesByFile.get(match.file) || [];
    existing.push(match);
    matchesByFile.set(match.file, existing);
  });

  const enrichedMatches: DebugLogMatch[] = [];

  for (const [file, fileMatches] of matchesByFile.entries()) {
    try {
      const content = await getStagedContent(file);
      const lines = content.split('\n');

      fileMatches.forEach((match) => {
        const lineIndex = match.line - 1; // Convert to 0-indexed

        // Get context before
        const contextBefore: string[] = [];
        for (let i = Math.max(0, lineIndex - contextLines); i < lineIndex; i++) {
          contextBefore.push(lines[i]);
        }

        // Get context after
        const contextAfter: string[] = [];
        for (
          let i = lineIndex + 1;
          i <= Math.min(lines.length - 1, lineIndex + contextLines);
          i++
        ) {
          contextAfter.push(lines[i]);
        }

        enrichedMatches.push({
          ...match,
          contextBefore,
          contextAfter,
        });
      });
    } catch (error) {
      // If we can't get context, just add matches without context
      enrichedMatches.push(...fileMatches);
    }
  }

  return enrichedMatches;
}

/**
 * Check if a line matches any pattern
 */
export function lineMatchesPattern(
  line: string,
  patterns: DebugPattern[]
): DebugPattern | null {
  for (const pattern of patterns) {
    try {
      const regex = new RegExp(pattern.pattern);
      if (regex.test(line)) {
        return pattern;
      }
    } catch (error) {
      // Invalid regex, skip
    }
  }
  return null;
}

/**
 * Highlight debug logs in the editor
 */
export function highlightMatchesInEditor(
  editor: vscode.TextEditor,
  matches: DebugLogMatch[]
): vscode.DecorationOptions[] {
  const decorations: vscode.DecorationOptions[] = [];

  const fileMatches = matches.filter(
    (m) => vscode.workspace.asRelativePath(editor.document.uri) === m.file
  );

  fileMatches.forEach((match) => {
    const line = editor.document.lineAt(match.line - 1);
    const range = line.range;

    decorations.push({
      range,
      hoverMessage: `Debug Log Detected\n\nPattern: **${match.patternName}**\n\nThis will be removed before commit`,
    });
  });

  return decorations;
}
