/**
 * Represents a match found in a file
 */
export interface DebugLogMatch {
  /** Relative path from workspace root */
  file: string;

  /** Line number (1-indexed) */
  line: number;

  /** The actual log line content */
  content: string;

  /** Which pattern matched */
  patternId: string;

  /** Pattern display name */
  patternName: string;

  /** Optional: column position */
  column?: number;

  /** Optional: surrounding context */
  contextBefore?: string[];
  contextAfter?: string[];
}

/**
 * Summary of scan results
 */
export interface ScanResult {
  /** All matches found */
  matches: DebugLogMatch[];

  /** Total number of matches */
  totalMatches: number;

  /** Number of files with matches */
  filesAffected: number;

  /** Matches grouped by file */
  matchesByFile: Map<string, DebugLogMatch[]>;

  /** Matches grouped by pattern */
  matchesByPattern: Map<string, DebugLogMatch[]>;

  /** Time taken for scan (ms) */
  scanDuration: number;
}
