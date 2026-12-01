"""Gera dashboard/dados.js a partir dos arquivos JSONL do dataset Nice Rooms.

Uso (de qualquer pasta):  python dashboard/gerar_dados.py
Lê ../dados/*.jsonl e grava dashboard/dados.js (o arquivo que o painel consome).
"""
import json
import sys
import pandas as pd

import os
aqui = os.path.dirname(os.path.abspath(__file__))
pasta = sys.argv[1] if len(sys.argv) > 1 else os.path.join(aqui, "..", "dados")
saida = sys.argv[2] if len(sys.argv) > 2 else os.path.join(aqui, "dados.js")
ler = lambda nome: pd.read_json(f"{pasta}/{nome}.jsonl", lines=True)

hotels, daily = ler("hotels"), ler("daily_market")
decis, reviews, cen = ler("rate_decisions"), ler("reviews"), ler("review_scenarios")

# 1) Hotéis
hoteis = [dict(id=r.hotel_id, nome=r.name, tier=r.tier, quartos=int(r.rooms)) for r in hotels.itertuples()]

# 2) Desempenho mensal por hotel (somas, para recalcular os índices no painel)
daily["room_rev_comp"] = daily["comp_set_revpar"] * daily["rooms_available"]
daily["total_rev"] = daily["room_revenue"] + daily["ancillary_revenue"]
g = daily.groupby(["hotel_id", "year", "month"]).agg(
    disp=("rooms_available", "sum"), vend=("rooms_sold", "sum"),
    rq=("room_revenue", "sum"), receita=("total_rev", "sum"),
    cq=("room_rev_comp", "sum"), ip=("ari", "mean"), io=("mpi", "mean")).reset_index()
mensal = [dict(hotel=r.hotel_id, ano=int(r.year), mes=int(r.month), disp=int(r.disp), vend=int(r.vend),
               rq=round(r.rq, 2), receita=round(r.receita, 2), cq=round(r.cq, 2),
               ip=round(r.ip, 2), io=round(r.io, 2)) for r in g.itertuples()]

# 3) Notas (contagem por estrela) e cenários, por hotel e ano da estadia
reviews["ano"] = pd.to_datetime(reviews["stay_date"]).dt.year
notas = []
for (h, a), d in reviews.groupby(["hotel_id", "ano"]):
    c = d["rating"].value_counts()
    notas.append(dict(hotel=h, ano=int(a), c=[int(c.get(i, 0)) for i in range(1, 6)]))
PT = {"delight": "Experiência acima do esperado", "location": "Localização e acesso",
      "breakfast": "Café da manhã e comida", "service_recovery": "Problema resolvido pelo hotel",
      "room_condition": "Estado do quarto", "noise": "Barulho e sono",
      "checkin_wait": "Fila e espera no check-in", "billing": "Cobranças e contas",
      "wifi": "Wi-Fi e conexão", "cleanliness": "Limpeza", "group_trip": "Grupos e famílias"}
SENT = {"positive": "pos", "mixed": "mix", "negative": "neg"}
ids = list(cen["scenario_id"])
motivos = [dict(nome=PT.get(r.scenario_id, r.label), sent=SENT[r.expected_sentiment]) for r in cen.itertuples()]
cenarios = []
for (h, a), d in reviews.groupby(["hotel_id", "ano"]):
    c = d["scenario_id"].value_counts()
    cenarios.append(dict(hotel=h, ano=int(a), c=[int(c.get(i, 0)) for i in ids]))

# 4) Decisões de preço e resultado da semana seguinte
decis["ano"] = pd.to_datetime(decis["week_start"]).dt.year
A = {"raise": "aumentar", "hold": "manter", "lower": "reduzir"}
R = {"better": "melhor", "in line": "igual", "worse": "pior"}
decisoes = [dict(hotel=k[0], ano=int(k[1]), acao=A[k[2]], res=R[k[3]], n=int(n))
            for k, n in decis.groupby(["hotel_id", "ano", "action", "outcome"]).size().items()]

dados = dict(meta=dict(demo=False), hoteis=hoteis, mensal=mensal, notas=notas,
             cenarios=cenarios, motivos=motivos, decisoes=decisoes)
with open(saida, "w", encoding="utf-8") as f:
    f.write("// Gerado por gerar_dados.py a partir dos JSONL do Nice Rooms. Não edite à mão.\n")
    f.write("window.DADOS=" + json.dumps(dados, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("ok:", saida, len(mensal), "linhas mensais")
