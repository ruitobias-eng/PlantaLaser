import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

describe('Architecture - Core Isolation Guard', () => {
  const forbiddenPatterns = [
    /from\s+['"]react['"]/i,
    /from\s+['"]zustand['"]/i,
    /from\s+['"]@capacitor/i,
    /from\s+['"]three/i,
    /indexeddb/i,
    /document\./,
    /window\./,
    /navigator\./,
    /localStorage\./,
  ];

  function getAllTsFiles(dir: string): string[] {
    let files: string[] = [];
    const list = fs.readdirSync(dir);
    for (const file of list) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        files = files.concat(getAllTsFiles(fullPath));
      } else if (file.endsWith('.ts') && !file.endsWith('.d.ts')) {
        files.push(fullPath);
      }
    }
    return files;
  }

  it('ensures core has zero DOM, UI, or platform adapter imports', () => {
    const coreDir = path.resolve(__dirname, '../../src/core');
    const tsFiles = getAllTsFiles(coreDir);
    expect(tsFiles.length).toBeGreaterThan(5);

    const violations: { file: string; line: string }[] = [];

    for (const filePath of tsFiles) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        // Skip comments
        if (line.trim().startsWith('//') || line.trim().startsWith('*')) return;

        for (const pattern of forbiddenPatterns) {
          if (pattern.test(line)) {
            violations.push({
              file: path.relative(process.cwd(), filePath),
              line: `Line ${index + 1}: ${line.trim()}`,
            });
          }
        }
      });
    }

    expect(violations).toEqual([]);
  });
});
