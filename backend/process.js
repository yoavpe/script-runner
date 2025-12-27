const fs = require('fs');

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error('Usage: node process.js <file> <flags>');
  process.exit(1);
}

const filePath = args[0];
const flags = JSON.parse(args[1]);

fs.readFile(filePath, 'utf8', (err, data) => {
  if (err) {
    console.error('Error reading file:', err);
    process.exit(1);
  }

  let result = data;

  if (flags.action) {
    switch (flags.action) {
      case 'upper':
        result = result.toUpperCase();
        break;
      case 'lower':
        result = result.toLowerCase();
        break;
      case 'reverse':
        result = result.split('').reverse().join('');
        break;
      case 'count':
        result = `Word count: ${result.split(/\s+/).length}, Character count: ${result.length}`;
        break;
    }
  }

  if (flags.maxLines && typeof flags.maxLines === 'number') {
    const lines = result.split('\n');
    result = lines.slice(0, flags.maxLines).join('\n');
  }

  if (flags.search && flags.replace !== undefined) {
    const regex = new RegExp(flags.search, flags.ignoreCase ? 'gi' : 'g');
    result = result.replace(regex, flags.replace);
  }

  if (flags.trimLines) {
    result = result.split('\n').map(line => line.trim()).join('\n');
  }

  console.log(result);
});