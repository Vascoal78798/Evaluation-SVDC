# Explorador de Energia OWID

Projeto D3 para explorar `Avaliacao/owid-energy-data.csv` com foco em:

- `Resumo` com cobertura e KPIs globais
- `Tendencias Globais` para series mundiais
- `Mix Eletrico` em area empilhada
- `Ranking dos Paises` com clique para detalhe
- `Relacoes` em grafico de bolhas
- `Detalhe do Pais` com serie temporal do pais selecionado
- `Mapa Mundial` para leitura geografica da metrica escolhida
- `Fontes do Pais` com pequenos multiplos por tecnologia

## Estrutura

- `index.html` - pagina principal
- `css/style.css` - estilos
- `js/charts.js` - classes de visualizacao
- `js/main.js` - estado, filtros e renderizacao
- `data/energy_dashboard.json` - dataset tratado para o dashboard
- `scripts/build_energy_dataset.py` - ETL a partir do CSV original

## Atualizar os dados

```bash
python3 avaliacao/scripts/build_energy_dataset.py
```

## Abrir localmente

Como o dashboard carrega JSON por `fetch`, deves servi-lo por HTTP local:

```bash
cd avaliacao
python3 -m http.server 8000
```

Depois abre `http://localhost:8000`.
