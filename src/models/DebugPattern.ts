/**
 * Represents a pattern for matching debug logs
 */
export interface DebugPattern {
  /** Unique identifier */
  id: string;

  /** User-friendly name */
  name: string;

  /** Regex pattern as string */
  pattern: string;

  /** Description of what this pattern matches */
  description: string;

  /** Whether this pattern is currently enabled */
  enabled: boolean;

  /** Optional color for UI highlighting */
  color?: string;

  /** Example logs that match this pattern */
  examples: string[];

  /** Optional: only match in certain file types (e.g., ['.ts', '.js']) */
  fileTypes?: string[];

  /** Whether this is a built-in pattern (cannot be deleted) */
  builtIn?: boolean;
}
