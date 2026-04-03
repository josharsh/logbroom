// Sample TypeScript file with various debug logs

export function authenticateUser(email: string, password: string) {
  console.log('🐛 authenticateUser called with:', email);

  const user = findUser(email);
  console.log('🐛 user found:', user);

  if (!user) {
    console.log('DEBUG: User not found');
    return null;
  }

  // console.log('checking password');
  const isValid = validatePassword(password, user.hash);
  console.log('👀 password validation result:', isValid);

  if (isValid) {
    console.log('XXX SUCCESS - remove this log!');
    return generateToken(user);
  }

  return null;
}

export function processData(data: any[]) {
  console.log('🔥 Processing data array');

  const results = data.map(item => {
    console.log('TMP: processing item', item);
    return transformItem(item);
  });

  // debugger
  console.log('/// Final results:', results);

  return results;
}

function findUser(email: string) {
  // Production code - keep this log
  console.info('Looking up user:', email);
  return { id: 1, email, hash: 'abc123' };
}

function validatePassword(password: string, hash: string) {
  // This is a proper log, not debug
  return true;
}

function generateToken(user: any) {
  console.log('TODO: implement actual JWT');
  return 'fake-token';
}

function transformItem(item: any) {
  return item;
}
