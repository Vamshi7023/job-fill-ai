require('../shared/utils/utils.js');
require('../shared/constants/rules.js');
require('../content/filler/direct-filler.js');

const { createRoot } = require('react-dom/client');
const PopupApp = require('./Popup.jsx');

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(require('react').createElement(PopupApp));
}
