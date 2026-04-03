import * as vscode from 'vscode';
import { DebugPattern } from '../models/DebugPattern';
import { DEFAULT_PATTERNS } from '../constants/defaultPatterns';

/**
 * Manages debug patterns (CRUD operations and persistence)
 */
export class PatternManager {
  private static instance: PatternManager;
  private context: vscode.ExtensionContext;

  private constructor(context: vscode.ExtensionContext) {
    this.context = context;
  }

  static initialize(context: vscode.ExtensionContext): PatternManager {
    if (!PatternManager.instance) {
      PatternManager.instance = new PatternManager(context);
    }
    return PatternManager.instance;
  }

  static getInstance(): PatternManager {
    if (!PatternManager.instance) {
      throw new Error('PatternManager not initialized');
    }
    return PatternManager.instance;
  }

  /**
   * Get all patterns (built-in + custom)
   */
  async getAllPatterns(): Promise<DebugPattern[]> {
    const customPatterns = await this.getCustomPatterns();
    return [...DEFAULT_PATTERNS, ...customPatterns];
  }

  /**
   * Get only enabled patterns
   */
  async getEnabledPatterns(): Promise<DebugPattern[]> {
    const allPatterns = await this.getAllPatterns();
    return allPatterns.filter((p) => p.enabled);
  }

  /**
   * Get custom (user-defined) patterns from config
   */
  async getCustomPatterns(): Promise<DebugPattern[]> {
    const config = vscode.workspace.getConfiguration('logbroom');
    const patterns = config.get<DebugPattern[]>('patterns', []);
    return patterns;
  }

  /**
   * Save custom patterns to config
   */
  private async saveCustomPatterns(patterns: DebugPattern[]): Promise<void> {
    const config = vscode.workspace.getConfiguration('logbroom');
    await config.update('patterns', patterns, vscode.ConfigurationTarget.Global);
  }

  /**
   * Add a new custom pattern
   */
  async addPattern(pattern: Omit<DebugPattern, 'id'>): Promise<DebugPattern> {
    const customPatterns = await this.getCustomPatterns();

    // Generate unique ID
    const id = `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const newPattern: DebugPattern = {
      ...pattern,
      id,
      builtIn: false,
    };

    customPatterns.push(newPattern);
    await this.saveCustomPatterns(customPatterns);

    return newPattern;
  }

  /**
   * Update an existing pattern
   */
  async updatePattern(id: string, updates: Partial<DebugPattern>): Promise<void> {
    // Check if it's a built-in pattern
    const builtInPattern = DEFAULT_PATTERNS.find((p) => p.id === id);

    if (builtInPattern) {
      // For built-in patterns, we can only update the 'enabled' state
      // Store this in workspace state
      if (updates.enabled !== undefined) {
        await this.setPatternEnabled(id, updates.enabled);
      }
      return;
    }

    // For custom patterns, update normally
    const customPatterns = await this.getCustomPatterns();
    const index = customPatterns.findIndex((p) => p.id === id);

    if (index === -1) {
      throw new Error(`Pattern ${id} not found`);
    }

    customPatterns[index] = {
      ...customPatterns[index],
      ...updates,
      id, // Ensure ID doesn't change
    };

    await this.saveCustomPatterns(customPatterns);
  }

  /**
   * Delete a custom pattern
   */
  async deletePattern(id: string): Promise<void> {
    const customPatterns = await this.getCustomPatterns();
    const pattern = customPatterns.find((p) => p.id === id);

    if (!pattern) {
      // Check if it's a built-in pattern
      const builtIn = DEFAULT_PATTERNS.find((p) => p.id === id);
      if (builtIn) {
        throw new Error('Cannot delete built-in patterns');
      }
      throw new Error(`Pattern ${id} not found`);
    }

    const filtered = customPatterns.filter((p) => p.id !== id);
    await this.saveCustomPatterns(filtered);
  }

  /**
   * Enable/disable a pattern
   */
  async setPatternEnabled(id: string, enabled: boolean): Promise<void> {
    // Check if it's a built-in pattern
    const builtInPattern = DEFAULT_PATTERNS.find((p) => p.id === id);

    if (builtInPattern) {
      // Store enabled state in workspace state
      const disabledPatterns = this.context.workspaceState.get<string[]>(
        'disabledBuiltInPatterns',
        []
      );

      if (enabled) {
        // Remove from disabled list
        const updated = disabledPatterns.filter((pid) => pid !== id);
        await this.context.workspaceState.update('disabledBuiltInPatterns', updated);
      } else {
        // Add to disabled list
        if (!disabledPatterns.includes(id)) {
          disabledPatterns.push(id);
          await this.context.workspaceState.update(
            'disabledBuiltInPatterns',
            disabledPatterns
          );
        }
      }
    } else {
      // For custom patterns, update directly
      await this.updatePattern(id, { enabled });
    }
  }

  /**
   * Check if a pattern is enabled
   */
  async isPatternEnabled(id: string): Promise<boolean> {
    const patterns = await this.getAllPatterns();
    const pattern = patterns.find((p) => p.id === id);

    if (!pattern) {
      return false;
    }

    // Check if it's a built-in pattern that's been disabled
    if (pattern.builtIn) {
      const disabledPatterns = this.context.workspaceState.get<string[]>(
        'disabledBuiltInPatterns',
        []
      );
      if (disabledPatterns.includes(id)) {
        return false;
      }
      return pattern.enabled; // Default enabled state
    }

    return pattern.enabled;
  }

  /**
   * Get a single pattern by ID
   */
  async getPattern(id: string): Promise<DebugPattern | undefined> {
    const patterns = await this.getAllPatterns();
    const pattern = patterns.find((p) => p.id === id);

    if (!pattern) {
      return undefined;
    }

    // If it's a built-in pattern, check if it's been disabled
    if (pattern.builtIn) {
      const enabled = await this.isPatternEnabled(id);
      return { ...pattern, enabled };
    }

    return pattern;
  }

  /**
   * Export patterns to JSON
   */
  async exportPatterns(patternIds?: string[]): Promise<string> {
    const allPatterns = await this.getAllPatterns();
    const patternsToExport = patternIds
      ? allPatterns.filter((p) => patternIds.includes(p.id))
      : allPatterns.filter((p) => !p.builtIn); // Export only custom by default

    const exportData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      patterns: patternsToExport,
    };

    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Import patterns from JSON
   */
  async importPatterns(json: string): Promise<number> {
    try {
      const data = JSON.parse(json);

      if (!data.patterns || !Array.isArray(data.patterns)) {
        throw new Error('Invalid import format');
      }

      const customPatterns = await this.getCustomPatterns();
      let importedCount = 0;

      for (const pattern of data.patterns) {
        // Skip if pattern already exists
        const exists = customPatterns.some(
          (p) => p.name === pattern.name || p.pattern === pattern.pattern
        );

        if (!exists) {
          await this.addPattern(pattern);
          importedCount++;
        }
      }

      return importedCount;
    } catch (error) {
      throw new Error(`Failed to import patterns: ${error}`);
    }
  }

  /**
   * Validate a regex pattern
   */
  validatePattern(patternString: string): { valid: boolean; error?: string } {
    try {
      new RegExp(patternString);
      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: error instanceof Error ? error.message : 'Invalid regex',
      };
    }
  }

  /**
   * Test a pattern against sample text
   */
  testPattern(
    patternString: string,
    testText: string
  ): { matches: RegExpMatchArray[]; matchCount: number } {
    try {
      const regex = new RegExp(patternString, 'gm');
      const matches: RegExpMatchArray[] = [];
      let match;

      while ((match = regex.exec(testText)) !== null) {
        matches.push(match);
      }

      return {
        matches,
        matchCount: matches.length,
      };
    } catch (error) {
      return { matches: [], matchCount: 0 };
    }
  }
}
