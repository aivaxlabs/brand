import { expect, test } from 'bun:test';
import { unzipSync } from 'fflate';

const html = await Bun.file('public/index.html').text();
const kit = unzipSync(await Bun.file('public/aivax-kit.zip').bytes());

test('every downloadable asset is also available in the kit, without substitutions', async () => {
    const assets = Object.keys(kit).filter(path => path.startsWith('assets/'));
    expect(assets.filter(path => path.endsWith('.svg'))).toHaveLength(13);
    expect(assets.filter(path => path.endsWith('.png'))).toHaveLength(62);
    for (const path of [...assets, 'aivax.css', 'aivax.json', 'favicon.svg']) {
        expect(html).toContain(`"${path}"`);
        expect(kit[path]).toEqual(await Bun.file(`public/${path}`).bytes());
    }
});

test('the size picker advertises the actual dimensions of every RGBA raster', () => {
    const sizes = [...html.matchAll(/value="([^"]+\.png)"[^>]*>(\d+) × (\d+) px/g)];
    expect(sizes).toHaveLength(62);
    for (const [, path, width, height] of sizes) {
        const bytes = kit[path];
        const header = new DataView(bytes.buffer, bytes.byteOffset);
        expect(header.getUint32(0)).toBe(0x89504e47);
        expect(header.getUint32(16)).toBe(Number(width));
        expect(header.getUint32(20)).toBe(Number(height));
        expect(header.getUint8(25)).toBe(6);
    }
});
