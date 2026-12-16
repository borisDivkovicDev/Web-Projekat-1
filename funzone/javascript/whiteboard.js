document.addEventListener('DOMContentLoaded', function () {

    var canvas = document.getElementById('wb-canvas');
    var ctx = canvas.getContext('2d');

<<<<<<< HEAD
=======
    // White background (needed for eraser + PDF/PNG export)
>>>>>>> 717e0489244b063ceb104aaba5dd757e3fb439b7
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    var drawing = false;
    var erasing = false;
    var lastX = 0;
    var lastY = 0;

    var colorInput = document.getElementById('wb-color');
    var sizeInput = document.getElementById('wb-size');
    var sizeVal = document.getElementById('wb-size-val');

    var penBtn = document.getElementById('wb-pen');
    var eraserBtn = document.getElementById('wb-eraser');
    var clearBtn = document.getElementById('wb-clear');

<<<<<<< HEAD
=======
    // Convert pointer (client) coords → canvas internal coords
>>>>>>> 717e0489244b063ceb104aaba5dd757e3fb439b7
    function getPos(e) {
        var rect = canvas.getBoundingClientRect();
        var scaleX = canvas.width / rect.width;
        var scaleY = canvas.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    function currentColor() {
        return erasing ? '#ffffff' : colorInput.value;
    }

    function currentWidth() {
        var size = parseInt(sizeInput.value, 10);
        return erasing ? size * 2 : size;
    }

    function drawDot(x, y) {
        ctx.fillStyle = currentColor();
        ctx.beginPath();
        ctx.arc(x, y, currentWidth() / 2, 0, Math.PI * 2);
        ctx.fill();
    }

    function drawLine(x1, y1, x2, y2) {
        ctx.strokeStyle = currentColor();
        ctx.lineWidth = currentWidth();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }

<<<<<<< HEAD
=======
    // --- Drawing events (pointer works for mouse + touch) ---
>>>>>>> 717e0489244b063ceb104aaba5dd757e3fb439b7
    canvas.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        drawing = true;
        canvas.setPointerCapture(e.pointerId);
        var pos = getPos(e);
        lastX = pos.x;
        lastY = pos.y;
        drawDot(lastX, lastY);
    });

    canvas.addEventListener('pointermove', function (e) {
        if (!drawing) return;
        e.preventDefault();
        var pos = getPos(e);
        drawLine(lastX, lastY, pos.x, pos.y);
        lastX = pos.x;
        lastY = pos.y;
    });

    function stopDrawing(e) {
        if (!drawing) return;
        drawing = false;
        if (e && e.pointerId !== undefined && canvas.hasPointerCapture(e.pointerId)) {
            canvas.releasePointerCapture(e.pointerId);
        }
    }

    canvas.addEventListener('pointerup', stopDrawing);
    canvas.addEventListener('pointercancel', stopDrawing);

<<<<<<< HEAD
=======
    // --- Toolbar ---
>>>>>>> 717e0489244b063ceb104aaba5dd757e3fb439b7
    sizeInput.addEventListener('input', function () {
        sizeVal.textContent = sizeInput.value;
    });

    penBtn.addEventListener('click', function () {
        erasing = false;
        penBtn.classList.add('active');
        eraserBtn.classList.remove('active');
    });

    eraserBtn.addEventListener('click', function () {
        erasing = true;
        eraserBtn.classList.add('active');
        penBtn.classList.remove('active');
    });

    clearBtn.addEventListener('click', function () {
        if (!confirm('Obrisati sve sa ploče?')) return;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    });

<<<<<<< HEAD
=======
    // --- PDF export ---
>>>>>>> 717e0489244b063ceb104aaba5dd757e3fb439b7
    document.getElementById('btn-pdf').addEventListener('click', function () {
        var sheet = document.getElementById('whiteboard-sheet');
        html2canvas(sheet, { scale: 2, backgroundColor: '#ffffff' }).then(function (c) {
            var imgData = c.toDataURL('image/png');
            var pdf = new window.jspdf.jsPDF('p', 'mm', 'a4');
            var pageW = pdf.internal.pageSize.getWidth();
            var pageH = pdf.internal.pageSize.getHeight();
            var margin = 10;
            var w = pageW - margin * 2;
            var h = w * (c.height / c.width);
            if (h > pageH - margin * 2) {
                h = pageH - margin * 2;
                w = h * (c.width / c.height);
            }
            pdf.addImage(imgData, 'PNG', (pageW - w) / 2, margin, w, h);
            pdf.save('Whiteboard.pdf');
        });
    });
<<<<<<< HEAD
=======

    // --- Mailto popup ---
    var backdrop = document.getElementById('mailto-backdrop');
    var mailInput = document.getElementById('mailto-input');

    document.getElementById('btn-mailto').addEventListener('click', function () {
        mailInput.value = '';
        backdrop.classList.add('open');
        mailInput.focus();
    });

    document.getElementById('mailto-cancel').addEventListener('click', function () {
        backdrop.classList.remove('open');
    });

    backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) backdrop.classList.remove('open');
    });

    document.getElementById('mailto-send').addEventListener('click', function () {
        var email = mailInput.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            alert('Unesite ispravnu e-mail adresu.');
            return;
        }
        var subject = encodeURIComponent('Whiteboard - Student Fun Zone');
        var body = encodeURIComponent('Pogledajte Whiteboard: ' + window.location.href);

        var gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1'
            + '&to=' + encodeURIComponent(email)
            + '&su=' + subject
            + '&body=' + body;

        window.open(gmailUrl, '_blank');
        backdrop.classList.remove('open');
    });

>>>>>>> 717e0489244b063ceb104aaba5dd757e3fb439b7
});