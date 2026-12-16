document.addEventListener('DOMContentLoaded', function () {
    var dropdown = document.querySelector('.dropdown');
    var toggle   = document.getElementById('funzone-toggle');
    var menu     = document.getElementById('funzone-menu');
    var glavno   = document.querySelector('.glavno');
    var srednji  = document.querySelector('.srednji');

    if (!dropdown || !toggle || !menu) return;

    toggle.addEventListener('click', function (e) {
        e.preventDefault();
        dropdown.classList.toggle('open');
    });

    document.addEventListener('click', function (e) {
        if (!dropdown.contains(e.target)) dropdown.classList.remove('open');
    });

    menu.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            var page = link.dataset.page;
            glavno.classList.add('funzone-mode');
            srednji.innerHTML = '<iframe class="funzone-frame" src="funzone/' + page + '.html"></iframe>';
            dropdown.classList.remove('open');
        });
    });
});