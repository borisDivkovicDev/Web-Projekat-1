document.addEventListener('DOMContentLoaded', function () {

    var btnPdf = document.getElementById('btn-pdf');
    btnPdf.addEventListener('click', function () {
        var sheet = document.getElementById('bingo-sheet');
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
            pdf.save('Bingo.pdf');
        });
    });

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
        var subject = encodeURIComponent('Bingo Challenge - Student Fun Zone');
        var body = encodeURIComponent('Pogledajte Bingo Challenge: ' + window.location.href);

        var gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1'
            + '&to=' + encodeURIComponent(email)
            + '&su=' + subject
            + '&body=' + body;

        window.open(gmailUrl, '_blank');
        backdrop.classList.remove('open');
    });

});