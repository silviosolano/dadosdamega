"""Atualiza concursos.csv com o histórico da Mega-Sena. Só grava se os dados passarem na conferência."""
import csv, datetime, json, pathlib, sys, urllib.request

URL = "https://loteriascaixa-api.herokuapp.com/api/megasena"
ARQ = pathlib.Path(__file__).with_name("concursos.csv")
MARCA = ARQ.with_name("atualizado.txt")
UFS = set("AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO".split())
BRASILIA = datetime.timezone(datetime.timedelta(hours=-3))


def locais(x, ganhadores):
    """Ganhadores da sena por UF, como "MG:1 SP:2". NET é o canal eletrônico (internet), que vem sem estado.
    O que a fonte não informa fica de fora, e a página mostra a diferença como "sem estado informado"."""
    soma = {}
    for l in x.get("localGanhadores") or []:
        uf = (l.get("uf") or "").strip().upper()
        cidade = (l.get("municipio") or "").strip().upper().replace("Ô", "O")
        chave = uf if uf in UFS else "NET" if cidade == "CANAL ELETRONICO" else None
        if chave:
            soma[chave] = soma.get(chave, 0) + int(l["ganhadores"])
    if sum(soma.values()) > ganhadores:
        print(f"concurso {x['concurso']}: mais locais que ganhadores; local ignorado")
        return ""
    return " ".join(f"{k}:{n}" for k, n in sorted(soma.items()) if n)


def linha(x):
    data = datetime.datetime.strptime(x["data"], "%d/%m/%Y").date()
    dez = sorted(int(n) for n in x["dezenas"])
    if len(set(dez)) != 6 or dez[0] < 1 or dez[-1] > 60:
        raise ValueError(f"dezenas inválidas no concurso {x['concurso']}")
    faixa = {p["faixa"]: p for p in x["premiacoes"]}
    premios = [faixa[i]["valorPremio"] for i in (1, 2, 3)]
    # A Mega da Virada existe desde 2009. A de 2025 foi sorteada em 01/01/2026.
    virada = data.year >= 2009 and (data.month, data.day) in ((12, 31), (1, 1))
    return [int(x["concurso"]), data.isoformat(), " ".join(f"{n:02}" for n in dez),
            int(faixa[1]["ganhadores"]), *(f"{p:.2f}" for p in premios), int(virada),
            locais(x, int(faixa[1]["ganhadores"]))]


def main():
    req = urllib.request.Request(URL, headers={"User-Agent": "portal-megasena"})
    with urllib.request.urlopen(req, timeout=120) as r:
        linhas = sorted(linha(x) for x in json.load(r))
    if [l[0] for l in linhas] != list(range(1, len(linhas) + 1)):
        sys.exit("Histórico incompleto; nada foi alterado.")
    if ARQ.exists():
        with ARQ.open(encoding="utf-8") as f:
            if len(linhas) < sum(1 for _ in f) - 1:
                sys.exit("A fonte tem menos concursos que o arquivo atual; nada foi alterado.")
    with ARQ.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow("concurso data dezenas ganhadores_sena premio_sena premio_quina premio_quadra virada ufs_sena".split())
        w.writerows(linhas)
    # Horário da última busca que deu certo, mostrado no rodapé.
    MARCA.write_text(datetime.datetime.now(BRASILIA).isoformat(timespec="minutes") + "\n", encoding="utf-8")
    print(f"{len(linhas)} concursos, até {linhas[-1][1]}")


main()
