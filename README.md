# apps-jeanfran

Apps simples que rodam direto no navegador do celular. HTML, CSS e JavaScript puros, sem instalação nem compilação.

**Abrir:** https://jeandalberto-jcdb.github.io/apps-jeanfran/

## Apps

- **Comparar preços** (`comparador/`): mostra qual produto sai mais barato por kg, litro ou unidade, com a diferença em reais e em %.

O que é digitado fica só no próprio aparelho. Depois da primeira visita, os apps também abrem sem internet.

## Incluir um app

1. Crie uma pasta com um `index.html` que use `../estilo.css`.
2. Acrescente uma entrada em `apps.js`.
3. Inclua os arquivos em `ARQUIVOS`, no `sw.js`, e aumente a versão de `CACHE`.

## Testar

- Cálculos: `npm test`
- No navegador: `python -m http.server 8080` e abra `http://localhost:8080`
