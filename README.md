# Dados da Mega

Site estático com quatro páginas, que leem `concursos.csv`. Não precisa de servidor nem de instalação.

- `modelo.html`: topo, menu e rodapé, iguais em todas as páginas
- `paginas/`: o conteúdo de cada página
- `estilo.css` e `portal.js`: visual e funcionamento
- `bandeiras.webp`: as 27 bandeiras em ordem alfabética de sigla (domínio público, Wikimedia Commons, via pacote npm flags-brasil)
- `montar.py`: junta tudo na pasta `site/`; a lista de páginas fica aqui

A versão antiga, de página única, está no ramo `pagina-unica`.


- Ver no computador: `python3 montar.py`, depois `python3 -m http.server -d site` e abrir http://localhost:8000
- Atualizar os dados: `python3 atualizar.py`
- Publicar de graça: repositório público no GitHub, com Settings > Pages > Source em "GitHub Actions".
  O arquivo `.github/workflows/publicar.yml` atualiza os dados e publica todo dia às 05h de Brasília.

Ao abrir, cada página também pergunta à API se há concurso mais novo que o `concursos.csv` e o inclui na hora.

Fonte dos dados: API pública loteriascaixa-api, que reúne os resultados da CAIXA. Portal sem vínculo com a CAIXA.
