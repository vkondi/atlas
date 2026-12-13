#!/usr/bin/env node

/**
 * Validates that markdown files have exactly one Hits visitor badge.
 * This catches duplicate badges that might be added during file merges.
 *
 * Usage: node scripts/validate-duplicate-badges.js
 */

const fs = require('fs');
const path = require('path');

const HITS_PATTERN = /!\[Hits\]/g;
let errorCount = 0;

function getMdFiles(dir, files = []) {
  const list = fs.readdirSync(dir);
  for (const file of list) {
    // Ignore node_modules, .git, and .husky
    if (file === 'node_modules' || file === '.git' || file === '.husky') {
      continue;
    }
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      getMdFiles(filePath, files);
    } else if (file.endsWith('.md')) {
      files.push(filePath);
    }
  }
  return files;
}

function validateDuplicateBadges() {
  console.log('🔍 Checking for duplicate Hits badges...\n');

  const rootDir = path.join(__dirname, '..');
  const mdFiles = getMdFiles(rootDir);

  for (const file of mdFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const matches = content.match(HITS_PATTERN);

    if (matches && matches.length > 1) {
      const relativePath = path.relative(rootDir, file);
      console.error(
        `❌ ${relativePath}: Found ${matches.length} Hits badges (expected 1)`,
      );
      errorCount++;
    }
  }

  if (errorCount === 0) {
    console.log(
      `✅ All ${mdFiles.length} markdown files have exactly one Hits badge!\n`,
    );
    process.exit(0);
  } else {
    console.error(
      `\n❌ Found ${errorCount} file(s) with duplicate Hits badges.\n`,
    );
    console.log('Fix by ensuring each markdown file has exactly one:');
    console.log(
      '![Hits](https://api.visitorbadge.io/api/visitors?path=vkondi.atlas.<relative-path>)\n',
    );
    process.exit(1);
  }
}

validateDuplicateBadges();
