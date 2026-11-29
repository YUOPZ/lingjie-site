(function () {
  'use strict';

  var doc = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 顶栏滚动态 ---------- */
  var head = doc.querySelector('.site-head');
  function onScroll() {
    if (!head) return;
    head.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 移动端导航 ---------- */
  var toggle = doc.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = doc.documentElement.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    doc.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        doc.documentElement.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- 滚动入场 ---------- */
  var items = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  if (items.length) {
    if (reduce) {
      items.forEach(function (el) { el.classList.add('in'); });
    } else {
      // 用位置计算而不是 IntersectionObserver：锚点直达、前进后退、首屏定位都能正确触发
      var ticking = false;
      var update = function () {
        ticking = false;
        var vh = window.innerHeight || 800;
        for (var i = 0; i < items.length; i++) {
          var el = items[i];
          if (el.classList.contains('in')) continue;
          var r = el.getBoundingClientRect();
          if (r.top < vh * 0.92 && r.bottom > -80) el.classList.add('in');
        }
      };
      var schedule = function () {
        if (ticking) return;
        ticking = true;
        if (window.requestAnimationFrame) window.requestAnimationFrame(update);
        else setTimeout(update, 16);
      };
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule, { passive: true });
      window.addEventListener('hashchange', schedule);
      window.addEventListener('load', update);
      update();
      setTimeout(update, 120);
    }
  }

  /* ---------- 截图灯箱 ---------- */
  var box = doc.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', '截图预览');
  box.innerHTML =
    '<button class="lb-close" type="button" aria-label="关闭">×</button>' +
    '<div><img alt=""><p></p></div>';
  doc.body.appendChild(box);

  var boxImg = box.querySelector('img');
  var boxCap = box.querySelector('p');

  function openShot(src, alt, cap) {
    boxImg.src = src;
    boxImg.alt = alt || '';
    boxCap.textContent = cap || '';
    box.classList.add('is-open');
    doc.body.style.overflow = 'hidden';
    box.querySelector('.lb-close').focus();
  }
  function closeShot() {
    box.classList.remove('is-open');
    doc.body.style.overflow = '';
  }

  doc.querySelectorAll('[data-shot]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var img = btn.querySelector('img');
      openShot(btn.getAttribute('data-shot'), img ? img.alt : '', btn.getAttribute('data-caption') || '');
    });
  });
  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.classList.contains('lb-close')) closeShot();
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && box.classList.contains('is-open')) closeShot();
  });

  /* ---------- 复制 ---------- */
  doc.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function () {
        var old = btn.textContent;
        btn.textContent = '已复制';
        btn.disabled = true;
        setTimeout(function () {
          btn.textContent = old;
          btn.disabled = false;
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
      function fallback() {
        var ta = doc.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        doc.body.appendChild(ta);
        ta.select();
        try { doc.execCommand('copy'); done(); } catch (err) { /* 忽略 */ }
        doc.body.removeChild(ta);
      }
    });
  });

  /* ---------- 玩法页锚点高亮 ---------- */
  var subLinks = Array.prototype.slice.call(doc.querySelectorAll('.subnav a'));
  if (subLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    subLinks.forEach(function (a) {
      var id = a.getAttribute('href').replace('#', '');
      var sec = doc.getElementById(id);
      if (sec) map[id] = a;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        subLinks.forEach(function (a) { a.classList.remove('is-active'); });
        var active = map[e.target.id];
        if (active) active.classList.add('is-active');
      });
    }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });
    Object.keys(map).forEach(function (id) { spy.observe(doc.getElementById(id)); });
  }

  var y = doc.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
