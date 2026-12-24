# Portal da Mega-Sena

Site estático: `index.html` lê `concursos.csv`. Não precisa de servidor nem de instalação.

- Ver no computador: `python3 -m http.server` nesta pasta e abrir http://localhost:8000
- Atualizar os dados: `python3 atualizar.py`
- Publicar de graça: repositório público no GitHub, com Settings > Pages > Source em "GitHub Actions".
  O arquivo `.github/workflows/publicar.yml` atualiza os dados e publica todo dia às 05h de Brasília.

Fonte dos dados: API pública loteriascaixa-api, que reúne os resultados da CAIXA. Portal sem vínculo com a CAIXA.
