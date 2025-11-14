#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('Packaging Claude Code Router...');

try {
  // Build first
  console.log('Building project...');
  execSync('npm run build', { stdio: 'inherit' });
  
  // Create bin directory
  console.log('Creating bin directory...');
  if (fs.existsSync('bin')) {
    execSync('rm -rf bin');
  }
  fs.mkdirSync('bin');
  
  // Package with pkg
  console.log('Creating executables...');
  execSync('pkg dist/cli.js --targets node20-macos-arm64,node20-macos-x64,node20-linux-x64,node20-win-x64 --out-path ./bin', { stdio: 'inherit' });
  
  // Copy necessary runtime files
  console.log('Copying runtime files...');
  
  // Copy tiktoken wasm
  fs.copyFileSync('node_modules/tiktoken/tiktoken_bg.wasm', 'bin/tiktoken_bg.wasm');
  
  // Copy UI
  fs.copyFileSync('dist/index.html', 'bin/index.html');
  
  // Create README for bin directory
  const readmeContent = `# Claude Code Router - Standalone Executables

## Files

- \`cli-macos-arm64\` - macOS Apple Silicon executable
- \`cli-macos-x64\` - macOS Intel executable  
- \`cli-linux-x64\` - Linux x64 executable
- \`cli-win-x64.exe\` - Windows x64 executable
- \`tiktoken_bg.wasm\` - Required WASM file (must be in same directory)
- \`index.html\` - Web UI (must be in same directory)

## Usage

Make sure all files are in the same directory, then run:

### macOS/Linux
\`\`\`bash
./cli-macos-arm64 -v
./cli-macos-arm64 start
\`\`\`

### Windows
\`\`\`cmd
cli-win-x64.exe -v
cli-win-x64.exe start
\`\`\`

## Important

**The executable must be in the same directory as \`tiktoken_bg.wasm\` and \`index.html\`.**

Do not rename or move files separately - keep them together.
`;
  
  fs.writeFileSync('bin/README.md', readmeContent);
  
  console.log('\n✅ Packaging completed successfully!');
  console.log('\nGenerated files in bin/ directory:');
  console.log('  📦 cli-macos-arm64 (macOS Apple Silicon)');
  console.log('  📦 cli-macos-x64 (macOS Intel)');
  console.log('  📦 cli-linux-x64 (Linux x64)');
  console.log('  📦 cli-win-x64.exe (Windows x64)');
  console.log('  📄 tiktoken_bg.wasm (required)');
  console.log('  📄 index.html (required)');
  console.log('  📖 README.md');
  console.log('\n⚠️  Important: All files must stay in the same directory!');
  
} catch (error) {
  console.error('❌ Packaging failed:', error.message);
  process.exit(1);
}
