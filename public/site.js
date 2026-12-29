const choices = document.querySelector('.choices');
const buttons = choices.querySelectorAll('button');
function choose(selected) {
    for (const button of buttons) {
        const group = document.getElementById(button.getAttribute('aria-controls'));
        group.hidden = button !== selected;
        button.setAttribute('aria-pressed', String(button === selected));
    }
}
for (const button of buttons) {
    button.addEventListener('click', () => choose(button));
}
choose(buttons[0]);
choices.hidden = false;

const dialog = document.querySelector('dialog');
const preview = dialog.querySelector('.preview');
const background = dialog.querySelector('select');
const margin = dialog.querySelector('input');
const controls = dialog.querySelector('.controls');

const correction = dialog.querySelector('.switch');
let currentAsset;

function updateDownload(container) {
    const size = container.querySelector('select');
    const link = container.querySelector('.png');
    link.href = size.value;
    link.ariaLabel = `Baixar PNG: ${container.querySelector('img').alt} · ${size.selectedOptions[0].text}`;
}

function showAsset(asset, index) {
    currentAsset = asset;
    const image = asset.querySelector('img');
    dialog.querySelector('h3').textContent = image.alt;
    preview.replaceChildren(image.cloneNode());
    const label = asset.querySelector('label').cloneNode(true);
    const size = label.querySelector('select');
    size.selectedIndex = index;
    controls.replaceChildren(label, asset.querySelector('.actions').cloneNode(true));
    function syncSize() {
        asset.querySelector('select').selectedIndex = size.selectedIndex;
        updateDownload(asset);
        controls.querySelector('.png').replaceWith(asset.querySelector('.png').cloneNode(true));
    }
    size.addEventListener('change', syncSize);
    syncSize();
    updatePreview();
}

function updatePreview() {
    preview.className = `preview ${background.value}`;
    preview.querySelector('img').classList.toggle('guides', margin.checked);
    const darkArt = !['white', 'inverse'].includes(currentAsset.dataset.variant);
    const darkSurface = ['inverse', 'burgundy'].includes(background.value);
    correction.hidden = darkArt !== darkSurface;
    if (!correction.hidden) {
        const group = currentAsset.closest('.group');
        const target = group.querySelectorAll('.asset')[darkSurface ? 1 : 0];
        correction.textContent = `Usar versão ${target.querySelector('h3').textContent}`;
        correction.onclick = () => {
            showAsset(target, controls.querySelector('select').selectedIndex);
            controls.querySelector('select').focus();
        };
    }
    dialog.querySelector('p').textContent = darkArt === darkSurface
        ? 'Contraste baixo. Escolha outra versão da marca para este fundo.'
        : 'O fundo e as guias não fazem parte do arquivo.';
}
background.addEventListener('change', updatePreview);
margin.addEventListener('change', updatePreview);

for (const asset of document.querySelectorAll('.asset')) {
    const size = asset.querySelector('select');
    size.parentElement.hidden = false;
    size.addEventListener('change', () => updateDownload(asset));
    updateDownload(asset);

    const expand = asset.querySelector('.expand');
    expand.hidden = false;
    expand.addEventListener('click', () => {
        margin.checked = false;
        background.value = { black: 'primary', white: 'inverse' }[asset.dataset.variant] ?? asset.dataset.variant;
        showAsset(asset, size.selectedIndex);
        dialog.showModal();
    });
}

const feedback = document.getElementById('feedback');
let resetFeedback;
for (const button of document.querySelectorAll('[data-copy]')) {
    button.addEventListener('click', async () => {
        const value = button.dataset.copy;
        try {
            await navigator.clipboard.writeText(value);
            feedback.textContent = `Copiado: ${value}`;
        } catch {
            feedback.textContent = `Sem acesso à área de transferência. Copie manualmente: ${value}`;
        }
        clearTimeout(resetFeedback);
        resetFeedback = setTimeout(() => { feedback.textContent = ''; }, 4000);
    });
}
