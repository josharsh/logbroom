// Sample file with NO debug logs - should pass clean

export function calculateTotal(items: any[]) {
  const total = items.reduce((sum, item) => sum + item.price, 0);

  // This is a legitimate production log
  console.info('Calculated total for', items.length, 'items');

  return total;
}

export function handleError(error: Error) {
  // Production error logging - should be kept
  console.error('Error occurred:', error.message);
  console.error('Stack trace:', error.stack);
}

export class Logger {
  log(message: string) {
    // This is part of the logging infrastructure
    console.log(`[${new Date().toISOString()}]`, message);
  }

  warn(message: string) {
    console.warn(`[WARNING] ${message}`);
  }

  error(message: string, error?: Error) {
    console.error(`[ERROR] ${message}`, error);
  }
}
