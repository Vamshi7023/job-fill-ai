// JobFill AI — Build Script (Compiles .jsx source files to distribution .js)
// Run from project root: node scripts/build.js
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

// Resolve paths relative to the project root (one level up from /scripts)
const root = path.resolve(__dirname, '..');

function parseKeyArray(rawValue, envFile, variable) {
  let value = rawValue.trim();
  if ((value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1).trim();
  }

  let values;
  try {
    values = JSON.parse(value);
  } catch (err) {
    const hasOpeningBracket = value.startsWith('[');
    const hasClosingBracket = value.endsWith(']');
    if (hasOpeningBracket !== hasClosingBracket) {
      throw new Error(`${path.basename(envFile)}: ${variable} must be a comma-separated array of strings.`);
    }

    const list = hasOpeningBracket ? value.slice(1, -1).trim() : value;
    values = list
      ? list.split(',').map((item) => {
        const entry = item.trim();
        const quote = entry[0];
        if ((quote === '"' || quote === "'") && entry.endsWith(quote)) {
          return entry.slice(1, -1).trim();
        }
        return entry;
      })
      : [];
  }

  if (!Array.isArray(values) || values.some((entry) => typeof entry !== 'string')) {
    throw new Error(`${path.basename(envFile)}: ${variable} must be a comma-separated array of strings.`);
  }
  return values.map((entry) => entry.trim()).filter(Boolean);
}

function buildEnvKeys() {
  const envFile = ['.env.local', '.env']
    .map((name) => path.join(root, name))
    .find((file) => fs.existsSync(file));
  const keys = { geminiApiKeys: [], openrouterApiKeys: [] };

  if (envFile) {
    const contents = fs.readFileSync(envFile, 'utf8');
    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(/^\s*(?:export\s+)?(GEMINI_API_KEYS|OPENROUTER_API_KEYS)\s*=\s*(.*?)\s*$/);
      if (!match) continue;

      const variable = match[1];
      keys[variable === 'GEMINI_API_KEYS' ? 'geminiApiKeys' : 'openrouterApiKeys'] =
        parseKeyArray(match[2], envFile, variable);
    }
  }

  const generatedPath = path.join(root, 'env-keys.generated.js');
  const generatedCode = `globalThis.JobFill = globalThis.JobFill || {};\nglobalThis.JobFill.EnvKeys = ${JSON.stringify(keys)};\n`;
  fs.writeFileSync(generatedPath, generatedCode, 'utf8');
  console.log(`✓ Prepared environment API keys (${keys.geminiApiKeys.length} Gemini, ${keys.openrouterApiKeys.length} OpenRouter)`);
}

buildEnvKeys();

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
