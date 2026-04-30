const TREND_METRICS = [
    "primary_energy_consumption",
    "electricity_generation",
    "greenhouse_gas_emissions",
    "carbon_intensity_elec",
    "fossil_fuel_consumption",
    "renewables_consumption",
    "low_carbon_share_energy",
    "low_carbon_share_elec",
];

const RANKING_METRICS = [
    "greenhouse_gas_emissions",
    "primary_energy_consumption",
    "electricity_generation",
    "energy_per_capita",
    "carbon_intensity_elec",
    "low_carbon_share_energy",
    "renewables_share_elec",
];

const SCATTER_METRICS = [
    "gdp",
    "primary_energy_consumption",
    "electricity_generation",
    "greenhouse_gas_emissions",
    "energy_per_capita",
    "per_capita_electricity",
    "carbon_intensity_elec",
    "low_carbon_share_energy",
    "renewables_share_elec",
    "population",
];

const COMPARISON_METRICS = [
    "primary_energy_consumption",
    "electricity_generation",
    "greenhouse_gas_emissions",
    "carbon_intensity_elec",
    "energy_per_capita",
    "low_carbon_share_energy",
    "renewables_share_elec",
];

const MAP_METRICS = [
    "renewables_share_elec",
    "low_carbon_share_energy",
    "carbon_intensity_elec",
    "greenhouse_gas_emissions",
    "electricity_generation",
    "primary_energy_consumption",
    "energy_per_capita",
];

function populateSelect(selectId, metrics, meta, selected) {
    const select = d3.select(selectId);
    select.selectAll("option")
        .data(metrics)
        .join("option")
        .attr("value", (d) => d)
        .property("selected", (d) => d === selected)
        .text((d) => metricLabel(meta, d));
}

function getWorldRow(world, year) {
    return world.find((row) => row.year === year);
}

function latestWorldValue(world, metric) {
    const valid = world.filter((row) => row[metric] != null);
    return valid.length ? valid[valid.length - 1] : null;
}

function yearOverYear(previous, current, metric) {
    if (!previous || !current || previous[metric] == null || current[metric] == null || previous[metric] === 0) return null;
    return ((current[metric] / previous[metric]) - 1) * 100;
}

function valueAt(country, metric, year) {
    const row = country.annual.find((item) => item.year === year);
    return row?.[metric] ?? null;
}

function buildSummaryCards(meta, world) {
    const energy2024 = getWorldRow(world, 2024);
    const elec2025 = getWorldRow(world, 2025);
    const cards = [
        {
            label: "Energia primaria mundial",
            value: formatMetric(meta, "primary_energy_consumption", energy2024?.primary_energy_consumption),
            subtext: "Valor global em 2024 · ultimo ano completo",
        },
        {
            label: "Geracao eletrica mundial",
            value: formatMetric(meta, "electricity_generation", elec2025?.electricity_generation),
            subtext: "Valor global em 2025 · ultimo ano disponivel",
        },
        {
            label: "Eletricidade de baixo carbono",
            value: formatMetric(meta, "low_carbon_share_elec", elec2025?.low_carbon_share_elec),
            subtext: "Quota global em 2025 · ultimo ano disponivel",
        },
        {
            label: "Quota de fosseis na energia",
            value: formatMetric(meta, "fossil_share_energy", energy2024?.fossil_share_energy),
            subtext: "Quota global em 2024 · ultimo ano completo",
        },
    ];

    d3.select("#summary-cards")
        .selectAll(".summary-card")
        .data(cards)
        .join("article")
        .attr("class", "summary-card")
        .html((d) => `
            <div class="label">${d.label}</div>
            <div class="value">${d.value}</div>
            <div class="subtext">${d.subtext}</div>
        `);
}

function buildCountrySummary(meta, country) {
    const latestEnergy = country.latest.primary_energy_consumption;
    const latestElectricity = country.latest.electricity_generation;
    const latestEmissions = country.latest.greenhouse_gas_emissions;
    const latestCarbon = country.latest.carbon_intensity_elec;
    const cards = [
        {
            label: "Energia primaria",
            value: formatMetric(meta, "primary_energy_consumption", latestEnergy?.value),
            subtext: `Ano ${safeYearLabel(latestEnergy?.year)}`,
        },
        {
            label: "Geracao eletrica",
            value: formatMetric(meta, "electricity_generation", latestElectricity?.value),
            subtext: `Ano ${safeYearLabel(latestElectricity?.year)}`,
        },
        {
            label: "Emissoes",
            value: formatMetric(meta, "greenhouse_gas_emissions", latestEmissions?.value),
            subtext: `Ano ${safeYearLabel(latestEmissions?.year)}`,
        },
        {
            label: "Intensidade carbonica",
            value: formatMetric(meta, "carbon_intensity_elec", latestCarbon?.value),
            subtext: `Ano ${safeYearLabel(latestCarbon?.year)}`,
        },
    ];

    const container = d3.select("#country-summary");
    container.html("");
    container.append("div")
        .attr("class", "country-header")
        .html(`
            <h3>${country.country}</h3>
            <div class="meta-line">${country.first_year} - ${country.last_year} · ${country.row_count} registos anuais</div>
        `);

    container.selectAll(".country-metric")
        .data(cards)
        .enter()
        .append("article")
        .attr("class", "country-metric")
        .html((d) => `
            <div class="label">${d.label}</div>
            <div class="value">${d.value}</div>
            <div class="subtext">${d.subtext}</div>
        `);
}

function rankingData(countries, year, metric, topN) {
    return countries
        .map((country) => ({
            country: country.country,
            year,
            value: valueAt(country, metric, year),
        }))
        .filter((row) => row.value != null);
}

function orderedRankingData(countries, year, metric, topN, order) {
    return rankingData(countries, year, metric, topN)
        .sort((a, b) => order === "asc" ? d3.ascending(a.value, b.value) : d3.descending(a.value, b.value))
        .slice(0, topN);
}

function scatterData(countries, year, xMetric, yMetric, sizeMetric, focusMode, topN, scaleMode) {
    const rows = countries
        .map((country) => ({
            country: country.country,
            year,
            [xMetric]: valueAt(country, xMetric, year),
            [yMetric]: valueAt(country, yMetric, year),
            [sizeMetric]: valueAt(country, sizeMetric, year),
        }))
        .filter((row) => row[xMetric] != null && row[yMetric] != null && row[sizeMetric] != null)
        .filter((row) => {
            if (scaleMode === "log") {
                return row[xMetric] > 0 && row[yMetric] > 0 && row[sizeMetric] > 0;
            }
            return true;
        })
        .sort((a, b) => d3.descending(a[sizeMetric], b[sizeMetric]));

    return focusMode === "top" ? rows.slice(0, topN) : rows.slice(0, Math.max(topN, 60));
}

function detailSeries(country, metric) {
    return country.annual
        .filter((row) => row[metric] != null)
        .map((row) => ({ year: row.year, [metric]: row[metric] }));
}

function mapMetricData(countries, year, metric) {
    return countries
        .map((country) => ({
            country: country.country,
            iso_code: country.iso_code,
            year,
            value: valueAt(country, metric, year),
        }))
        .filter((row) => row.iso_code);
}

async function loadWorldMap() {
    const atlas = await d3.json("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json");
    const features = topojson.feature(atlas, atlas.objects.countries).features;
    return { features };
}

function setBookmarkBehavior() {
    d3.selectAll(".bookmark-btn").on("click", function () {
        const target = d3.select(this).attr("data-target");
        document.querySelector(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

function renderCoverageNote(metadata) {
    const energyYear = metadata.latest_available_by_metric.primary_energy_consumption;
    const electricityYear = metadata.latest_available_by_metric.electricity_generation;
    const gdpYear = metadata.latest_available_by_metric.gdp;
    d3.select("#coverage-note").text(
        `Energia primaria ate ${energyYear}. Eletricidade ate ${electricityYear}. PIB ate ${gdpYear}.`
    );
}

async function bootstrap() {
    const [dataset, worldMap] = await Promise.all([
        d3.json("data/energy_dashboard.json"),
        loadWorldMap().catch((error) => {
            console.error("Falha ao carregar o mapa mundial", error);
            return null;
        }),
    ]);
    const meta = dataset.metadata.metric_meta;
    const tooltip = new TooltipController("#tooltip");
    const world = dataset.world;
    const countries = dataset.countries;
    const defaultCountry = countries.find((item) => item.country === "Portugal") || countries[0];

    const state = {
        selectedCountry: defaultCountry.country,
        trendMetric: "primary_energy_consumption",
        rankingMetric: "greenhouse_gas_emissions",
        rankingOrder: "desc",
        detailMetric: "primary_energy_consumption",
        comparisonMetric: "primary_energy_consumption",
        mapMetric: "renewables_share_elec",
        mixMode: "share",
        multiplesMode: "share",
        multiplesYear: 2024,
        mapYear: 2025,
        rankingYear: 2024,
        scatterYear: 2022,
        scatterX: "gdp",
        scatterY: "primary_energy_consumption",
        scatterSize: "population",
        scatterScaleMode: "auto",
        scatterFocusMode: "top",
        scatterTopN: 30,
        topN: 15,
    };

    const defaults = { ...state };

    const trendChart = new WorldLineChart("#trend-chart", tooltip, meta);
    const mixChart = new StackedAreaChart("#mix-chart", tooltip);
    const rankingChart = new RankingChart("#ranking-chart", tooltip, meta, (country) => {
        state.selectedCountry = country;
        d3.select("#country-select").property("value", country);
        render();
        document.querySelector("#detail")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    const scatterChart = new ScatterChart("#scatter-chart", tooltip, meta, (country) => {
        state.selectedCountry = country;
        d3.select("#country-select").property("value", country);
        render();
    });
    const detailChart = new WorldLineChart("#detail-chart", tooltip, meta);
    const comparisonChart = new CompareLineChart("#comparison-chart", tooltip, meta);
    const mapChart = new WorldMapChart("#map-chart", tooltip, meta, worldMap, (country) => {
        state.selectedCountry = country;
        d3.select("#country-select").property("value", country);
        render();
    });
    const multiplesChart = new SmallMultiplesChart("#multiples-chart", tooltip);

    d3.select("#country-select")
        .selectAll("option")
        .data(countries)
        .join("option")
        .attr("value", (d) => d.country)
        .text((d) => d.country);

    d3.select("#country-select").property("value", state.selectedCountry);

    populateSelect("#trend-metric", TREND_METRICS, meta, state.trendMetric);
    populateSelect("#ranking-metric", RANKING_METRICS, meta, state.rankingMetric);
    populateSelect("#scatter-x", SCATTER_METRICS, meta, state.scatterX);
    populateSelect("#scatter-y", SCATTER_METRICS, meta, state.scatterY);
    populateSelect("#scatter-size", SCATTER_METRICS, meta, state.scatterSize);
    populateSelect("#comparison-metric", COMPARISON_METRICS, meta, state.comparisonMetric);
    populateSelect("#map-metric", MAP_METRICS, meta, state.mapMetric);

    d3.select("#ranking-year")
        .attr("min", 1985)
        .attr("max", 2025)
        .property("value", state.rankingYear);
    d3.select("#scatter-year")
        .attr("min", 1965)
        .attr("max", 2025)
        .property("value", state.scatterYear);
    d3.select("#multiples-year")
        .attr("min", 1985)
        .attr("max", 2025)
        .property("value", state.multiplesYear);
    d3.select("#map-year")
        .attr("min", 1985)
        .attr("max", 2025)
        .property("value", state.mapYear);

    buildSummaryCards(meta, world);
    renderCoverageNote(dataset.metadata);
    setBookmarkBehavior();

    function render() {
        const selectedCountry = countries.find((item) => item.country === state.selectedCountry) || countries[0];
        const ranking = orderedRankingData(countries, state.rankingYear, state.rankingMetric, state.topN, state.rankingOrder);
        const scatter = scatterData(
            countries,
            state.scatterYear,
            state.scatterX,
            state.scatterY,
            state.scatterSize,
            state.scatterFocusMode,
            state.scatterTopN,
            state.scatterScaleMode
        );
        const countryLine = detailSeries(selectedCountry, state.detailMetric);
        const mapRows = mapMetricData(countries, state.mapYear, state.mapMetric);

        d3.select("#ranking-year-value").text(`${state.rankingYear}`);
        d3.select("#scatter-year-value").text(`${state.scatterYear}`);
        d3.select("#multiples-year-value").text(`${state.multiplesYear}`);
        d3.select("#map-year-value").text(`${state.mapYear}`);
        d3.select("#mix-explainer").text(
            state.mixMode === "share"
                ? "Mostra o peso relativo de cada fonte no mix eletrico mundial; afeta apenas esta area."
                : "Mostra crescimento absoluto em TWh; afeta apenas esta area."
        );
        d3.select("#ranking-explainer").text(
            `${ranking.length} paises · ${state.rankingOrder === "desc" ? "ordem decrescente" : "ordem crescente"} · ano ${state.rankingYear} · afeta apenas o ranking`
        );
        d3.select("#scatter-explainer").text(
            `${scatter.length} paises visiveis · ${state.scatterScaleMode === "auto" ? "escala automatica" : `escala ${state.scatterScaleMode === "log" ? "logaritmica" : "linear"}`} · afeta apenas esta area`
        );
        d3.select("#detail-explainer").text(
            `${selectedCountry.country} · serie temporal da metrica escolhida · afeta apenas esta area`
        );
        d3.select("#comparison-explainer").text(
            `${selectedCountry.country} comparado com o mundo · afeta apenas esta area`
        );
        d3.select("#map-explainer").text(
            `${mapRows.filter((row) => row.value != null).length} paises com valor em ${state.mapYear} · afeta apenas o mapa`
        );
        d3.select("#multiples-explainer").text(
            `${selectedCountry.country} por fonte · ${state.multiplesMode === "share" ? "quota no mix eletrico" : "geracao eletrica em TWh"} · afeta apenas esta area`
        );

        buildCountrySummary(meta, selectedCountry);
        trendChart.update(world, state.trendMetric, "Mundo");
        mixChart.update(world, state.mixMode);
        rankingChart.update(ranking, state.rankingMetric, state.selectedCountry);
        scatterChart.update(scatter, {
            xMetric: state.scatterX,
            yMetric: state.scatterY,
            sizeMetric: state.scatterSize,
            selectedCountry: state.selectedCountry,
            scaleMode: state.scatterScaleMode,
        });
        detailChart.update(countryLine, state.detailMetric, selectedCountry.country);
        comparisonChart.update(selectedCountry.annual, world, state.comparisonMetric, selectedCountry.country);
        mapChart.update(mapRows, {
            metric: state.mapMetric,
            year: state.mapYear,
            selectedCountry: state.selectedCountry,
        });
        multiplesChart.update(selectedCountry.annual, state.multiplesMode, selectedCountry.country, state.multiplesYear);
    }

    d3.select("#country-select").on("change", function () {
        state.selectedCountry = this.value;
        render();
    });

    d3.select("#trend-metric").on("change", function () {
        state.trendMetric = this.value;
        render();
    });

    d3.select("#ranking-metric").on("change", function () {
        state.rankingMetric = this.value;
        render();
    });

    d3.select("#ranking-order").on("change", function () {
        state.rankingOrder = this.value;
        render();
    });

    d3.select("#top-n-select").on("change", function () {
        state.topN = +this.value;
        render();
    });

    d3.select("#ranking-year").on("input", function () {
        state.rankingYear = +this.value;
        render();
    });

    d3.select("#scatter-year").on("input", function () {
        state.scatterYear = +this.value;
        render();
    });

    d3.select("#scatter-x").on("change", function () {
        state.scatterX = this.value;
        render();
    });

    d3.select("#scatter-y").on("change", function () {
        state.scatterY = this.value;
        render();
    });

    d3.select("#scatter-size").on("change", function () {
        state.scatterSize = this.value;
        render();
    });

    d3.select("#scatter-scale-mode").on("change", function () {
        state.scatterScaleMode = this.value;
        render();
    });

    d3.select("#scatter-focus-mode").on("change", function () {
        state.scatterFocusMode = this.value;
        render();
    });

    d3.select("#scatter-top-n").on("change", function () {
        state.scatterTopN = +this.value;
        render();
    });

    d3.select("#comparison-metric").on("change", function () {
        state.comparisonMetric = this.value;
        render();
    });

    d3.select("#map-metric").on("change", function () {
        state.mapMetric = this.value;
        render();
    });

    d3.select("#map-year").on("input", function () {
        state.mapYear = +this.value;
        render();
    });

    d3.select("#multiples-year").on("input", function () {
        state.multiplesYear = +this.value;
        render();
    });

    d3.select("#reset-global-filters").on("click", function () {
        Object.assign(state, defaults);

        d3.select("#country-select").property("value", state.selectedCountry);
        d3.select("#ranking-year").property("value", state.rankingYear);
        d3.select("#scatter-year").property("value", state.scatterYear);
        d3.select("#top-n-select").property("value", String(state.topN));
        d3.select("#ranking-order").property("value", state.rankingOrder);
        d3.select("#scatter-scale-mode").property("value", state.scatterScaleMode);
        d3.select("#scatter-focus-mode").property("value", state.scatterFocusMode);
        d3.select("#scatter-top-n").property("value", String(state.scatterTopN));
        d3.select("#comparison-metric").property("value", state.comparisonMetric);
        d3.select("#multiples-year").property("value", state.multiplesYear);
        d3.select("#map-metric").property("value", state.mapMetric);
        d3.select("#map-year").property("value", state.mapYear);

        d3.selectAll("#mix-mode-buttons .pill").classed("active", false);
        d3.select(`#mix-mode-buttons .pill[data-mode=\"${state.mixMode}\"]`).classed("active", true);
        d3.selectAll("#detail-mode-buttons .pill").classed("active", false);
        d3.select(`#detail-mode-buttons .pill[data-metric=\"${state.detailMetric}\"]`).classed("active", true);
        d3.selectAll("#multiples-mode-buttons .pill").classed("active", false);
        d3.select(`#multiples-mode-buttons .pill[data-mode=\"${state.multiplesMode}\"]`).classed("active", true);

        render();
    });

    d3.selectAll("#mix-mode-buttons .pill").on("click", function () {
        d3.selectAll("#mix-mode-buttons .pill").classed("active", false);
        d3.select(this).classed("active", true);
        state.mixMode = d3.select(this).attr("data-mode");
        render();
    });

    d3.selectAll("#detail-mode-buttons .pill").on("click", function () {
        d3.selectAll("#detail-mode-buttons .pill").classed("active", false);
        d3.select(this).classed("active", true);
        state.detailMetric = d3.select(this).attr("data-metric");
        render();
    });

    d3.selectAll("#multiples-mode-buttons .pill").on("click", function () {
        d3.selectAll("#multiples-mode-buttons .pill").classed("active", false);
        d3.select(this).classed("active", true);
        state.multiplesMode = d3.select(this).attr("data-mode");
        render();
    });

    render();
}

bootstrap().catch((error) => {
    console.error("Falha ao iniciar o dashboard", error);
});
