document.addEventListener('DOMContentLoaded', function () {

    var tank = document.getElementById('akv-tank');
    var itemsLayer = document.getElementById('akv-items');
    var palette = document.querySelectorAll('.palette-btn');
    var waterColor = document.getElementById('akv-water-color');
    var clearBtn = document.getElementById('akv-clear');

    var SAND_HEIGHT = 56;
    var idCounter = 0;

    // ---------- Color helpers ----------
    function hexToRgb(hex) {
        hex = hex.replace('#', '');
        if (hex.length === 3) hex = hex.split('').map(function (c) { return c + c; }).join('');
        var n = parseInt(hex, 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    function rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(function (v) {
            var x = Math.max(0, Math.min(255, Math.round(v))).toString(16);
            return x.length === 1 ? '0' + x : x;
        }).join('');
    }
    function lighten(hex, p) {
        var c = hexToRgb(hex);
        return rgbToHex(c[0] + (255 - c[0]) * p, c[1] + (255 - c[1]) * p, c[2] + (255 - c[2]) * p);
    }
    function darken(hex, p) {
        var c = hexToRgb(hex);
        return rgbToHex(c[0] * (1 - p), c[1] * (1 - p), c[2] * (1 - p));
    }

    function applyWater(hex) {
        tank.style.setProperty('--akv-top', lighten(hex, 0.15));
        tank.style.setProperty('--akv-mid', hex);
        tank.style.setProperty('--akv-bottom', darken(hex, 0.35));
    }

    applyWater(waterColor.value);
    waterColor.addEventListener('input', function () { applyWater(waterColor.value); });

    // ---------- Create an item element ----------
    function createItem(type, emoji, name) {
        var el = document.createElement('div');
        el.className = 'akv-item ' + type;
        el.dataset.id = 'item-' + (++idCounter);
        el.dataset.type = type;
        el.title = name;

        var span = document.createElement('span');
        span.className = 'akv-emoji';
        span.textContent = emoji;
        el.appendChild(span);

        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'akv-delete';
        del.title = 'Obriši';
        del.textContent = '×';
        del.addEventListener('click', function (e) {
            e.stopPropagation();
            el.remove();
        });
        el.appendChild(del);

        return el;
    }

    // ---------- Spawn with sensible initial position ----------
    function spawnItem(type, emoji, name) {
        var el = createItem(type, emoji, name);
        itemsLayer.appendChild(el);   // must be in DOM to measure

        var tankRect = tank.getBoundingClientRect();
        var w = tankRect.width;
        var h = tankRect.height;
        var itemW = el.offsetWidth;
        var itemH = el.offsetHeight;

        var x, y;

        if (type === 'fish') {
            var maxX = Math.max(0, w - itemW - 20);
            var maxY = Math.max(0, h - SAND_HEIGHT - itemH - 20);
            x = 20 + Math.random() * maxX;
            y = 20 + Math.random() * maxY;
        } else {
            // Decor: bottom area, slightly planted into the sand
            var maxX2 = Math.max(0, w - itemW - 20);
            x = 20 + Math.random() * maxX2;
            y = h - SAND_HEIGHT - itemH + 12;
            if (y < 0) y = 0;
        }

        el.style.left = Math.round(x) + 'px';
        el.style.top = Math.round(y) + 'px';

        makeDraggable(el);
        return el;
    }

    // ---------- Palette clicks ----------
    palette.forEach(function (btn) {
        btn.addEventListener('click', function () {
            spawnItem(btn.dataset.type, btn.dataset.emoji, btn.dataset.name);
        });
    });

    // ---------- Clear all ----------
    clearBtn.addEventListener('click', function () {
        if (!itemsLayer.children.length) return;
        if (!confirm('Obrisati sve iz akvarijuma?')) return;
        itemsLayer.innerHTML = '';
    });

    // ---------- Dragging (pointer events) ----------
    var dragEl = null;
    var dragOffsetX = 0;
    var dragOffsetY = 0;

    function makeDraggable(el) {
        el.addEventListener('pointerdown', function (e) {
            if (e.target.closest('.akv-delete')) return;  // don't drag when clicking ×
            e.preventDefault();

            dragEl = el;
            var r = el.getBoundingClientRect();
            dragOffsetX = e.clientX - r.left;
            dragOffsetY = e.clientY - r.top;

            el.classList.add('dragging');
            el.setPointerCapture(e.pointerId);
        });

        el.addEventListener('pointermove', function (e) {
            if (dragEl !== el) return;
            e.preventDefault();

            var tankRect = tank.getBoundingClientRect();
            var x = e.clientX - tankRect.left - dragOffsetX;
            var y = e.clientY - tankRect.top - dragOffsetY;

            var maxX = tankRect.width - el.offsetWidth;
            var maxY = tankRect.height - el.offsetHeight;

            if (x < 0) x = 0;
            if (y < 0) y = 0;
            if (x > maxX) x = maxX;
            if (y > maxY) y = maxY;

            el.style.left = x + 'px';
            el.style.top = y + 'px';
        });

        function endDrag(e) {
            if (dragEl !== el) return;
            el.classList.remove('dragging');
            dragEl = null;
            try { el.releasePointerCapture(e.pointerId); } catch (err) { }
        }
        el.addEventListener('pointerup', endDrag);
        el.addEventListener('pointercancel', endDrag);
    }

    // ---------- PNG export ----------
    document.getElementById('btn-png').addEventListener('click', function () {
        tank.classList.add('capturing');
        html2canvas(tank, { scale: 2, backgroundColor: '#ffffff' }).then(function (canvas) {
            tank.classList.remove('capturing');
            var link = document.createElement('a');
            link.download = 'Akvarijum.png';
            link.href = canvas.toDataURL('image/png');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }).catch(function (err) {
            tank.classList.remove('capturing');
            console.error('PNG export failed:', err);
            alert('Greška pri izvozu PNG-a.');
        });
    });

    // ---------- PDF export ----------
    document.getElementById('btn-pdf').addEventListener('click', function () {
        tank.classList.add('capturing');
        html2canvas(tank, { scale: 2, backgroundColor: '#ffffff' }).then(function (c) {
            tank.classList.remove('capturing');
            var imgData = c.toDataURL('image/png');
            var pdf = new window.jspdf.jsPDF('l', 'mm', 'a4');   // landscape — wide tank
            var pageW = pdf.internal.pageSize.getWidth();
            var pageH = pdf.internal.pageSize.getHeight();
            var margin = 10;
            var w = pageW - margin * 2;
            var h = w * (c.height / c.width);
            if (h > pageH - margin * 2) {
                h = pageH - margin * 2;
                w = h * (c.width / c.height);
            }
            pdf.addImage(imgData, 'PNG', (pageW - w) / 2, (pageH - h) / 2, w, h);
            pdf.save('Akvarijum.pdf');
        }).catch(function (err) {
            tank.classList.remove('capturing');
            console.error('PDF export failed:', err);
            alert('Greška pri izvozu PDF-a.');
        });
    });

});