const { createRoot } = require('react-dom/client');
const OptionsApp = require('./Options.jsx');

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(require('react').createElement(OptionsApp));
}
