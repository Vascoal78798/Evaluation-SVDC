# Explorador de Energia OWID

**SVDC · Avaliação · Mestrado em Inteligência Artificial, Universidade do Minho**

Painel interativo construído com D3.js para explorar o conjunto de dados [OWID Energy Data](https://github.com/owid/energy-data), com foco na transição energética mundial.

---

## Conjunto de dados

**Fonte:** Our World in Data — `owid-energy-data.csv` (~15.9 MB)

O conjunto de dados original contém dados anuais de energia para todos os países do mundo, incluindo consumo de energia primária, geração elétrica, emissões de gases com efeito de estufa, composição de fontes (fósseis, renováveis, nuclear) e indicadores per capita.

## Transformação dos dados

O script `scripts/build_energy_dataset.py` converte o CSV original num JSON otimizado para o painel:

1. **Filtragem de entidades** — separa países (com código ISO) de agregados regionais e entidades históricas (ex.: USSR)
2. **Seleção de métricas** — extrai 50+ métricas relevantes de energia, eletricidade, emissões e economia
3. **Série mundial** — isola os dados da entidade "World" para as visualizações globais
4. **Compressão** — remove valores nulos e arredonda a 6 casas decimais para reduzir o tamanho do JSON
5. **Metadados** — gera informação sobre cobertura temporal, último ano disponível por métrica e contagem de registos

Para regenerar o JSON:

```bash
python3 scripts/build_energy_dataset.py
```

---

## Objetivos da visualização

O painel pretende responder a estas questões:

| Questão | Área do painel |
|---|---|
| Qual é o estado atual da energia mundial? | Resumo (indicadores globais) |
| Como evoluiu o consumo/geração/emissões ao longo do tempo? | Tendências Globais |
| Qual é a composição do mix elétrico mundial e como mudou? | Mix Elétrico |
| Como se distribuem as métricas energéticas geograficamente? | Mapa Mundial |
| Quais países lideram em cada métrica? | Classificação dos Países |
| Que relações existem entre PIB, consumo, emissões e população? | Relações (dispersão) |
| Como se comporta um país específico ao longo do tempo? | Detalhe do País |
| Como se compara um país com o mundo? | País vs Mundo |
| Qual é o perfil energético detalhado de um país por fonte? | Fontes do País |

---

## Áreas do painel

### Área 1 — Resumo

Cartões com indicadores globais: energia primária mundial, geração elétrica, quota de baixo carbono e quota de fósseis. Dão uma leitura rápida do estado mais recente.

### Área 2 — Tendências Globais

Gráfico de linha com a evolução temporal de uma métrica mundial à escolha (energia primária, eletricidade, emissões, etc.). Suporta cursor interativo e fixação de ponto por clique.

### Área 3 — Mix Elétrico

Área empilhada que mostra a composição da eletricidade mundial por fonte (carvão, gás, petróleo, nuclear, hídrica, eólica, solar, biocombustíveis). Alterna entre quota relativa (%) e volume absoluto (TWh).

### Área 4 — Mapa Mundial

Mapa coroplético que distribui geograficamente a métrica escolhida num ano específico. Permite perceber padrões espaciais e contrastes entre países. Clique num país para o selecionar.

### Área 5 — Classificação dos Países

Barras horizontais que ordenam os países pela métrica e ano escolhidos. Filtrável por número de países, ordenação e métrica. Clique numa barra para navegar ao detalhe desse país.

### Área 6 — Relações

Gráfico de dispersão (bolhas) que cruza duas métricas nos eixos com uma terceira no tamanho das bolhas. Permite testar relações entre economia, consumo, emissões e população. Suporta escala linear, logarítmica ou automática.

### Área 7 — Detalhe do País

Indicadores resumidos e série temporal do país selecionado. Alterna entre energia primária, eletricidade, emissões e intensidade carbónica.

### Área 8 — País vs Mundo

Comparação direta entre o país em foco e o mundo, indexada ao primeiro ano comum para destacar o ritmo relativo de evolução.

### Área 9 — Fontes do País

Pequenos múltiplos que mostram a evolução de cada fonte energética do país selecionado em gráficos individuais. Alterna entre quota (%) e TWh.

---

## Interação e filtros

Todo o painel é interativo. Cada visualização responde a filtros, cursor e cliques, sem necessidade de recarregar a página.

### Filtro global

- **Seletor de país** no cabeçalho — ao mudar o país, atualiza automaticamente as áreas de Detalhe (7), País vs Mundo (8) e Fontes (9), e destaca esse país no Mapa (4), Classificação (5) e Relações (6)
- **Botão "Repor painel"** — reinicia todos os filtros (globais e locais) para os valores originais com um único clique

### Filtros locais por área

Cada área tem os seus próprios controlos que afetam **apenas** essa secção:

| Área | Filtros disponíveis |
|---|---|
| Tendências Globais | Seletor de métrica (energia primária, eletricidade, emissões, etc.) |
| Mix Elétrico | Alternância entre quota relativa (%) e volume absoluto (TWh) |
| Mapa Mundial | Seletor de métrica + controlo deslizante de ano |
| Classificação | Seletor de métrica, ordenação (crescente/decrescente), controlo deslizante de ano, número de países visíveis (10/15/20/25) |
| Relações | Controlo deslizante de ano, seletores para eixo X, eixo Y e tamanho das bolhas, tipo de escala (linear/logarítmica/automática), modo de filtragem (todos vs maiores), quantidade visível |
| Detalhe do País | Alternância entre 4 métricas (energia primária, eletricidade, emissões, intensidade carbónica) |
| País vs Mundo | Seletor de métrica de comparação |
| Fontes do País | Alternância quota/TWh + controlo deslizante de ano em destaque |

### Dicas contextuais (tooltips)

- Ao passar o cursor sobre qualquer elemento gráfico (linhas, barras, bolhas, áreas, países no mapa) aparece uma dica contextual com informação detalhada
- A dica segue o cursor e posiciona-se automaticamente para nunca sair da janela visível
- Mostra valores exatos formatados com as unidades corretas (TWh, %, gCO₂/kWh, MtCO₂e, etc.)

### Cursor e fixação de ponto

- Nos gráficos de linha (Tendências e Detalhe), o cursor gera uma **linha guia vertical** que acompanha o movimento e mostra o valor do ano correspondente
- O **clique fixa um ponto** no gráfico com um marcador visual persistente, permitindo manter uma referência enquanto se explora o resto da série

### Clique em países

- Na **Classificação**, o clique numa barra seleciona esse país como foco global e faz deslocamento automático para a área de Detalhe
- Nas **Relações (dispersão)**, o clique numa bolha atualiza o país em foco
- No **Mapa**, o clique num país seleciona-o como foco global
- Em todos os casos, a seleção propaga-se automaticamente para todas as áreas dependentes do país

### Navegação rápida

- Botões no cabeçalho (Resumo, Tendências, Mix, Mapa, Classificação, Relações, Detalhe) fazem **deslocamento suave** para a secção correspondente

### Gráficos adaptáveis

- Todas as visualizações usam um `ResizeObserver` que **recalcula e redesenha** o gráfico automaticamente quando a janela é redimensionada
- Os eixos, grelhas e legendas ajustam-se ao espaço disponível

---

## Tecnologias

- **D3.js v7** — todas as visualizações
- **TopoJSON** — projeção do mapa mundial
- **Python 3** — transformação dos dados (CSV → JSON)
- **HTML / CSS / JavaScript** — sem bibliotecas externas adicionais

---

## Estrutura do projeto

```
avaliacao/
├── index.html                         → página principal do painel
├── css/style.css                      → estilos visuais
├── js/
│   ├── charts.js                      → classes de visualização D3
│   └── main.js                        → estado, filtros e renderização
├── data/energy_dashboard.json         → conjunto de dados processado
├── scripts/build_energy_dataset.py    → transformação (CSV → JSON)
├── owid-energy-data.csv               → conjunto de dados original OWID
└── Imagens/                           → capturas de ecrã
```

---

## Como executar

O painel carrega o JSON via `fetch`, por isso precisa de um servidor HTTP local:

```bash
cd avaliacao
python3 -m http.server 8000
```

Depois abrir `http://localhost:8000` no navegador.

---

## Resultados

### Filtros Globais

![Filtros Globais](Imagens/Filtros_Glovais.png)

Painel de controlo com o filtro global (país em foco) e os botões de navegação rápida entre áreas.

### Área 1 — Resumo

![Área 1 — Resumo](Imagens/Area_1.png)

Cartões com os indicadores globais: energia primária mundial, geração elétrica, quota de baixo carbono e quota de fósseis.

### Área 2 — Tendências Globais

![Área 2 — Tendências Globais](Imagens/Area_2.png)

Evolução temporal de uma métrica mundial à escolha. O cursor permite explorar valores ano a ano e o clique fixa um ponto de referência.

### Área 3 — Mix Elétrico

![Área 3 — Mix Elétrico](Imagens/Area_3.png)

Área empilhada com a composição da eletricidade mundial por fonte. Alterna entre quota relativa (%) e volume absoluto (TWh).

### Área 4 — Mapa Mundial

![Área 4 — Mapa Mundial](Imagens/Area_4.png)

Mapa coroplético que distribui geograficamente a métrica escolhida. Permite perceber padrões espaciais e contrastes entre regiões.

### Área 5 — Classificação dos Países

![Área 5 — Ranking dos Países](Imagens/Area_5.png)

Barras horizontais que ordenam os países pela métrica e ano escolhidos. O clique numa barra navega para o detalhe desse país.

### Área 6 — Relações

![Área 6 — Relações](Imagens/Area_6.png)

Gráfico de dispersão que cruza duas métricas nos eixos com uma terceira no tamanho. Permite testar relações entre economia, consumo, emissões e população.

### Área 7 — Detalhe do País

![Área 7 — Detalhe do País](Imagens/Area_7.png)

Indicadores resumidos e série temporal do país selecionado. Alterna entre energia primária, eletricidade, emissões e intensidade carbónica.

### Área 8 — País vs Mundo

![Área 8 — País vs Mundo](Imagens/Area_8.png)

Comparação indexada entre o país em foco e o mundo, para destacar o ritmo relativo de evolução.

### Área 9 — Fontes do País

![Área 9 — Fontes do País](Imagens/Area_9.png)

Pequenos múltiplos por fonte energética do país selecionado, mostrando a evolução individual de cada tecnologia.
