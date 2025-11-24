

const car = document.querySelector('.car');

document.addEventListener('DOMContentLoaded', function() {
    const $carTitle = document.querySelector('.car .title');
    if (!$carTitle) return;

    function splitWords(element) {
        const text = element.textContent.trim();
        const parts = text.split(/(\s+)/).filter(p => p.length > 0);
        let newHTML = '';
        parts.forEach(part => {
            if (/\s+/.test(part)) {
                newHTML += part;
            } else {
                newHTML += `<span class="word">${part}</span>`;
            }
        });
        element.innerHTML = newHTML;
        return element.querySelectorAll('.word');
    }

    const wordElements = splitWords($carTitle);

    anime({
        targets: wordElements,
        translateY: [
            { value: ['100%', '0%'], duration: 750, easing: 'easeOutCubic' },
            { value: '-100%', duration: 750, delay: 750, easing: 'easeInCubic' }
        ],
        loop: true,
        delay: anime.stagger(100)
    });
});