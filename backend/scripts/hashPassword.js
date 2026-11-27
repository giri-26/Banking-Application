const bcrypt = require('bcryptjs');

if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
  console.error('Run this command in an interactive terminal so the password can be entered without echo.');
  process.exit(1);
}

let password = '';
process.stdout.write('Enter password (hidden), then press Enter: ');
process.stdin.setEncoding('utf8');
process.stdin.setRawMode(true);
process.stdin.resume();

process.stdin.on('data', async (input) => {
  for (const character of input) {
    if (character === '\u0003') {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\nCancelled.\n');
      process.exit(130);
    }
    if (character === '\r' || character === '\n') {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
      if (password.length < 8) {
        password = '';
        console.error('Password must be at least 8 characters long.');
        process.exitCode = 1;
        return;
      }
      try {
        const hash = await bcrypt.hash(password, 10);
        process.stdout.write(`${hash}\n`);
      } catch (error) {
        console.error('Could not create password hash:', error.message);
        process.exitCode = 1;
      } finally {
        password = '';
      }
      return;
    }
    if (character === '\u007f' || character === '\b') {
      password = password.slice(0, -1);
    } else {
      password += character;
    }
  }
});
