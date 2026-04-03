/**
 * Statistics for tracking cleaned logs
 */
export interface Statistics {
  /** Total logs cleaned lifetime */
  totalLogsCleaned: number;

  /** Total commits protected */
  commitsProtected: number;

  /** Logs cleaned this week */
  weeklyLogsCleaned: number;

  /** Most active patterns (pattern ID -> count) */
  patternUsage: Map<string, number>;

  /** Files with most cleanups (file path -> count) */
  fileCleanupCount: Map<string, number>;

  /** First use timestamp */
  firstUse: number;

  /** Last use timestamp */
  lastUse: number;
}

/**
 * A single cleanup event for history
 */
export interface CleanupEvent {
  timestamp: number;
  filesAffected: string[];
  logsRemoved: number;
  patternsMatched: string[];
}
