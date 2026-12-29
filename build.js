import { Resvg } from '@resvg/resvg-js';
import { strToU8, zipSync } from 'fflate';

const colors = [
    { token: 'wine', name: 'Vinho', hex: '#7E1F44' },
    { token: 'rose', name: 'Rosa-claro', hex: '#E9A1BF' },
    { token: 'black', name: 'Preto', hex: '#000000' },
    { token: 'white', name: 'Branco', hex: '#FFFFFF' }
];
const forms = {
    logo: 'Logo completo',
    icon: 'Símbolo',
    wordmark: 'Nome'
};
const variants = {
    primary: 'Principal',
    inverse: 'Inversa',
    wine: 'Vinho',
    black: 'Preta',
    white: 'Branca'
};
const kit = {};

async function publish(path, bytes) {
    kit[path] = bytes;
    await Bun.write(`public/${path}`, bytes);
}

function icon(name) {
    return `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
}

function swatch({ token, name, hex }) {
    const rgb = hex.slice(1).match(/../g).map(pair => parseInt(pair, 16)).join(', ');
    return `<article style="--color: var(--aivax-${token})">
        <h3>${name}</h3>
        <button data-copy="${hex}" aria-label="Copiar ${hex}">${hex} ${icon('copy')}</button>
        <button data-copy="rgb(${rgb})" aria-label="Copiar RGB ${rgb}">RGB ${rgb} ${icon('copy')}</button>
    </article>`;
}

async function card(form, variant) {
    const file = `assets/aivax-${form}-${variant}`;
    const svg = await Bun.file(`public/${file}.svg`).bytes();
    kit[`${file}.svg`] = svg;
    const widths = form === 'icon' ? [32, 64, 128, 256, 512, 1024] : [400, 800, 1600, 3200];
    const defaultWidth = form === 'icon' ? 512 : 800;
    const options = [];
    for (const width of widths) {
        const image = new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render();
        const path = `${file}-${width}.png`;
        await publish(path, image.asPng());
        options.push(`<option value="${path}" ${width === defaultWidth ? 'selected' : ''}>${width} × ${image.height} px</option>`);
    }

    const usage = ['white', 'inverse'].includes(variant) ? 'Para fundos escuros' : 'Para fundos claros';
    const title = `${forms[form]} · ${variants[variant]} · ${usage}`;
    return `<article class="asset" data-variant="${variant}">
        <div class="preview ${variant}">
            <img src="${file}.svg" alt="AIVAX: ${title}">
            <button class="expand" aria-label="Ampliar ${title}" hidden>${icon('expand')}</button>
        </div>
        <div class="row caption"><h3>${variants[variant]}</h3><span>${usage}</span></div>
        <label hidden>Tamanho do PNG <select aria-label="Tamanho do PNG: ${title}">${options.join('')}</select></label>
        <div class="actions">
            <a download href="${file}.svg" aria-label="Baixar SVG: ${title}">${icon('download')} SVG</a>
            <a download class="png" href="${file}-${defaultWidth}.png" aria-label="Baixar PNG: ${title}">${icon('download')} PNG</a>
        </div>
    </article>`;
}

const groups = [];
for (const form of Object.keys(forms)) {
    const tones = form === 'wordmark' ? ['black', 'white', 'wine'] : Object.keys(variants);
    const cards = [];
    for (const tone of tones) {
        cards.push(await card(form, tone));
    }
    let extra = '';
    if (cards.length > 3) {
        extra = `<details><summary>Versões em preto e branco</summary><div class="grid">${cards.slice(3).join('\n')}</div></details>`;
    }
    groups.push(`<div id="${form}" class="group" aria-label="${forms[form]}" role="group">
        <div class="grid">${cards.slice(0, 3).join('\n')}</div>${extra}
    </div>`);
}

const tokens = colors.map(color => `  --aivax-${color.token}: ${color.hex};`);
await publish('aivax.css', strToU8(`:root {\n${tokens.join('\n')}\n}\n`));
await publish('aivax.json', strToU8(JSON.stringify(colors, null, 2) + '\n'));
kit['favicon.svg'] = await Bun.file('public/favicon.svg').bytes();
kit['LEIA-ME.txt'] = await Bun.file('src/LEIA-ME.txt').bytes();
const version = '1.1';
const template = await Bun.file('src/index.html').text();
const html = template
    .replace('{{version}}', version)
    .replace('{{groups}}', groups.join('\n'))
    .replace('{{colors}}', colors.map(swatch).join('\n'));

const offline = new HTMLRewriter()
    .on('link[href^="https:"], .cover > img', { element: element => element.remove() })
    .on('.cover p', {
        element(element) {
            element.setInnerContent('Catálogo offline. Os arquivos originais ficam na pasta assets, ao lado deste manual.');
        }
    })
    .on('.kit', {
        element(element) {
            element.setInnerContent(`<span>Kit v${version}</span><a href="https://brand.aivax.net/">Consultar versão online</a>`, { html: true });
        }
    })
    .transform(html);
kit['Manual.html'] = strToU8(offline);
for (const filename of ['site.css', 'site.js']) {
    kit[filename] = strToU8((await Bun.file(`public/${filename}`).text()).replaceAll('\r\n', '\n'));
}
const archive = zipSync(kit, { mtime: new Date(2026, 11, 29) });
await Bun.write('public/aivax-kit.zip', archive);
const size = (archive.length / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
await Bun.write('public/index.html', html.replace('{{size}}', `${size} MB`));
