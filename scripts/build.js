// JobFill AI — Build Script (Compiles .jsx source files to distribution .js)
// Run from project root: node scripts/build.js
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

// Resolve paths relative to the project root (one level up from /scripts)
const root = path.resolve(__dirname, '..');

console.log('⚡ Compiling JSX source files to browser-ready JavaScript...');

function buildFile(srcRelPath, destRelPath, rootRenderCall) {
  const srcPath  = path.join(root, srcRelPath);
  const destPath = path.join(root, destRelPath);

  const code = fs.readFileSync(srcPath, 'utf8');
  const cleanCode = code
    .replace(/^import\s+.*?;?\s*$/gm, '')
    .replace(/^export\s+default\s+/gm, '');

  const result = esbuild.transformSync(cleanCode, {
    loader: 'jsx',
    jsxFactory: 'React.createElement',
    jsxFragment: 'React.Fragment'
  });

  const wrapped = `// Auto-compiled from ${path.basename(srcPath)} via esbuild\n(function () {\n  const { useState, useEffect, useRef, useCallback } = React;\n${result.code}\n\n  const rootEl = document.getElementById('root');\n  if (rootEl && typeof ReactDOM !== 'undefined') {\n    ${rootRenderCall}\n  }\n})();\n`;

  fs.writeFileSync(destPath, wrapped, 'utf8');
  console.log(`✓ Compiled ${srcRelPath} -> ${destRelPath} (${wrapped.length} bytes)`);
}

// ─── Compile JSX ──────────────────────────────────────────────────────────────
buildFile('src/options/Options.jsx', 'options.js', 'ReactDOM.createRoot(rootEl).render(React.createElement(OptionsApp));');
buildFile('src/options/Options.jsx', 'output.js',  'ReactDOM.createRoot(rootEl).render(React.createElement(OptionsApp));');
buildFile('src/popup/Popup.jsx',    'popup.js',    'ReactDOM.createRoot(rootEl).render(React.createElement(PopupApp));');

// ─── Synchronise CSS ──────────────────────────────────────────────────────────
const optionsCss = path.join(root, 'options.css');
const popupCss   = path.join(root, 'popup.css');

if (fs.existsSync(optionsCss)) {
  fs.copyFileSync(optionsCss, path.join(root, 'output.css'));
  fs.copyFileSync(optionsCss, path.join(root, 'src/options/Options.css'));
}
if (fs.existsSync(popupCss)) {
  fs.copyFileSync(popupCss, path.join(root, 'src/popup/Popup.css'));
}

console.log('✅ Build complete! All JSX files compiled into distribution JS.');
