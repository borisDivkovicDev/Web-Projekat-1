document.addEventListener('DOMContentLoaded', function () {

    var tank = document.getElementById('akv-tank');
    var itemsLayer = document.getElementById('akv-items');
    var palette = document.querySelectorAll('.palette-btn');
    var waterColor = document.getElementById('akv-water-color');
    var clearBtn = document.getElementById('akv-clear');
    var bubblesLayer = document.getElementById('akv-bubbles');

    var SAND_HEIGHT = 56;
    var idCounter = 0;

    var ZONE_RANGES = {
        surface: { minPct: 0.0000, maxPct: 0.3333 },
        middle: { minPct: 0.3333, maxPct: 0.6666 },
        bottom: { minPct: 0.6666, maxPct: 1.0000 }
    };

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

    function createItem(type, emoji, name, zone) {
        var el = document.createElement('div');
        el.className = 'akv-item ' + type;
        el.dataset.id = 'item-' + (++idCounter);
        el.dataset.type = type;
        if (zone) el.dataset.zone = zone;
        el.title = name;

        if (type === 'fish') {
            var dur = (2.8 + Math.random() * 2.0).toFixed(2) + 's';   // 2.8–4.8s
            var delay = (-Math.random() * 3).toFixed(2) + 's';          // negative → random start
            el.style.setProperty('--swim-dur', dur);
            el.style.setProperty('--swim-delay', delay);
        }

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

    function zoneYRange(el, tankH) {
        var waterH = tankH - SAND_HEIGHT;
        var zone = el.dataset.zone;

        if (zone && ZONE_RANGES[zone]) {
            var range = ZONE_RANGES[zone];
            var minY = waterH * range.minPct;
            var maxY = waterH * range.maxPct - el.offsetHeight;
            if (zone === 'bottom') {

                maxY = tankH - el.offsetHeight - 4;
            }
            if (maxY < minY) maxY = minY;
            return { minY: minY, maxY: maxY };
        }


        return { minY: 0, maxY: tankH - el.offsetHeight };
    }

    function spawnItem(type, emoji, name, zone) {
        var el = createItem(type, emoji, name, zone);
        itemsLayer.appendChild(el);

        var w = tank.clientWidth;
        var h = tank.clientHeight;
        var itemW = el.offsetWidth;
        var itemH = el.offsetHeight;
        var waterH = h - SAND_HEIGHT;

        var x, y;

        if (type === 'fish' && zone && ZONE_RANGES[zone]) {
            var yr = zoneYRange(el, h);
            x = 20 + Math.random() * Math.max(0, w - itemW - 40);
            y = yr.minY + Math.random() * (yr.maxY - yr.minY);
        } else if (type === 'decor') {
            x = 20 + Math.random() * Math.max(0, w - itemW - 40);
            y = h - SAND_HEIGHT - itemH + 12;
            if (y < 0) y = 0;
        } else {
            x = 20 + Math.random() * Math.max(0, w - itemW - 40);
            y = 20 + Math.random() * Math.max(0, waterH - itemH - 20);
        }

        el.style.left = Math.round(x) + 'px';
        el.style.top = Math.round(y) + 'px';

        makeDraggable(el);
        return el;
    }

    palette.forEach(function (btn) {
        btn.addEventListener('click', function () {
            spawnItem(btn.dataset.type, btn.dataset.emoji, btn.dataset.name, btn.dataset.zone || null);
        });
    });

    clearBtn.addEventListener('click', function () {
        if (!itemsLayer.children.length) return;
        if (!confirm('Obrisati sve iz akvarijuma?')) return;
        itemsLayer.innerHTML = '';
    });

    var dragEl = null;
    var dragOffsetX = 0;
    var dragOffsetY = 0;

    function makeDraggable(el) {
        el.addEventListener('pointerdown', function (e) {
            if (e.target.closest('.akv-delete')) return;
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
            var yr = zoneYRange(el, tankRect.height);

            if (x < 0) x = 0;
            if (x > maxX) x = maxX;
            if (y < yr.minY) y = yr.minY;
            if (y > yr.maxY) y = yr.maxY;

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

    document.getElementById('btn-pdf').addEventListener('click', function () {
        tank.classList.add('capturing');
        html2canvas(tank, { scale: 2, backgroundColor: '#ffffff' }).then(function (c) {
            tank.classList.remove('capturing');
            var imgData = c.toDataURL('image/png');
            var pdf = new window.jspdf.jsPDF('l', 'mm', 'a4');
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

    function spawnBubble() {
        if (!bubblesLayer || bubblesLayer.children.length > 28) return;

        var b = document.createElement('div');
        b.className = 'akv-bubble';

        var size = 6 + Math.random() * 8;                 // 6–14px
        var tankW = tank.clientWidth;
        var left = 20 + Math.random() * Math.max(0, tankW - size - 40);
        var dur = 4.5 + Math.random() * 4.5;             // 4.5–9s

        b.style.width = size + 'px';
        b.style.height = size + 'px';
        b.style.left = left + 'px';
        b.style.setProperty('--dur', dur.toFixed(2) + 's');

        b.addEventListener('animationend', function () { b.remove(); });
        bubblesLayer.appendChild(b);
    }

    // A few pre-spawned so the tank is alive immediately
    for (var i = 0; i < 6; i++) spawnBubble();
    setInterval(spawnBubble, 650);
});