"""Gera banco/diagrama_er.png e .pdf (diagrama Entidade-Relacionamento). Requer Graphviz (comando dot)."""
import os, sqlite3, subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
con = sqlite3.connect(os.path.join(AQUI, "nice_rooms.db"))
n_col = lambda t: len(con.execute(f"PRAGMA table_info({t})").fetchall())

# tabela -> lista de (marca, coluna) mostradas; as demais colunas são resumidas em "+ N colunas"
T = {
 "hotels": [("PK", "hotel_id"), ("", "name"), ("", "tier"), ("", "comp_set"), ("", "rooms"), ("", "base_rate")],
 "hotel_amenities": [("PK FK", "hotel_id"), ("PK", "amenity")],
 "room_types": [("PK", "room_type_id"), ("FK", "hotel_id"), ("", "room_type"), ("", "rooms"), ("", "bar_rate")],
 "daily_market": [("PK FK", "hotel_id"), ("PK", "date"), ("", "season"), ("", "rooms_sold"), ("", "occupancy"), ("", "adr"), ("", "rgi")],
 "weekly_performance": [("PK FK", "hotel_id"), ("PK", "week_start"), ("", "revpar"), ("", "mean_rating"), ("", "response_rate")],
 "rate_decisions": [("PK", "decision_id"), ("FK", "hotel_id"), ("", "week_start"), ("", "action"), ("", "outcome")],
 "reviews": [("PK", "review_id"), ("FK", "hotel_id"), ("FK", "scenario_id"), ("", "rating"), ("", "response_hours")],
 "review_scenarios": [("PK", "scenario_id"), ("", "label"), ("", "expected_sentiment"), ("", "recovery_action")],
}
dot = ['digraph ER {', 'rankdir=LR; nodesep=0.5; ranksep=1.4; bgcolor="white";',
       'node [shape=plain, fontname="Helvetica", fontsize=11]; edge [fontname="Helvetica", fontsize=11, color="#555555"];']
for t, cols in T.items():
    rows = "".join(f'<TR><TD ALIGN="LEFT"><B>{m}</B></TD><TD ALIGN="LEFT">{c}</TD></TR>' if m else
                   f'<TR><TD></TD><TD ALIGN="LEFT">{c}</TD></TR>' for m, c in cols)
    extra = n_col(t) - len(cols)
    if extra > 0:
        rows += f'<TR><TD></TD><TD ALIGN="LEFT"><I>+ {extra} colunas</I></TD></TR>'
    dot.append(f'{t} [label=<<TABLE BORDER="1" CELLBORDER="0" CELLSPACING="0" CELLPADDING="4" COLOR="#1d2a3a">'
               f'<TR><TD COLSPAN="2" BGCOLOR="#1d2a3a"><FONT COLOR="white"><B>{t}</B></FONT></TD></TR>{rows}</TABLE>>];')
for filho in ["hotel_amenities", "room_types", "daily_market", "weekly_performance", "rate_decisions", "reviews"]:
    dot.append(f'hotels -> {filho} [dir=both, arrowtail=tee, arrowhead=crow, taillabel="1", headlabel="N", labeldistance=2.2];')
dot.append('review_scenarios -> reviews [dir=both, arrowtail=tee, arrowhead=crow, taillabel="1", headlabel="N", labeldistance=2.2];')
dot.append('label=<<B>Diagrama ER - Nice Rooms (PK = chave primária, FK = chave estrangeira, 1:N = um para muitos)</B>>; labelloc=t; }')
src = "\n".join(dot)
for fmt in ("png", "pdf"):
    subprocess.run(["dot", f"-T{fmt}", "-Gdpi=150", "-o", os.path.join(AQUI, f"diagrama_er.{fmt}")], input=src.encode(), check=True)
print("ok: diagrama_er.png e diagrama_er.pdf")
