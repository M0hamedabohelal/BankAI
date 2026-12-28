// Copies the production build to the repo root, which GitHub Pages serves from main /(root).
import { cpSync, mkdirSync, rmSync } from 'node:fs';

rmSync('assets', { recursive: true, force: true });
mkdirSync('assets', { recursive: true });
cpSync('dist/index.html', 'index.html');
cpSync('dist/assets', 'assets', { recursive: true });
