/* ============================================================
   Reusable DOM feedback effects: toast + confetti burst.
   ============================================================ */
(function (root) {
  'use strict';
  const F = root.Ferrous = root.Ferrous || {};

  F.createToast = function (node, { duration = 2600 } = {}) {
    let timer = null;
    return function toast(message) {
      node.textContent = message;
      node.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(() => node.classList.remove('show'), duration);
    };
  };

  F.createConfetti = function (container, {
    colors = ['#e2542c', '#ffc857', '#6ee7a0', '#7cc4ff', '#f3efe7', '#ff8f6b'],
    lifetime = 3800
  } = {}) {
    return function confetti(count = 80) {
      for (let i = 0; i < count; i++) {
        const bit = document.createElement('i');
        bit.className = 'confetti-bit';
        bit.style.left = (Math.random() * 100) + 'vw';
        bit.style.background = colors[Math.floor(Math.random() * colors.length)];
        bit.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px');
        bit.style.setProperty('--rot', (Math.random() * 720 + 180) + 'deg');
        bit.style.animationDuration = (1.8 + Math.random() * 1.5) + 's';
        bit.style.animationDelay = (Math.random() * 0.35) + 's';
        bit.style.opacity = (0.7 + Math.random() * 0.3).toFixed(2);
        container.appendChild(bit);
        setTimeout(() => bit.remove(), lifetime);
      }
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
