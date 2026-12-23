/* 日夜切换：在页面画出来之前就定好颜色，免得闪一下。没有选过时跟随系统。 */
(function () {
  var r = document.documentElement;
  try { var t = localStorage.getItem('lm-theme'); if (t === 'dark' || t === 'light') r.dataset.theme = t; } catch (e) { /* 存不了就跟随系统 */ }
  window.LiveMapTheme = {
    isDark: function () { return r.dataset.theme ? r.dataset.theme === 'dark' : !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); },
    toggle: function () {
      r.dataset.theme = this.isDark() ? 'light' : 'dark';
      try { localStorage.setItem('lm-theme', r.dataset.theme); } catch (e) { /* 只在本页有效 */ }
      window.dispatchEvent(new Event('lm-theme'));
    }
  };
})();
