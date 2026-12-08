// JobFill AI — On-Page Floating Quick-Fill Widget
(function () {
  const root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : self);
  root.JobFill = root.JobFill || {};

  let floatingHost = null;
  let floatingShadow = null;
  let isMinimized = false;
  let isDismissed = false;

  function ensureFloatingHost() {
    if (floatingHost) return floatingHost;
    floatingHost = document.createElement('div');
    floatingHost.id = 'jobfill-floating-host';
    floatingHost.style.position = 'fixed';
    floatingHost.style.bottom = '20px';
    floatingHost.style.right = '20px';
    floatingHost.style.zIndex = '2147483647';
    floatingHost.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    floatingShadow = floatingHost.attachShadow({ mode: 'open' });
    document.documentElement.appendChild(floatingHost);
    return floatingHost;
  }

  function removeFloatingWidget() {
    if (floatingHost && floatingHost.parentElement) {
      floatingHost.parentElement.removeChild(floatingHost);
      floatingHost = null;
      floatingShadow = null;
    }
  }

  async function renderFloatingWidget(pagePreparedState, onInstantFill) {
    if (isDismissed) return;
    const { showFloatingBtn } = await chrome.storage.local.get('showFloatingBtn');
    if (showFloatingBtn === false) {
      removeFloatingWidget();
      return;
    }

    if (!pagePreparedState || !pagePreparedState.fieldsCount) {
      removeFloatingWidget();
      return;
    }

    ensureFloatingHost();
    const count = pagePreparedState.allValues?.length || pagePreparedState.directCount || pagePreparedState.fieldsCount;

    const css = `
      * { box-sizing: border-box; margin: 0; padding: 0; }
      .jf-widget {
        background: #101826;
        border: 1px solid #24324a;
        border-radius: 24px;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 15px rgba(52, 211, 153, 0.15);
        color: #e7edf7;
        font-size: 13px;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 10px 6px 12px;
        transition: all 0.25s ease;
        user-select: none;
      }
      .jf-widget:hover {
        border-color: #34d399;
        box-shadow: 0 12px 30px -5px rgba(0, 0, 0, 0.6), 0 0 20px rgba(52, 211, 153, 0.25);
      }
      .jf-badge-icon {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: linear-gradient(135deg, #34d399, #059669);
        color: #05261c;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        font-weight: bold;
        flex: none;
      }
      .jf-pulse {
        animation: jfPulseAnim 1.6s infinite ease-in-out;
      }
      @keyframes jfPulseAnim {
        0% { transform: scale(0.95); opacity: 0.8; }
        50% { transform: scale(1.08); opacity: 1; }
        100% { transform: scale(0.95); opacity: 0.8; }
      }
      .jf-info {
        display: flex;
        flex-direction: column;
        line-height: 1.2;
        margin-right: 4px;
      }
      .jf-title {
        font-size: 12px;
        font-weight: 600;
        color: #e7edf7;
      }
      .jf-sub {
        font-size: 10px;
        color: #8ea0bd;
      }
      .jf-fill-btn {
        background: linear-gradient(135deg, #34d399, #10b981);
        color: #05261c;
        border: none;
        border-radius: 16px;
        padding: 6px 12px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 4px;
        transition: all 0.2s ease;
        box-shadow: 0 2px 8px rgba(52, 211, 153, 0.3);
      }
      .jf-fill-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(52, 211, 153, 0.45);
      }
      .jf-fill-btn:active {
        transform: translateY(0);
      }
      .jf-fill-btn.preparing {
        background: #1e293b;
        color: #94a3b8;
        box-shadow: none;
        cursor: pointer;
      }
      .jf-tool-btn {
        background: transparent;
        border: none;
        color: #64748b;
        cursor: pointer;
        font-size: 13px;
        width: 18px;
        height: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: color 0.15s;
      }
      .jf-tool-btn:hover {
        color: #e7edf7;
      }
      .jf-mini-pill {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: #101826;
        border: 2px solid #34d399;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4), 0 0 12px rgba(52, 211, 153, 0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: #34d399;
        font-size: 16px;
        font-weight: bold;
        transition: transform 0.2s;
      }
      .jf-mini-pill:hover {
        transform: scale(1.1);
      }
    `;

    if (isMinimized) {
      floatingShadow.innerHTML = `
        <style>${css}</style>
        <div class="jf-mini-pill" id="jfExpandBtn" title="JobFill AI (${count} fields ready)">⚡</div>
      `;
      floatingShadow.getElementById('jfExpandBtn').addEventListener('click', () => {
        isMinimized = false;
        renderFloatingWidget(pagePreparedState, onInstantFill);
      });
      return;
    }

    const isFilled = pagePreparedState.status === 'filled';
    const isPreparing = pagePreparedState.status === 'preparing';

    let statusText = '';
    let btnText = '';

    if (isFilled) {
      statusText = `All fields populated`;
      btnText = `⚡ Re-Fill`;
    } else if (isPreparing) {
      const remaining = pagePreparedState.unfilledCount !== undefined ? pagePreparedState.unfilledCount : pagePreparedState.fieldsCount;
      statusText = `Preparing ${remaining} fields…`;
      btnText = `⚡ Fill Direct`;
    } else {
      const remaining = pagePreparedState.unfilledCount !== undefined ? pagePreparedState.unfilledCount : (pagePreparedState.allValues.length || count);
      statusText = `${remaining} fields ready to fill`;
      btnText = `⚡ Fill Now`;
    }

    floatingShadow.innerHTML = `
      <style>${css}</style>
      <div class="jf-widget">
        <div class="jf-badge-icon ${isPreparing ? 'jf-pulse' : ''}">⚡</div>
        <div class="jf-info">
          <span class="jf-title">JobFill AI</span>
          <span class="jf-sub" id="jfStatusText">${statusText}</span>
        </div>
        <button class="jf-fill-btn ${isPreparing ? 'preparing' : ''}" id="jfInstantBtn">
          ${btnText}
        </button>
        <button class="jf-tool-btn" id="jfMinBtn" title="Minimize">−</button>
        <button class="jf-tool-btn" id="jfCloseBtn" title="Dismiss">×</button>
      </div>
    `;

    floatingShadow.getElementById('jfInstantBtn').addEventListener('click', () => {
      if (typeof onInstantFill === 'function') onInstantFill();
    });

    floatingShadow.getElementById('jfMinBtn').addEventListener('click', () => {
      isMinimized = true;
      renderFloatingWidget(pagePreparedState, onInstantFill);
    });

    floatingShadow.getElementById('jfCloseBtn').addEventListener('click', () => {
      isDismissed = true;
      removeFloatingWidget();
    });
  }

  function updateFloatingWidgetFilling() {
    if (!floatingShadow) return;
    const btn = floatingShadow.getElementById('jfInstantBtn');
    const statusText = floatingShadow.getElementById('jfStatusText');
    if (btn) {
      btn.textContent = 'Filling…';
      btn.disabled = true;
    }
    if (statusText) statusText.textContent = 'Filling form fields…';
  }

  function updateFloatingWidgetFilled(filledCount) {
    if (!floatingShadow) return;
    const btn = floatingShadow.getElementById('jfInstantBtn');
    const statusText = floatingShadow.getElementById('jfStatusText');
    if (btn) {
      btn.textContent = `✅ Filled (${filledCount})`;
      btn.disabled = false;
      setTimeout(() => {
        if (btn) btn.textContent = '⚡ Re-Fill';
      }, 3500);
    }
    if (statusText) statusText.textContent = `All fields populated (${filledCount} filled)`;
  }

  function updateFloatingWidgetError(errMsg) {
    if (!floatingShadow) return;
    const btn = floatingShadow.getElementById('jfInstantBtn');
    const statusText = floatingShadow.getElementById('jfStatusText');
    if (btn) {
      btn.textContent = 'Retry';
      btn.disabled = false;
    }
    if (statusText) statusText.textContent = 'Could not fill: ' + (errMsg || 'Error');
  }

  root.JobFill.Widget = {
    renderFloatingWidget,
    removeFloatingWidget,
    updateFloatingWidgetFilling,
    updateFloatingWidgetFilled,
    updateFloatingWidgetError,
    getHost: () => floatingHost,
    resetDismissed: () => { isDismissed = false; }
  };
})();

module.exports = globalThis.JobFill.Widget;

