# Manual da marca AIVAX

[Consultar o manual](https://brand.aivax.net/) · [Baixar o kit](https://brand.aivax.net/aivax-kit.zip)

Para um slide escuro, use [a versão inversa em PNG](public/assets/aivax-logo-inverse-800.png). Para ampliar sem perder definição, use [o vetor correspondente](public/assets/aivax-logo-inverse.svg). As versões para download têm fundo transparente e cores fixas. Apenas o favicon se adapta ao tema do navegador.

## Prévia e manutenção

O site é estático. Sirva `public/` diretamente ou rode `php -S localhost:8000 -t public`. Não há variáveis de ambiente nem API.

Para regenerar o site, instale Bun, Node.js e a CLI do Cascadium. Na raiz do checkout:

```sh
bun install --frozen-lockfile
bun run check
```

- Edite o manual em `src/index.html`, os estilos em `src/site.xcss` e os controles em `public/site.js`.
- Os originais ficam em `public/assets/*.svg`. `build.js` usa resvg para gerar os PNGs e fflate para reunir os arquivos com `src/LEIA-ME.txt`. A mesma paleta alimenta a página, o CSS e o JSON.
- `bun run check` compila, valida a sintaxe do script do navegador e confere conteúdo do ZIP, dimensões e formato dos PNGs. Verifique também se a prévia em fundo escuro oferece a arte inversa na resolução escolhida.

## Publicação

Versione as fontes **e** a saída atualizada em `public/`. O Cloudflare Pages publica essa pasta automaticamente a cada push na `main` de `aivaxlabs/brand`, sem build remoto.
