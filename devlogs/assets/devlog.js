/* DevLogs article behaviour: theme, reading progress, TOC highlight, copy buttons, Prism, Mermaid. */
(function () {
  'use strict';
  var root = document.documentElement;
  var KEY = 'sibam-theme';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Theme (shares the portfolio's saved choice) --------------------------
  function applyTheme(theme, persist) {
    if (!reduce) { root.classList.add('theme-fade'); window.setTimeout(function () { root.classList.remove('theme-fade'); }, 450); }
    root.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0B1220' : '#F7FAFF');
    if (persist) { try { window.localStorage.setItem(KEY, theme); } catch (e) {} }
    renderDiagrams();
  }
  var toggle = document.getElementById('theme-toggle');
  if (toggle) toggle.addEventListener('click', function () {
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
  });

  // ---- Reading progress + back to top ---------------------------------------
  var bar = document.querySelector('.progress i');
  var top = document.querySelector('.to-top');
  var article = document.querySelector('.article');
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (article && bar) {
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight * 0.6;
      var done = Math.min(1, Math.max(0, (-rect.top + window.innerHeight * 0.2) / Math.max(total, 1)));
      bar.style.transform = 'scaleX(' + done + ')';
    }
    if (top) top.classList.toggle('is-on', window.scrollY > 700);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  // ---- TOC highlight --------------------------------------------------------
  var links = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  if ('IntersectionObserver' in window && links.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id); });
      });
    }, { rootMargin: '-15% 0px -75% 0px' });
    targets.forEach(function (el) { if (el) io.observe(el); });
  }
  // Close the mobile contents list after choosing an item.
  document.querySelectorAll('.toc-mobile a').forEach(function (a) {
    a.addEventListener('click', function () { var d = a.closest('details'); if (d) d.removeAttribute('open'); });
  });

  // ---- Copy buttons ---------------------------------------------------------
  document.querySelectorAll('.code .copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var code = btn.closest('.code').querySelector('code');
      var text = code ? code.textContent : '';
      var done = function () { btn.textContent = 'Copied'; window.setTimeout(function () { btn.textContent = 'Copy'; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
      else done();
    });
  });

  // ---- Prism ---------------------------------------------------------------
  if (window.Prism) window.Prism.highlightAll();

  // ---- Mermaid (re-rendered when the theme changes) --------------------------
  function renderDiagrams() {
    if (!window.mermaid) return;
    var dark = root.getAttribute('data-theme') === 'dark';
    var v = dark
      ? { background: 'transparent', primaryColor: '#18305a', primaryTextColor: '#f4f7ff', primaryBorderColor: '#6f9bff', lineColor: '#9db4dc', secondaryColor: '#142541', tertiaryColor: '#0f1d36', noteBkgColor: '#2a2350', noteTextColor: '#e9e5ff', noteBorderColor: '#a597ff', actorBkg: '#18305a', actorBorder: '#6f9bff', actorTextColor: '#f4f7ff', actorLineColor: '#6f7f9f', signalColor: '#c9d6ee', signalTextColor: '#e6eefc', labelBoxBkgColor: '#142541', labelBoxBorderColor: '#6f9bff', labelTextColor: '#f4f7ff', loopTextColor: '#e6eefc', activationBkgColor: '#25427a', activationBorderColor: '#6f9bff', sequenceNumberColor: '#06101f', clusterBkg: '#0f1d36', clusterBorder: '#3b5388', edgeLabelBackground: '#0b1220', titleColor: '#f4f7ff', classText: '#f4f7ff' }
      : { background: 'transparent', primaryColor: '#e8f0ff', primaryTextColor: '#14233d', primaryBorderColor: '#2864e8', lineColor: '#4a5b78', secondaryColor: '#eef4ff', tertiaryColor: '#f7faff', noteBkgColor: '#efeaff', noteTextColor: '#2b2160', noteBorderColor: '#6d5ae6', actorBkg: '#e8f0ff', actorBorder: '#2864e8', actorTextColor: '#14233d', actorLineColor: '#8393b0', signalColor: '#34445f', signalTextColor: '#14233d', labelBoxBkgColor: '#eef4ff', labelBoxBorderColor: '#2864e8', labelTextColor: '#14233d', loopTextColor: '#14233d', activationBkgColor: '#d3e2ff', activationBorderColor: '#2864e8', sequenceNumberColor: '#ffffff', clusterBkg: '#f1f6ff', clusterBorder: '#a9bde6', edgeLabelBackground: '#ffffff', titleColor: '#14233d', classText: '#14233d' };
    window.mermaid.initialize({ startOnLoad: false, theme: 'base', securityLevel: 'strict', fontFamily: 'Manrope, system-ui, sans-serif', themeVariables: v, flowchart: { htmlLabels: true, curve: 'basis', useMaxWidth: true }, sequence: { useMaxWidth: true, mirrorActors: false, wrap: false, width: 118, height: 46, actorMargin: 22, messageMargin: 30, boxMargin: 8, diagramMarginX: 10, messageFontSize: 14, actorFontSize: 14, noteFontSize: 13 }, class: { useMaxWidth: true } });
    var nodes = Array.prototype.slice.call(document.querySelectorAll('pre.mermaid'));
    nodes.forEach(function (n) {
      if (!n.getAttribute('data-src')) n.setAttribute('data-src', n.textContent);
      n.removeAttribute('data-processed');
      n.textContent = n.getAttribute('data-src');
    });
    window.mermaid.run({ nodes: nodes }).then(function () { document.documentElement.setAttribute('data-diagrams', 'ready'); }, function (err) {
      document.documentElement.setAttribute('data-diagrams', 'error');
      if (window.console) console.error('Mermaid failed to render a diagram:', err);
    });
  }
  renderDiagrams();
})();
