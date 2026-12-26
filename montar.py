"""Monta o site na pasta site/: junta modelo.html (topo, menu e rodapé) com cada arquivo de paginas/."""
import hashlib, pathlib, shutil

AQUI = pathlib.Path(__file__).parent
SITE = AQUI / "site"
# arquivo em paginas/, endereço, nome no menu, título da aba, descrição na prévia do link
PAGINAS = [
    ("inicio", "", "Meu jogo já saiu?", "Meu jogo já saiu? | Dados da Mega",
     "Marque suas dezenas e veja se o jogo já saiu na Mega-Sena, comparando com todos os concursos desde 1996."),
    ("frequencia", "frequencia/", "Dezenas", "Dezenas | Dados da Mega",
     "As dezenas mais e menos sorteadas da Mega-Sena, por período, e há quanto tempo cada uma não sai."),
    ("concursos", "concursos/", "Concursos", "Concursos | Dados da Mega",
     "Todos os concursos da Mega-Sena desde 1996, com busca por número e por data."),
    ("localidades", "localidades/", "Prêmios por estado", "Prêmios por estado | Dados da Mega",
     "Quantas apostas ganharam a sena em cada estado e região do Brasil, e quanto receberam."),
]
ARQUIVOS = ["estilo.css", "portal.js", "concursos.csv", "atualizado.txt", "favicon.ico", "icone-192.png",
            "icone-iphone.png", "previa.png", "bandeiras.webp",
            "logo-mega-1.png", "logo-mega-2.png", "logo-mega-3.png"]

shutil.rmtree(SITE, ignore_errors=True)
SITE.mkdir()
for nome in ARQUIVOS:
    shutil.copy(AQUI / nome, SITE)
# O endereço do estilo e do código muda quando eles mudam, para o navegador não usar a versão antiga.
versao = hashlib.sha1((AQUI / "estilo.css").read_bytes() + (AQUI / "portal.js").read_bytes()).hexdigest()[:8]
modelo = (AQUI / "modelo.html").read_text(encoding="utf-8")
for arquivo, caminho, _, titulo, descricao in PAGINAS:
    raiz = "../" if caminho else ""
    menu = "".join(
        f'<a href="{raiz + c or "./"}"{" aria-current=page" if c == caminho else ""}>{rotulo}</a>'
        for _, c, rotulo, *_ in PAGINAS)
    html = modelo
    for chave, valor in {
        "conteudo": (AQUI / "paginas" / f"{arquivo}.html").read_text(encoding="utf-8"),
        "menu": menu, "titulo": titulo, "descricao": descricao, "caminho": caminho,
        "raiz": raiz, "inicio": raiz or "./", "versao": versao,
    }.items():
        html = html.replace("{{" + chave + "}}", valor)
    if "{{" in html:
        raise SystemExit(f"faltou preencher algo em {arquivo}.html")
    destino = SITE / caminho
    destino.mkdir(exist_ok=True)
    (destino / "index.html").write_text(html, encoding="utf-8")
print("site/ pronto:", ", ".join("/" + p[1] for p in PAGINAS))
