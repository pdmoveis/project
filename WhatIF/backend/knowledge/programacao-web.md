# Programação Web — Guia de Estudos (IFPE Campus Paulista)

**Docente:** Prof. Ana Souza  
**Objetivo da disciplina:** Capacitar o estudante a construir interfaces web semânticas, responsivas, acessíveis e interativas utilizando HTML5, CSS3 e JavaScript moderno.

## 1. HTML5 Semântico e Acessibilidade
- Utilize tags com significado estrutural: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>` e `<footer>`.
- Evite usar `<div>` para botões ou links; prefira `<button type="button">` e `<a href="...">`.
- Sempre forneça atributo `alt` descritivo em imagens (`<img>`) e associe rótulos `<label for="...">` aos campos `<input>` de formulários.
- Use hierarquia lógica de títulos (`<h1>` único por página, seguido de `<h2>`, `<h3>` sem pular níveis).

### Exemplo mínimo de página semântica
```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Portal Acadêmico</title>
</head>
<body>
  <header>
    <nav aria-label="Principal">...</nav>
  </header>
  <main>
    <article>
      <h1>Aviso de Aula</h1>
      <p>Conteúdo publicado pela coordenação.</p>
    </article>
  </main>
</body>
</html>
```

## 2. CSS3: Box Model, Flexbox, Grid e Responsividade
- **Box Model:** `box-sizing: border-box;` evita que `padding` e `border` estourem a largura declarada.
- **Flexbox (`display: flex`):** ideal para alinhamento em uma dimensão (barras de navegação, cards em linha, centralização com `justify-content` e `align-items`).
- **CSS Grid (`display: grid`):** ideal para layouts bidimensionais (grades de cards com `grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))` e `gap`).
- **Mobile-first e Media Queries:** estilize primeiro para telas pequenas e adapte telas maiores com `@media (min-width: 768px) { ... }`.

## 3. JavaScript e Manipulação do DOM
- Selecione elementos com `document.querySelector()` / `document.querySelectorAll()`.
- Escute interações com `element.addEventListener('click', (event) => { ... })`.
- Em formulários, utilize `event.preventDefault()` no evento `submit` para validar dados antes de enviar com `fetch()`.
- Prefira `const` por padrão e `let` quando houver reatribuição. Use `async/await` com `try/catch` para chamadas assíncronas.

## 4. Referências Recomendadas
- **MDN Web Docs (HTML, CSS e JS):** https://developer.mozilla.org/pt-BR/docs/Learn
- **Guia Completo de Flexbox (CSS-Tricks):** https://css-tricks.com/snippets/css/a-guide-to-flexbox/

## 5. Exercícios de Revisão
1. Crie uma barra de navegação responsiva usando `<nav>` e Flexbox que empilha os links no celular e alinha horizontalmente acima de `768px`.
2. Valide um formulário de matrícula em JavaScript impedindo envio se o e-mail não terminar com `@discente.ifpe.edu.br`.
3. Explique a diferença prática entre `margin`, `padding` e `gap`.
