(() => {
    'use strict';
    const search = document.getElementById('brawler-search');
    const rarity = document.getElementById('brawler-rarity');
    const role = document.getElementById('brawler-class');
    const cards = Array.from(document.querySelectorAll('[data-brawler]'));
    const count = document.getElementById('brawler-count');
    const empty = document.getElementById('brawler-empty');
    const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

    function filterBrawlers() {
        const query = normalize(search.value);
        let visible = 0;
        cards.forEach(card => {
            const matches = normalize(card.dataset.brawler).includes(query)
                && (!rarity.value || card.dataset.rarity === rarity.value)
                && (!role.value || card.dataset.class === role.value);
            card.hidden = !matches;
            if (matches) visible += 1;
        });
        count.textContent = `${visible} de ${cards.length} brawlers`;
        empty.hidden = visible !== 0;
    }
    search.addEventListener('input', filterBrawlers);
    rarity.addEventListener('change', filterBrawlers);
    role.addEventListener('change', filterBrawlers);
    document.getElementById('brawler-clear').addEventListener('click', () => {
        search.value = '';
        rarity.value = '';
        role.value = '';
        filterBrawlers();
        search.focus();
    });
    filterBrawlers();
})();
