/* A category page (svadby/, stuzkove/ ...): lightbox, and his balanced columns. Loaded right after the grid, so the photos
   are in their columns before the first paint. Without this script the photos flow in plain CSS columns and open as files. */
(function () {
  'use strict';
  var grid = document.getElementById('kat-grid');
  var photos = [].slice.call(grid.querySelectorAll('a'));
  var small = window.matchMedia('(max-width: 600px)');
  // One photo per column per row, placed into the shortest column first: keeps the column counts within one and the
  // bottoms close. data-order follows the visual rows so the lightbox arrows read left to right too.
  function deal() {
    var n = small.matches ? 2 : 4;
    var cols = JFBalanceColumns(photos, n, function (a) {
      var img = a.querySelector('img');
      return img.getAttribute('height') / img.getAttribute('width');
    });
    var order = 0, r, c;
    for (r = 0; r * n < photos.length; r++) {
      for (c = 0; c < n; c++) if (cols[c][r]) cols[c][r].setAttribute('data-order', order++);
    }
    grid.textContent = '';
    grid.classList.remove('masonry--flat');
    cols.forEach(function (list) {
      var col = document.createElement('div');
      col.className = 'masonry__col';
      list.forEach(function (a) { col.appendChild(a); });
      grid.appendChild(col);
    });
  }
  deal();
  if (small.addEventListener) small.addEventListener('change', deal);
  else if (small.addListener) small.addListener(deal);
  JFLightbox({ selector: '#kat-grid a', group: '#kat-grid', download: true, downloadIcon: true, captions: false });

  // phones: keep the marked category visible in the scrolling menu row
  var menu = document.getElementById('menu'), cur = menu.querySelector('[aria-current]');
  if (cur && menu.scrollWidth > menu.clientWidth) menu.scrollLeft = cur.offsetLeft - (menu.clientWidth - cur.offsetWidth) / 2;
})();
