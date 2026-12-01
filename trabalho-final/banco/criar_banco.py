"""Cria o banco SQLite nice_rooms.db a partir dos JSONL (Etapa 3).

Uso (a partir da pasta do projeto):  python banco/criar_banco.py
Decisão de normalização: hotel_name, tier e comp_set foram removidos de daily_market e
weekly_performance (e tier de room_types), porque se obtêm pelo hotel_id na tabela hotels.
A lista amenities virou a tabela hotel_amenities (1 linha por comodidade).
"""
import os, sqlite3
import pandas as pd

AQUI = os.path.dirname(os.path.abspath(__file__))
DADOS = os.path.join(AQUI, "..", "dados")
BANCO = os.path.join(AQUI, "nice_rooms.db")

def ler(nome):
    return pd.read_json(os.path.join(DADOS, nome + ".jsonl"), lines=True, convert_dates=False, dtype=False)

def tipo_sql(serie):
    if pd.api.types.is_bool_dtype(serie) or pd.api.types.is_integer_dtype(serie):
        return "INTEGER"
    if pd.api.types.is_float_dtype(serie):
        return "REAL"
    return "TEXT"

def criar(con, nome, df, pk, fks=(), checks=()):
    """Monta o CREATE TABLE a partir das colunas do DataFrame e carrega os dados."""
    colunas = [f'"{c}" {tipo_sql(df[c])}' for c in df.columns]
    regras = [f"PRIMARY KEY ({', '.join(pk)})"]
    regras += [f"FOREIGN KEY ({c}) REFERENCES {t}({r})" for c, t, r in fks]
    regras += [f"CHECK ({c})" for c in checks]
    con.execute(f"CREATE TABLE {nome} (\n  " + ",\n  ".join(colunas + regras) + "\n)")
    linhas = df.astype(object).where(df.notna(), None).values.tolist()
    con.executemany(f"INSERT INTO {nome} VALUES ({','.join('?' * len(df.columns))})", linhas)

hotels = ler("hotels")
amen = hotels[["hotel_id", "amenities"]].explode("amenities").rename(columns={"amenities": "amenity"})
hotels = hotels.drop(columns=["amenities"])
room_types = ler("room_types").drop(columns=["tier"])
daily = ler("daily_market").drop(columns=["hotel_name", "tier", "comp_set"])
weekly = ler("weekly_performance").drop(columns=["hotel_name", "tier", "comp_set"])
decis = ler("rate_decisions")
reviews = ler("reviews")
scen = ler("review_scenarios")

if os.path.exists(BANCO):
    os.remove(BANCO)
con = sqlite3.connect(BANCO)
con.execute("PRAGMA foreign_keys = ON")
FK_H = ("hotel_id", "hotels", "hotel_id")
criar(con, "hotels", hotels, ["hotel_id"], checks=["rooms > 0", "base_rate > 0"])
criar(con, "hotel_amenities", amen, ["hotel_id", "amenity"], [FK_H])
criar(con, "room_types", room_types, ["room_type_id"], [FK_H], ["rooms > 0"])
criar(con, "daily_market", daily, ["hotel_id", "date"], [FK_H],
      ["occupancy BETWEEN 0 AND 1", "rooms_sold <= rooms_available"])
criar(con, "weekly_performance", weekly, ["hotel_id", "week_start"], [FK_H],
      ["occupancy BETWEEN 0 AND 1"])
criar(con, "rate_decisions", decis, ["decision_id"], [FK_H],
      ["action IN ('raise','hold','lower')", "outcome IN ('better','in line','worse')"])
criar(con, "review_scenarios", scen, ["scenario_id"])
criar(con, "reviews", reviews, ["review_id"],
      [FK_H, ("scenario_id", "review_scenarios", "scenario_id")], ["rating BETWEEN 1 AND 5"])
con.commit()
for t in ["hotels", "hotel_amenities", "room_types", "daily_market", "weekly_performance",
          "rate_decisions", "review_scenarios", "reviews"]:
    print(t, con.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0], "linhas")
print("foreign_key_check:", con.execute("PRAGMA foreign_key_check").fetchall())
con.close()
