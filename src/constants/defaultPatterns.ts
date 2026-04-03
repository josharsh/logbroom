import { DebugPattern } from '../models/DebugPattern';

/**
 * Built-in patterns that work out of the box
 * These cannot be deleted but can be disabled
 */
export const DEFAULT_PATTERNS: DebugPattern[] = [
  {
    id: 'emoji-bug',
    name: '🐛 Emoji Bug Logs',
    pattern: "console\\.log\\(['\"]🐛",
    description: 'Matches console.log with 🐛 emoji prefix',
    enabled: true,
    color: '#FF9800',
    examples: [
      "console.log('🐛 user:', user)",
      'console.log("🐛", data)',
      "console.log('🐛 Debug info', result)",
    ],
    fileTypes: ['.ts', '.js', '.tsx', '.jsx'],
    builtIn: true,
  },
  {
    id: 'emoji-fire',
    name: '🔥 Emoji Fire Logs',
    pattern: "console\\.log\\(['\"]🔥",
    description: 'Matches console.log with 🔥 emoji prefix',
    enabled: true,
    color: '#FF5722',
    examples: [
      "console.log('🔥 hot path:', value)",
      'console.log("🔥", performance)',
    ],
    fileTypes: ['.ts', '.js', '.tsx', '.jsx'],
    builtIn: true,
  },
  {
    id: 'emoji-eyes',
    name: '👀 Emoji Eyes Logs',
    pattern: "console\\.log\\(['\"]👀",
    description: 'Matches console.log with 👀 emoji prefix',
    enabled: true,
    color: '#2196F3',
    examples: [
      "console.log('👀 watching:', variable)",
      'console.log("👀", state)',
    ],
    fileTypes: ['.ts', '.js', '.tsx', '.jsx'],
    builtIn: true,
  },
  {
    id: 'debug-prefix',
    name: 'DEBUG Prefix',
    pattern: "console\\.log\\(['\"]DEBUG:",
    description: 'Matches console.log starting with DEBUG:',
    enabled: true,
    color: '#9C27B0',
    examples: [
      "console.log('DEBUG: checking auth')",
      'console.log("DEBUG:", result)',
      "console.log('DEBUG: user data', user)",
    ],
    builtIn: true,
  },
  {
    id: 'tmp-prefix',
    name: 'TMP/XXX Markers',
    pattern: "console\\.log\\(['\"][TX]{2,3}[:\\s]",
    description: 'Matches TMP, XXX, or similar temporary markers',
    enabled: true,
    color: '#F44336',
    examples: [
      "console.log('TMP:', data)",
      "console.log('XXX debugging')",
      'console.log("XX check this")',
    ],
    builtIn: true,
  },
  {
    id: 'commented-logs',
    name: 'Commented Console Logs',
    pattern: '^\\s*//\\s*console\\.log\\(',
    description: 'Matches commented-out console.log statements',
    enabled: true,
    color: '#607D8B',
    examples: [
      "// console.log('test')",
      "  // console.log(data)",
      "    // console.log('debug', value)",
    ],
    builtIn: true,
  },
  {
    id: 'commented-debugger',
    name: 'Commented Debugger',
    pattern: '^\\s*//\\s*debugger',
    description: 'Matches commented-out debugger statements',
    enabled: true,
    color: '#607D8B',
    examples: [
      '// debugger',
      '  // debugger;',
      '    // debugger  ',
    ],
    builtIn: true,
  },
  {
    id: 'triple-slash',
    name: 'Triple Slash ///',
    pattern: "console\\.log\\(['\"]///",
    description: 'Matches console.log with /// prefix',
    enabled: false,
    color: '#795548',
    examples: [
      "console.log('/// test')",
      'console.log("/// debugging", value)',
    ],
    builtIn: true,
  },
  {
    id: 'todo-log',
    name: 'TODO Logs',
    pattern: "console\\.log\\(['\"]TODO:",
    description: 'Matches console.log with TODO: prefix',
    enabled: false,
    color: '#FF9800',
    examples: [
      "console.log('TODO: remove this')",
      'console.log("TODO: fix later")',
    ],
    builtIn: true,
  },
  {
    id: 'console-dir',
    name: 'Console.dir',
    pattern: '^\\s*console\\.dir\\(',
    description: 'Matches console.dir statements',
    enabled: false,
    color: '#3F51B5',
    examples: [
      'console.dir(object)',
      '  console.dir(data, { depth: null })',
    ],
    builtIn: true,
  },
  {
    id: 'console-table',
    name: 'Console.table',
    pattern: '^\\s*console\\.table\\(',
    description: 'Matches console.table statements',
    enabled: false,
    color: '#3F51B5',
    examples: [
      'console.table(users)',
      '  console.table(data)',
    ],
    builtIn: true,
  },
  {
    id: 'console-trace',
    name: 'Console.trace',
    pattern: '^\\s*console\\.trace\\(',
    description: 'Matches console.trace statements',
    enabled: false,
    color: '#E91E63',
    examples: [
      'console.trace()',
      '  console.trace("trace point")',
    ],
    builtIn: true,
  },
  {
    id: 'python-print-debug',
    name: 'Python Debug Prints',
    pattern: '^\\s*print\\(["\']DEBUG:',
    description: 'Matches Python print statements with DEBUG prefix',
    enabled: true,
    color: '#4CAF50',
    examples: [
      'print("DEBUG:", data)',
      "print('DEBUG: user', user)",
    ],
    fileTypes: ['.py'],
    builtIn: true,
  },
  {
    id: 'python-print-commented',
    name: 'Commented Python Prints',
    pattern: '^\\s*#\\s*print\\(',
    description: 'Matches commented-out Python print statements',
    enabled: true,
    color: '#607D8B',
    examples: [
      '# print(data)',
      '  # print("debug", value)',
    ],
    fileTypes: ['.py'],
    builtIn: true,
  },
  {
    id: 'go-println-debug',
    name: 'Go Debug Println',
    pattern: '^\\s*fmt\\.Println\\("DEBUG:',
    description: 'Matches Go fmt.Println with DEBUG prefix',
    enabled: true,
    color: '#00BCD4',
    examples: [
      'fmt.Println("DEBUG:", data)',
      'fmt.Println("DEBUG: user", user)',
    ],
    fileTypes: ['.go'],
    builtIn: true,
  },
  {
    id: 'rust-println-debug',
    name: 'Rust Debug Println',
    pattern: '^\\s*println!\\("DEBUG:',
    description: 'Matches Rust println! with DEBUG prefix',
    enabled: true,
    color: '#FF6E40',
    examples: [
      'println!("DEBUG: {:?}", data);',
      'println!("DEBUG: user {:?}", user);',
    ],
    fileTypes: ['.rs'],
    builtIn: true,
  },
];

/**
 * Get file extension from file path
 */
export function getFileExtension(filePath: string): string {
  const match = filePath.match(/\.[^.]+$/);
  return match ? match[0] : '';
}

/**
 * Check if a pattern should be applied to a file
 */
export function shouldApplyPattern(
  pattern: DebugPattern,
  filePath: string
): boolean {
  if (!pattern.enabled) {
    return false;
  }

  // If no file types specified, apply to all files
  if (!pattern.fileTypes || pattern.fileTypes.length === 0) {
    return true;
  }

  const ext = getFileExtension(filePath);
  return pattern.fileTypes.includes(ext);
}
