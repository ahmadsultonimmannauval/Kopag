const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const sourceDirectory = path.resolve(__dirname, '..', 'src');
const ignoredDirectories = new Set(['node_modules', 'coverage']);
const files = [];

function collectJavaScriptFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) {
        collectJavaScriptFiles(path.join(directory, entry.name));
      }
      continue;
    }

    if (entry.isFile() && entry.name.endsWith('.js')) {
      files.push(path.join(directory, entry.name));
    }
  }
}

if (!fs.existsSync(sourceDirectory)) {
  console.error(`Source directory not found: ${sourceDirectory}`);
  process.exit(1);
}

collectJavaScriptFiles(sourceDirectory);

if (files.length === 0) {
  console.error('No JavaScript source files were found to check.');
  process.exit(1);
}

let hasErrors = false;

for (const file of files.sort()) {
  const result = spawnSync(process.execPath, ['--check', file], {
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    hasErrors = true;
    console.error(`\n[SYNTAX ERROR] ${path.relative(process.cwd(), file)}`);
    if (result.stderr) process.stderr.write(result.stderr);
    if (result.stdout) process.stdout.write(result.stdout);
  } else {
    console.log(`[OK] ${path.relative(process.cwd(), file)}`);
  }
}

if (hasErrors) {
  console.error('\nJavaScript syntax validation failed.');
  process.exit(1);
}

console.log(`\nJavaScript syntax validation passed (${files.length} files).`);
