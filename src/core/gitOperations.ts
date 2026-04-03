import * as vscode from 'vscode';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';

const execAsync = promisify(exec);

/**
 * Cache for git operations to improve performance
 */
interface GitCache {
  stagedFiles?: { files: string[]; timestamp: number };
  stagedContent?: Map<string, { content: string; timestamp: number }>;
}

const gitCache: GitCache = {
  stagedContent: new Map(),
};

const CACHE_TTL = 2000; // 2 seconds

/**
 * Get the git root directory for the workspace
 */
export async function getGitRoot(
  workspaceFolder?: vscode.WorkspaceFolder
): Promise<string | null> {
  try {
    const cwd = workspaceFolder?.uri.fsPath || vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;

    if (!cwd) {
      return null;
    }

    const { stdout } = await execAsync('git rev-parse --show-toplevel', { cwd });
    return stdout.trim();
  } catch (error) {
    return null;
  }
}

/**
 * Check if the workspace is a git repository
 */
export async function isGitRepository(): Promise<boolean> {
  const gitRoot = await getGitRoot();
  return gitRoot !== null;
}

/**
 * Get list of staged files
 * Returns relative paths from git root
 */
export async function getStagedFiles(
  supportedExtensions?: string[]
): Promise<string[]> {
  try {
    // Check cache first
    const now = Date.now();
    if (
      gitCache.stagedFiles &&
      now - gitCache.stagedFiles.timestamp < CACHE_TTL
    ) {
      return gitCache.stagedFiles.files;
    }

    const gitRoot = await getGitRoot();
    if (!gitRoot) {
      throw new Error('Not a git repository');
    }

    // Get staged files (files in the index)
    const { stdout } = await execAsync('git diff --staged --name-only', {
      cwd: gitRoot,
    });

    let files = stdout
      .trim()
      .split('\n')
      .filter((f) => f.length > 0);

    // Filter by supported extensions if provided
    if (supportedExtensions && supportedExtensions.length > 0) {
      files = files.filter((file) => {
        const ext = path.extname(file);
        return supportedExtensions.includes(ext);
      });
    }

    // Update cache
    gitCache.stagedFiles = {
      files,
      timestamp: now,
    };

    return files;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to get staged files: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Get the staged content of a file
 * This gets what's in the index (staged), not the working directory
 */
export async function getStagedContent(filePath: string): Promise<string> {
  try {
    // Check cache first
    const now = Date.now();
    const cached = gitCache.stagedContent?.get(filePath);
    if (cached && now - cached.timestamp < CACHE_TTL) {
      return cached.content;
    }

    const gitRoot = await getGitRoot();
    if (!gitRoot) {
      throw new Error('Not a git repository');
    }

    // Use git show to get staged content
    // :path means the staged version (what's in the index)
    const { stdout } = await execAsync(`git show :${filePath}`, {
      cwd: gitRoot,
      maxBuffer: 10 * 1024 * 1024, // 10MB max
    });

    // Update cache
    if (!gitCache.stagedContent) {
      gitCache.stagedContent = new Map();
    }
    gitCache.stagedContent.set(filePath, {
      content: stdout,
      timestamp: now,
    });

    return stdout;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to get staged content for ${filePath}: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Get the working directory content of a file
 */
export async function getWorkingContent(filePath: string): Promise<string> {
  try {
    const gitRoot = await getGitRoot();
    if (!gitRoot) {
      throw new Error('Not a git repository');
    }

    const fullPath = path.join(gitRoot, filePath);
    const uri = vscode.Uri.file(fullPath);
    const content = await vscode.workspace.fs.readFile(uri);
    return Buffer.from(content).toString('utf8');
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to read file ${filePath}: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Stage a file
 */
export async function stageFile(filePath: string): Promise<void> {
  try {
    const gitRoot = await getGitRoot();
    if (!gitRoot) {
      throw new Error('Not a git repository');
    }

    await execAsync(`git add "${filePath}"`, { cwd: gitRoot });

    // Invalidate cache
    gitCache.stagedFiles = undefined;
    gitCache.stagedContent?.delete(filePath);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to stage file ${filePath}: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Unstage a file
 */
export async function unstageFile(filePath: string): Promise<void> {
  try {
    const gitRoot = await getGitRoot();
    if (!gitRoot) {
      throw new Error('Not a git repository');
    }

    await execAsync(`git reset HEAD "${filePath}"`, { cwd: gitRoot });

    // Invalidate cache
    gitCache.stagedFiles = undefined;
    gitCache.stagedContent?.delete(filePath);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to unstage file ${filePath}: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Check if a file has unstaged changes
 */
export async function hasUnstagedChanges(filePath: string): Promise<boolean> {
  try {
    const gitRoot = await getGitRoot();
    if (!gitRoot) {
      return false;
    }

    const { stdout } = await execAsync(`git diff --name-only "${filePath}"`, {
      cwd: gitRoot,
    });

    return stdout.trim().length > 0;
  } catch (error) {
    return false;
  }
}

/**
 * Check if a file has merge conflict markers
 */
export async function hasConflictMarkers(content: string): Promise<boolean> {
  const conflictMarkers = /^(<{7}|={7}|>{7})/m;
  return conflictMarkers.test(content);
}

/**
 * Get recent commit messages for reference
 */
export async function getRecentCommits(count: number = 5): Promise<string[]> {
  try {
    const gitRoot = await getGitRoot();
    if (!gitRoot) {
      return [];
    }

    const { stdout } = await execAsync(
      `git log -${count} --pretty=format:"%s"`,
      { cwd: gitRoot }
    );

    return stdout.split('\n').filter((msg) => msg.length > 0);
  } catch (error) {
    return [];
  }
}

/**
 * Clear git cache
 */
export function clearGitCache(): void {
  gitCache.stagedFiles = undefined;
  gitCache.stagedContent?.clear();
}
