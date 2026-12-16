document.addEventListener('DOMContentLoaded', function () {

    // Correct answers per question (values match <input value="...">)
    var correctAnswers = {
        q1: ['a'],
        q2: ['ul', 'ol', 'li'],
        q3: ['img'],
        q4: ['href', 'src', 'alt'],
        q5: ['href']
    };

    var messages = [
        'Pokušajte ponovo!',
        'Pokušajte ponovo!',
        'Dobro, ali može bolje.',
        'Solidno!',
        'Odlično!',
        'Savršeno!'
    ];

    // --- Check answers ---
    document.getElementById('btn-check').addEventListener('click', function () {
        // Clear old marks
        document.querySelectorAll('.question .option').forEach(function (label) {
            label.classList.remove('correct', 'wrong', 'missed');
        });

        var score = 0;

        document.querySelectorAll('.question').forEach(function (qEl) {
            var qName = qEl.dataset.q;
            var correct = correctAnswers[qName];

            // Collect selected values
            var selected = [];
            qEl.querySelectorAll('input:checked').forEach(function (inp) {
                selected.push(inp.value);
            });

            // Mark each option
            qEl.querySelectorAll('.option').forEach(function (label) {
                var input = label.querySelector('input');
                var val = input.value;
                var isCorrect = correct.indexOf(val) !== -1;
                var isSelected = input.checked;

                if (isSelected && isCorrect) label.classList.add('correct');
                if (isSelected && !isCorrect) label.classList.add('wrong');
                if (!isSelected && isCorrect) label.classList.add('missed');
            });

            // Score: exact match of selected set to correct set
            var selSorted = selected.slice().sort();
            var corSorted = correct.slice().sort();
            if (selSorted.length === corSorted.length &&
                selSorted.every(function (v, i) { return v === corSorted[i]; })) {
                score++;
            }
        });

        var resultBox = document.getElementById('result');
        resultBox.textContent = 'Rezultat: ' + score + ' / 5 — ' + messages[score];
        resultBox.classList.add('visible');
    });

    // --- PDF export ---
    document.getElementById('btn-pdf').addEventListener('click', function () {
        var sheet = document.getElementById('kviz-sheet');
        html2canvas(sheet, { scale: 2, backgroundColor: '#ffffff' }).then(function (canvas) {
            var imgData = canvas.toDataURL('image/png');
            var pdf = new window.jspdf.jsPDF('p', 'mm', 'a4');
            var pageW = pdf.internal.pageSize.getWidth();
            var pageH = pdf.internal.pageSize.getHeight();
            var margin = 10;
            var w = pageW - margin * 2;
            var h = w * (canvas.height / canvas.width);
            if (h > pageH - margin * 2) {
                h = pageH - margin * 2;
                w = h * (canvas.width / canvas.height);
            }
            pdf.addImage(imgData, 'PNG', (pageW - w) / 2, margin, w, h);
            pdf.save('Kviz.pdf');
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
        var subject = encodeURIComponent('Kviz - Student Fun Zone');
        var body = encodeURIComponent('Pogledajte Kviz: ' + window.location.href);
        var gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1'
            + '&to=' + encodeURIComponent(email)
            + '&su=' + subject
            + '&body=' + body;

        window.open(gmailUrl, '_blank');
        backdrop.classList.remove('open');
    });

});