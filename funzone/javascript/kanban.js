document.addEventListener('DOMContentLoaded', function () {

    var input = document.getElementById('kb-input');
    var colSelect = document.getElementById('kb-column-select');
    var addBtn = document.getElementById('kb-add');
    var board = document.getElementById('kanban-board');
    var draggedCard = null;

    // --- Counts ---
    function updateCounts() {
        board.querySelectorAll('.kb-column').forEach(function (col) {
            var n = col.querySelectorAll('.kb-card').length;
            col.querySelector('.kb-count').textContent = n;
        });
    }

    // --- Create a card ---
    function createCard(text) {
        var card = document.createElement('div');
        card.className = 'kb-card';
        card.draggable = true;
        card.innerHTML =
            '<span class="kb-card-text" contenteditable="true" spellcheck="false"></span>' +
            '<button type="button" class="kb-card-delete" title="Obriši">×</button>';
        card.querySelector('.kb-card-text').textContent = text;

        card.querySelector('.kb-card-delete').addEventListener('click', function () {
            card.remove();
            updateCounts();
        });

        // Drag events
        card.addEventListener('dragstart', function (e) {
            draggedCard = card;
            card.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', ''); // Firefox requires data
        });

        card.addEventListener('dragend', function () {
            card.classList.remove('dragging');
            draggedCard = null;
            board.querySelectorAll('.kb-column').forEach(function (c) {
                c.classList.remove('drag-over');
            });
        });

        return card;
    }

    // --- Add card ---
    function addCard() {
        var text = input.value.trim();
        if (!text) {
            input.focus();
            return;
        }
        var colKey = colSelect.value;
        var colEl = board.querySelector('.kb-column[data-col="' + colKey + '"]');
        var list = colEl.querySelector('.kb-cards');

        list.appendChild(createCard(text));
        input.value = '';
        input.focus();
        updateCounts();
    }

    addBtn.addEventListener('click', addCard);
    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') addCard();
    });

    // --- Column drop targets (drag & drop between columns) ---
    board.querySelectorAll('.kb-column').forEach(function (col) {
        var list = col.querySelector('.kb-cards');

        // Allow drop
        col.addEventListener('dragover', function (e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            col.classList.add('drag-over');
        });

        col.addEventListener('dragleave', function (e) {
            if (!col.contains(e.relatedTarget)) {
                col.classList.remove('drag-over');
            }
        });

        col.addEventListener('drop', function (e) {
            e.preventDefault();
            col.classList.remove('drag-over');
            if (!draggedCard) return;

            // Insert before the card under the cursor (if any), else append
            var cards = Array.prototype.slice.call(list.querySelectorAll('.kb-card:not(.dragging)'));
            var target = null;

            for (var i = 0; i < cards.length; i++) {
                var r = cards[i].getBoundingClientRect();
                if (e.clientY < r.top + r.height / 2) {
                    target = cards[i];
                    break;
                }
            }

            if (target) {
                list.insertBefore(draggedCard, target);
            } else {
                list.appendChild(draggedCard);
            }
            updateCounts();
        });
    });

    // Initial counts
    updateCounts();

    // --- PDF export ---
    document.getElementById('btn-pdf').addEventListener('click', function () {
        var sheet = document.getElementById('kanban-board');
        html2canvas(sheet, { scale: 2, backgroundColor: '#ffffff' }).then(function (c) {
            var imgData = c.toDataURL('image/png');
            var pdf = new window.jspdf.jsPDF('l', 'mm', 'a4'); // landscape — wider board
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
            pdf.save('Kanban.pdf');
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
        var subject = encodeURIComponent('Kanban - Student Fun Zone');
        var body = encodeURIComponent('Pogledajte Kanban Board: ' + window.location.href);

        var gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1'
            + '&to=' + encodeURIComponent(email)
            + '&su=' + subject
            + '&body=' + body;

        window.open(gmailUrl, '_blank');
        backdrop.classList.remove('open');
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