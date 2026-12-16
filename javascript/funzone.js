document.addEventListener('DOMContentLoaded', function () {
    // Auto-inject dropdown if this page has a nav but no dropdown yet
    var nav = document.querySelector('.navigacija');
    if (nav && !nav.querySelector('.dropdown')) {
        nav.insertAdjacentHTML('beforeend',
            '<div class="dropdown">' +
                '<a href="#" class="dropdown-toggle" id="funzone-toggle">Student Fun Zone ▾</a>' +
                '<div class="dropdown-menu" id="funzone-menu">' +
                    '<a href="#" data-page="bingo">Bingo</a>' +
                    '<a href="#" data-page="kviz">Kviz</a>' +
                    '<a href="#" data-page="whiteboard">Whiteboard</a>' +
                    '<a href="#" data-page="visualboard">Visual Board</a>' +
                    '<a href="#" data-page="kanban">Kanban</a>' +
                    '<a href="#" data-page="akvarijum">Akvarijum</a>' +
                '</div>' +
            '</div>'
        );
    }

    var dropdown = document.querySelector('.dropdown');
    var toggle   = document.getElementById('funzone-toggle');
    var menu     = document.getElementById('funzone-menu');
    var glavno   = document.querySelector('.glavno');
    var srednji  = document.querySelector('.srednji');

    if (!dropdown || !toggle || !menu || !glavno || !srednji) return;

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
            glavno.classList.add('funzone-mode');
            srednji.innerHTML = '<iframe class="funzone-frame" src="funzone/' + link.dataset.page + '.html"></iframe>';
            dropdown.classList.remove('open');
        });
    });
});