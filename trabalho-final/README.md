# Trabalho Final · Inteligência de Receita dos Hotéis de Port Alder

**Autor:** Bruno Pereira de Borba
**Curso:** Ciência de Dados · Projeto Integrador
**Dataset:** Nice Rooms: Hotel Revenue, MARS and Reviews (Kaggle, CC BY 4.0). Os dados são **sintéticos**: hotéis, cidade e números são fictícios, e as conclusões não valem para o mercado hoteleiro real.

Neste trabalho atuo como analista de dados de uma associação de 14 hotéis fictícios e respondo a três perguntas da diretoria: quem vai melhor que a concorrência, se mexer no preço funciona e o que dizem os hóspedes.

## Estrutura

```
trabalho-final/
├── README.md
├── dados/                   arquivos originais (7 JSONL) e o README do dataset
├── notebooks/
│   ├── 01_exploracao.ipynb
│   ├── 02_estatistica       (a fazer)
│   ├── 03_banco_de_dados.ipynb
│   └── 04_visualizacao      (a fazer)
├── banco/
│   ├── nice_rooms.db        banco SQLite
│   ├── diagrama_er.png/.pdf diagrama Entidade-Relacionamento
│   ├── criar_banco.py       cria o banco a partir dos JSONL
│   └── gerar_diagrama_er.py gera o diagrama
├── dashboard/
│   ├── index.html, style.css, script.js   a página
│   ├── dados.js             dados resumidos que a página consome
│   └── gerar_dados.py       gera o dados.js a partir dos JSONL
├── diario_de_campo.pdf / .md
├── relatorio_executivo      (a fazer)
├── apresentacao             (a fazer)
└── docs/prd_resumido.pdf / .md
```

## Como abrir cada parte

- **Painel:** abra `dashboard/index.html` no navegador (duplo clique). Não precisa instalar nada nem ter internet.
- **Banco:** `banco/nice_rooms.db` abre em qualquer programa para SQLite (DB Browser for SQLite, extensão SQLite do VS Code) ou com Python (`sqlite3`). Para recriar: `python banco/criar_banco.py`.
- **Notebooks:** abra os `.ipynb` no VS Code (extensão Jupyter) ou no Jupyter. Dependência: `pandas`.
- **Diagrama ER:** `banco/diagrama_er.png`.

## Status do trabalho

| Etapa | Entrega | Situação |
|---|---|---|
| 1. Exploração | `notebooks/01_exploracao.ipynb` | Pronto |
| 2. Estatística | `notebooks/02_estatistica` | A fazer |
| 3. Banco de dados | `banco/` e `notebooks/03_banco_de_dados.ipynb` | Pronto |
| 4. Visualização | `notebooks/04_visualizacao` | A fazer |
| 5. Painel web | `dashboard/` | Pronto (falta conferir 2 indicadores com o notebook) |
| 6. Diário, relatório e apresentação | `diario_de_campo`; `relatorio_executivo`; `apresentacao` | Diário pronto; relatório e apresentação a fazer |

## Ferramentas

Python (pandas, sqlite3), SQLite, Graphviz (diagrama ER), HTML, CSS e JavaScript puros (painel), VS Code. O uso de IA generativa está descrito no Diário de Campo.

## Decisões e limitações

- Os indicadores do painel (ocupação, diária média, RevPAR, RGI) são calculados a partir de **somas ponderadas pelos quartos**, e não por médias simples. Por isso diferem um pouco dos valores médios do README do dataset (por exemplo, ADR de 224 contra 207), embora a receita total bata (US$ 236.002.362).
- Na análise de decisões de preço, resultado melhor na semana seguinte **não prova** que a decisão causou a melhora.
- No banco, `hotel_name`, `tier` e `comp_set` foram removidos das tabelas diária e semanal (obtêm-se por `hotel_id`), e as comodidades viraram a tabela `hotel_amenities`. A justificativa está no notebook 03.
