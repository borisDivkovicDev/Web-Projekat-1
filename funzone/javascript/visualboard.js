document.addEventListener('DOMContentLoaded', function () {

    var board = document.getElementById('vb-board');
    var addBtn = document.getElementById('vb-add');
    var clearBtn = document.getElementById('vb-clear');

    var NOTE_COLORS = ['#fff59d', '#ffcc80', '#b2ebf2', '#c5e1a5', '#f8bbd0'];
    var zCounter = 1;

    function createNote(x, y, color) {
        var note = document.createElement('div');
        note.className = 'note';
        note.style.left = x + 'px';
        note.style.top = y + 'px';
        note.style.background = color;

        note.innerHTML =
            '<div class="note-header">' +
            '<span class="note-drag">⋮⋮</span>' +
            '<input type="color" class="note-color" value="' + color + '">' +
            '<button type="button" class="note-delete" title="Obriši">×</button>' +
            '</div>' +
            '<div class="note-body empty" contenteditable="true" spellcheck="false" data-placeholder="Napišite bilješku..."></div>';

        var body = note.querySelector('.note-body');
        var colorInput = note.querySelector('.note-color');
        var deleteBtn = note.querySelector('.note-delete');

        colorInput.addEventListener('input', function () {
            note.style.background = colorInput.value;
        });

        deleteBtn.addEventListener('click', function () {
            note.remove();
        });

        body.addEventListener('input', function () {
            body.classList.toggle('empty', body.textContent.trim() === '');
        });

        board.appendChild(note);
        return note;
    }

    addBtn.addEventListener('click', function () {
        var count = board.querySelectorAll('.note').length;
        var color = NOTE_COLORS[count % NOTE_COLORS.length];
        var x = 30 + (count * 28) % 320;
        var y = 30 + (count * 28) % 260;

        var note = createNote(x, y, color);
        note.querySelector('.note-body').focus();
    });

    clearBtn.addEventListener('click', function () {
        if (!board.querySelectorAll('.note').length) return;
        if (!confirm('Obrisati sve bilješke?')) return;
        board.innerHTML = '';
    });

    var dragNote = null;
    var offsetX = 0;
    var offsetY = 0;

    board.addEventListener('pointerdown', function (e) {
        var header = e.target.closest('.note-header');
        if (!header) return;
        if (e.target.closest('button') || e.target.closest('input')) return;

        var note = header.closest('.note');
        if (!note) return;

        e.preventDefault();
        dragNote = note;

        var r = note.getBoundingClientRect();
        offsetX = e.clientX - r.left;
        offsetY = e.clientY - r.top;

        note.style.zIndex = ++zCounter;
        note.classList.add('dragging');

        board.setPointerCapture(e.pointerId);
    });

    board.addEventListener('pointermove', function (e) {
        if (!dragNote) return;
        e.preventDefault();

        var br = board.getBoundingClientRect();
        var x = e.clientX - br.left - offsetX;
        var y = e.clientY - br.top - offsetY;

        var maxX = board.clientWidth - dragNote.offsetWidth;
        var maxY = board.clientHeight - dragNote.offsetHeight;

        if (x < 0) x = 0;
        if (y < 0) y = 0;
        if (x > maxX) x = maxX;
        if (y > maxY) y = maxY;

        dragNote.style.left = x + 'px';
        dragNote.style.top = y + 'px';
    });

    function endDrag(e) {
        if (!dragNote) return;
        dragNote.classList.remove('dragging');
        dragNote = null;
        if (e && e.pointerId !== undefined) {
            try { board.releasePointerCapture(e.pointerId); } catch (err) { }
        }
    }

    board.addEventListener('pointerup', endDrag);
    board.addEventListener('pointercancel', endDrag);

    document.getElementById('btn-pdf').addEventListener('click', function () {
        var sheet = document.getElementById('vb-board');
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
            pdf.save('VisualBoard.pdf');
        });
    });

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
        var subject = encodeURIComponent(document.title);
        var body = encodeURIComponent('Pogledajte: ' + window.location.href);
        var gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1'
            + '&to=' + encodeURIComponent(email)
            + '&su=' + subject
            + '&body=' + body;
        window.open(gmailUrl, '_blank');
        backdrop.classList.remove('open');
    });
});