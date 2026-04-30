const ENERGY_COLORS = {
    coal: "#51443c",
    gas: "#6c7a89",
    oil: "#a33d2d",
    nuclear: "#c58b2a",
    hydro: "#226f73",
    wind: "#5b8bd9",
    solar: "#f0b24d",
    biofuel: "#7a9e45",
    other: "#8c6bb1",
    line: "#a33d2d",
    accent: "#226f73",
    scatter: "#52796f",
    compareWorld: "#a33d2d",
    compareCountry: "#226f73",
};

const SOURCE_SERIES = [
    { key: "coal", label: "Carvao", share: "coal_share_elec", absolute: "coal_electricity", color: ENERGY_COLORS.coal },
    { key: "gas", label: "Gas", share: "gas_share_elec", absolute: "gas_electricity", color: ENERGY_COLORS.gas },
    { key: "oil", label: "Petroleo", share: "oil_share_elec", absolute: "oil_electricity", color: ENERGY_COLORS.oil },
    { key: "nuclear", label: "Nuclear", share: "nuclear_share_elec", absolute: "nuclear_electricity", color: ENERGY_COLORS.nuclear },
    { key: "hydro", label: "Hidrica", share: "hydro_share_elec", absolute: "hydro_electricity", color: ENERGY_COLORS.hydro },
    { key: "wind", label: "Eolica", share: "wind_share_elec", absolute: "wind_electricity", color: ENERGY_COLORS.wind },
    { key: "solar", label: "Solar", share: "solar_share_elec", absolute: "solar_electricity", color: ENERGY_COLORS.solar },
    { key: "biofuel", label: "Biocombustiveis", share: "biofuel_share_elec", absolute: "biofuel_electricity", color: ENERGY_COLORS.biofuel },
    { key: "other", label: "Outras", share: "other_renewables_share_elec", absolute: "other_renewable_electricity", color: ENERGY_COLORS.other },
];

const METRIC_LABELS = {
    primary_energy_consumption: "Energia primaria",
    electricity_generation: "Geracao eletrica",
    greenhouse_gas_emissions: "Emissoes de gases com efeito de estufa",
    carbon_intensity_elec: "Intensidade carbonica da eletricidade",
    fossil_fuel_consumption: "Consumo de combustiveis fosseis",
    renewables_consumption: "Consumo de renovaveis",
    low_carbon_share_energy: "Quota de baixo carbono na energia",
    low_carbon_share_elec: "Quota de baixo carbono na eletricidade",
    energy_per_capita: "Energia per capita",
    per_capita_electricity: "Eletricidade per capita",
    fossil_share_energy: "Quota de fosseis na energia",
    low_carbon_share_elec: "Quota de baixo carbono na eletricidade",
    renewables_share_elec: "Quota de renovaveis na eletricidade",
    nuclear_consumption: "Consumo nuclear",
    gdp: "PIB",
    population: "Populacao",
};

function metricLabel(meta, metric) {
    return METRIC_LABELS[metric] || meta[metric]?.label || metric.replaceAll("_", " ");
}

function metricUnit(meta, metric) {
    return meta[metric]?.unit || "";
}

function shortNumber(value) {
    if (value == null || Number.isNaN(value)) return "n/d";
    const abs = Math.abs(value);
    if (abs >= 1e12) return `${d3.format(".2s")(value).replace("G", "B")}`;
    if (abs >= 1e9) return `${d3.format(".2s")(value).replace("G", "B")}`;
    if (abs >= 1e6) return d3.format(".3s")(value);
    if (abs >= 1000) return d3.format(",.0f")(value);
    if (abs >= 100) return d3.format(".1f")(value);
    if (abs >= 1) return d3.format(".2f")(value);
    return d3.format(".3f")(value);
}

function formatMetric(meta, metric, value) {
    if (value == null || Number.isNaN(value)) return "n/d";
    const unit = metricUnit(meta, metric);
    if (unit === "%") return `${d3.format(".1f")(value)}%`;
    if (unit === "people") {
        if (Math.abs(value) >= 1e9) return `${d3.format(".2f")(value / 1e9)}B`;
        if (Math.abs(value) >= 1e6) return `${d3.format(".2f")(value / 1e6)}M`;
        return d3.format(",.0f")(value);
    }
    if (unit === "USD") return d3.format("$.3s")(value).replace("G", "B");
    if (unit === "kWh/person") return `${d3.format(",.0f")(value)} kWh`;
    if (unit === "gCO2/kWh") return `${d3.format(",.0f")(value)} gCO2/kWh`;
    if (unit === "MtCO2e") return `${d3.format(",.0f")(value)} MtCO2e`;
    if (unit === "TWh") return `${shortNumber(value)} TWh`;
    return shortNumber(value);
}

function formatMetricExact(meta, metric, value) {
    if (value == null || Number.isNaN(value)) return "n/d";
    const unit = metricUnit(meta, metric);
    if (unit === "%") return `${d3.format(".2f")(value)}%`;
    if (unit === "people") return `${d3.format(",.0f")(value)} pessoas`;
    if (unit === "USD") return `${d3.format(",.0f")(value)} USD`;
    if (unit === "kWh/person") return `${d3.format(",.2f")(value)} kWh/person`;
    if (unit === "gCO2/kWh") return `${d3.format(",.2f")(value)} gCO2/kWh`;
    if (unit === "MtCO2e") return `${d3.format(",.2f")(value)} MtCO2e`;
    if (unit === "TWh") return `${d3.format(",.2f")(value)} TWh`;
    return d3.format(",.2f")(value);
}

function safeYearLabel(value) {
    return value == null ? "n/d" : `${value}`;
}

function tooltipHtml(title, rows, note = "") {
    const lines = rows
        .map((row) => `<div><strong>${row.label}</strong> ${row.value}</div>`)
        .join("");
    const tail = note ? `<p>${note}</p>` : "";
    return `<strong>${title}</strong>${lines}${tail}`;
}

function normalizeGeoName(name) {
    return (name || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/&/g, " and ")
        .replace(/['’]/g, "")
        .replace(/\(.*?\)/g, " ")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
}

const WORLD_NAME_ALIASES = new Map([
    ["united states of america", "united states"],
    ["russian federation", "russia"],
    ["dem rep congo", "democratic republic of congo"],
    ["democratic republic of the congo", "democratic republic of congo"],
    ["republic of the congo", "congo"],
    ["dominican rep", "dominican republic"],
    ["central african rep", "central african republic"],
    ["eq guinea", "equatorial guinea"],
    ["bosnia and herz", "bosnia and herzegovina"],
    ["solomon is", "solomon islands"],
    ["trinidad and tobago", "trinidad and tobago"],
    ["czech republic", "czechia"],
    ["iran islamic republic of", "iran"],
    ["syrian arab republic", "syria"],
    ["lao peoples democratic republic", "laos"],
    ["viet nam", "vietnam"],
    ["bolivia plurinational state of", "bolivia"],
    ["venezuela bolivarian republic of", "venezuela"],
    ["united republic of tanzania", "tanzania"],
    ["korea republic of", "south korea"],
    ["korea democratic peoples republic of", "north korea"],
    ["timor leste", "east timor"],
    ["cabo verde", "cape verde"],
    ["moldova republic of", "moldova"],
    ["bahamas the", "bahamas"],
    ["gambia the", "gambia"],
    ["micronesia federated states of", "micronesia country"],
    ["brunei darussalam", "brunei"],
    ["turkiye", "turkey"],
]);

class TooltipController {
    constructor(selector) {
        this.node = d3.select(selector);
    }

    show(event, html) {
        this.node.html(html);
        this.move(event);
    }

    move(event) {
        const padding = 12;
        const gap = 10;
        const node = this.node.node();
        const rect = node.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const cursorX = event.clientX;
        const cursorY = event.clientY;
        const fits = (x, y) => (
            x >= padding
            && y >= padding
            && x + rect.width <= viewportWidth - padding
            && y + rect.height <= viewportHeight - padding
        );
        const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
        const candidates = [
            { x: cursorX + gap, y: cursorY - rect.height - gap },
            { x: cursorX - rect.width - gap, y: cursorY - rect.height - gap },
            { x: cursorX + gap, y: cursorY + gap },
            { x: cursorX - rect.width - gap, y: cursorY + gap },
        ];

        let position = candidates.find((candidate) => fits(candidate.x, candidate.y));
        if (!position) {
            position = candidates
                .map((candidate) => ({
                    x: clamp(candidate.x, padding, viewportWidth - rect.width - padding),
                    y: clamp(candidate.y, padding, viewportHeight - rect.height - padding),
                }))
                .sort((a, b) => {
                    const distanceA = Math.abs(a.x - cursorX) + Math.abs(a.y - cursorY);
                    const distanceB = Math.abs(b.x - cursorX) + Math.abs(b.y - cursorY);
                    return distanceA - distanceB;
                })[0];
        }

        this.node.style("transform", `translate(${position.x}px, ${position.y}px)`);
    }

    hide() {
        this.node.style("transform", "translate(-9999px, -9999px)");
    }
}

class ResponsiveChart {
    constructor(selector, options = {}) {
        this.container = d3.select(selector);
        this.options = options;
        this.margin = options.margin || { top: 28, right: 28, bottom: 48, left: 72 };
        this.svg = this.container.append("svg");
        this.root = this.svg.append("g");
        this.resizeObserver = new ResizeObserver(() => this.render());
        this.resizeObserver.observe(this.container.node());
    }

    getDimensions() {
        const bounds = this.container.node().getBoundingClientRect();
        const width = Math.max(bounds.width, 320);
        const height = Math.max(bounds.height, this.options.minHeight || 320);
        const innerWidth = width - this.margin.left - this.margin.right;
        const innerHeight = height - this.margin.top - this.margin.bottom;
        this.svg.attr("width", width).attr("height", height);
        this.root.attr("transform", `translate(${this.margin.left},${this.margin.top})`);
        return { width, height, innerWidth, innerHeight };
    }
}

class WorldLineChart extends ResponsiveChart {
    constructor(selector, tooltip, meta) {
        super(selector, { minHeight: 460 });
        this.tooltip = tooltip;
        this.meta = meta;
    }

    update(data, metric, seriesName = "Mundo", options = {}) {
        this.data = data.filter((d) => d[metric] != null);
        this.metric = metric;
        this.seriesName = seriesName;
        this.options = options;
        if (!this.pinnedYear || !this.data.some((d) => d.year === this.pinnedYear)) {
            this.pinnedYear = this.data[this.data.length - 1]?.year || null;
        }
        this.render();
    }

    render() {
        if (!this.data || !this.metric) return;
        const { innerWidth, innerHeight } = this.getDimensions();
        const x = d3.scaleLinear()
            .domain(d3.extent(this.data, (d) => d.year))
            .range([0, innerWidth]);
        const y = d3.scaleLinear()
            .domain([0, d3.max(this.data, (d) => d[this.metric]) || 0])
            .nice()
            .range([innerHeight, 0]);

        const line = d3.line()
            .defined((d) => d[this.metric] != null)
            .x((d) => x(d.year))
            .y((d) => y(d[this.metric]));

        this.root.selectAll("*").remove();

        this.root.append("g")
            .attr("class", "grid")
            .call(d3.axisLeft(y).ticks(6).tickSize(-innerWidth).tickFormat(""));

        this.root.append("g")
            .attr("class", "axis")
            .attr("transform", `translate(0,${innerHeight})`)
            .call(d3.axisBottom(x).ticks(8).tickFormat(d3.format("d")));

        this.root.append("g")
            .attr("class", "axis")
            .call(d3.axisLeft(y).ticks(6).tickFormat((value) => shortNumber(value)));

        this.root.append("text")
            .attr("class", "annotation")
            .attr("x", 0)
            .attr("y", -8)
            .text(`${this.seriesName} · ${metricLabel(this.meta, this.metric)} (${metricUnit(this.meta, this.metric) || "valor"})`);

        this.root.append("text")
            .attr("class", "annotation")
            .attr("x", innerWidth / 2)
            .attr("y", innerHeight + 40)
            .attr("text-anchor", "middle")
            .text("Ano");

        this.root.append("text")
            .attr("class", "annotation")
            .attr("transform", "rotate(-90)")
            .attr("x", -innerHeight / 2)
            .attr("y", -52)
            .attr("text-anchor", "middle")
            .text(metricLabel(this.meta, this.metric));

        this.root.append("path")
            .datum(this.data)
            .attr("class", "line-path")
            .attr("stroke", ENERGY_COLORS.line)
            .attr("d", line);

        this.root.append("line")
            .attr("class", "guide-line")
            .attr("y1", 0)
            .attr("y2", innerHeight)
            .attr("stroke", ENERGY_COLORS.line)
            .attr("stroke-opacity", 0.18)
            .attr("stroke-dasharray", "4,4")
            .style("display", "none");

        const focus = this.root.append("circle")
            .attr("class", "focus-dot")
            .attr("r", 5)
            .attr("fill", ENERGY_COLORS.line)
            .style("display", "none");

        const pinnedGuide = this.root.append("line")
            .attr("class", "guide-line pinned")
            .attr("y1", 0)
            .attr("y2", innerHeight)
            .attr("stroke", ENERGY_COLORS.line)
            .attr("stroke-opacity", 0.28)
            .attr("stroke-dasharray", "4,4");

        const pinnedDot = this.root.append("circle")
            .attr("class", "focus-dot pinned")
            .attr("r", 6)
            .attr("fill", ENERGY_COLORS.line);

        const updatePinned = (item) => {
            if (!item) return;
            pinnedGuide
                .attr("x1", x(item.year))
                .attr("x2", x(item.year));
            pinnedDot
                .attr("cx", x(item.year))
                .attr("cy", y(item[this.metric]));
        };

        const bisector = d3.bisector((d) => d.year).center;
        const hoverGuide = this.root.select(".guide-line");
        const pinnedItem = this.data.find((d) => d.year === this.pinnedYear) || this.data[this.data.length - 1];
        updatePinned(pinnedItem);

        this.root.append("rect")
            .attr("width", innerWidth)
            .attr("height", innerHeight)
            .attr("fill", "transparent")
            .on("mousemove", (event) => {
                const [mx] = d3.pointer(event);
                const year = x.invert(mx);
                const index = bisector(this.data, year);
                const item = this.data[index];
                if (!item) return;
                hoverGuide
                    .style("display", null)
                    .attr("x1", x(item.year))
                    .attr("x2", x(item.year));
                focus
                    .style("display", null)
                    .attr("cx", x(item.year))
                    .attr("cy", y(item[this.metric]));
                if (this.options.showTooltip !== false) {
                    this.tooltip.show(
                        event,
                        tooltipHtml(
                            `${this.seriesName} · ${item.year}`,
                            [
                                {
                                    label: metricLabel(this.meta, this.metric),
                                    value: formatMetricExact(this.meta, this.metric, item[this.metric]),
                                },
                            ],
                            "Passa o cursor para explorar · clica para fixar este ano"
                        )
                    );
                }
            })
            .on("click", (event) => {
                const [mx] = d3.pointer(event);
                const year = x.invert(mx);
                const index = bisector(this.data, year);
                const item = this.data[index];
                if (!item) return;
                this.pinnedYear = item.year;
                updatePinned(item);
                if (this.options.showTooltip !== false) {
                    this.tooltip.show(
                        event,
                        tooltipHtml(
                            `${this.seriesName} · ${item.year}`,
                            [
                                {
                                    label: metricLabel(this.meta, this.metric),
                                    value: formatMetricExact(this.meta, this.metric, item[this.metric]),
                                },
                            ],
                            "Ponto fixado no grafico"
                        )
                    );
                }
            })
            .on("mouseleave", () => {
                hoverGuide.style("display", "none");
                focus.style("display", "none");
                if (this.options.showTooltip !== false) {
                    this.tooltip.hide();
                }
            });
    }
}

class StackedAreaChart extends ResponsiveChart {
    constructor(selector, tooltip) {
        super(selector, { minHeight: 460, margin: { top: 24, right: 120, bottom: 42, left: 68 } });
        this.tooltip = tooltip;
        this.keys = [
            { key: "coal", label: "Carvao", absolute: "coal_electricity", share: "coal_share_elec", color: ENERGY_COLORS.coal },
            { key: "gas", label: "Gas", absolute: "gas_electricity", share: "gas_share_elec", color: ENERGY_COLORS.gas },
            { key: "oil", label: "Petroleo", absolute: "oil_electricity", share: "oil_share_elec", color: ENERGY_COLORS.oil },
            { key: "nuclear", label: "Nuclear", absolute: "nuclear_electricity", share: "nuclear_share_elec", color: ENERGY_COLORS.nuclear },
            { key: "hydro", label: "Hidrica", absolute: "hydro_electricity", share: "hydro_share_elec", color: ENERGY_COLORS.hydro },
            { key: "wind", label: "Eolica", absolute: "wind_electricity", share: "wind_share_elec", color: ENERGY_COLORS.wind },
            { key: "solar", label: "Solar", absolute: "solar_electricity", share: "solar_share_elec", color: ENERGY_COLORS.solar },
            { key: "biofuel", label: "Biocombustiveis", absolute: "biofuel_electricity", share: "biofuel_share_elec", color: ENERGY_COLORS.biofuel },
            { key: "other", label: "Outras", absolute: "other_renewable_electricity", share: "other_renewables_share_elec", color: ENERGY_COLORS.other },
        ];
    }

    update(data, mode) {
        this.mode = mode;
        const filtered = data.filter((d) => d.electricity_generation != null && d.year >= 1985);
        this.data = filtered.map((d) => {
            const item = { year: d.year };
            this.keys.forEach((layer) => {
                const sourceKey = mode === "share" ? layer.share : layer.absolute;
                item[layer.key] = d[sourceKey] || 0;
            });
            return item;
        });
        this.render();
    }

    render() {
        if (!this.data || !this.mode) return;
        const { innerWidth, innerHeight } = this.getDimensions();
        const stack = d3.stack().keys(this.keys.map((d) => d.key));
        const series = stack(this.data);
        const maxY = this.mode === "share"
            ? 100
            : d3.max(series, (layer) => d3.max(layer, (d) => d[1])) || 0;

        const x = d3.scaleLinear()
            .domain(d3.extent(this.data, (d) => d.year))
            .range([0, innerWidth]);
        const y = d3.scaleLinear()
            .domain([0, maxY])
            .nice()
            .range([innerHeight, 0]);

        const area = d3.area()
            .x((d) => x(d.data.year))
            .y0((d) => y(d[0]))
            .y1((d) => y(d[1]))
            .curve(d3.curveMonotoneX);

        this.root.selectAll("*").remove();

        this.root.append("g")
            .attr("class", "grid")
            .call(d3.axisLeft(y).ticks(6).tickSize(-innerWidth).tickFormat(""));

        this.root.append("g")
            .attr("class", "axis")
            .attr("transform", `translate(0,${innerHeight})`)
            .call(d3.axisBottom(x).ticks(8).tickFormat(d3.format("d")));

        this.root.append("g")
            .attr("class", "axis")
            .call(d3.axisLeft(y).ticks(6).tickFormat((value) => this.mode === "share" ? `${value}%` : shortNumber(value)));

        this.root.append("text")
            .attr("class", "annotation")
            .attr("x", 0)
            .attr("y", -8)
            .text(`Mix eletrico mundial · ${this.mode === "share" ? "quota por fonte (%)" : "geracao por fonte (TWh)"}`);

        this.root.append("text")
            .attr("class", "annotation")
            .attr("x", innerWidth / 2)
            .attr("y", innerHeight + 36)
            .attr("text-anchor", "middle")
            .text("Ano");

        this.root.append("text")
            .attr("class", "annotation")
            .attr("transform", "rotate(-90)")
            .attr("x", -innerHeight / 2)
            .attr("y", -52)
            .attr("text-anchor", "middle")
            .text(this.mode === "share" ? "Quota no mix eletrico" : "Geracao eletrica");

        this.root.selectAll(".area-layer")
            .data(series)
            .join("path")
            .attr("class", "area-layer")
            .attr("fill", (d) => this.keys.find((key) => key.key === d.key).color)
            .attr("opacity", 0.95)
            .attr("d", area);

        const legend = this.root.append("g")
            .attr("class", "legend")
            .attr("transform", `translate(${innerWidth + 14}, 0)`);

        legend.selectAll("g")
            .data(this.keys)
            .join("g")
            .attr("transform", (_, i) => `translate(0, ${i * 20})`)
            .call((group) => {
                group.append("rect")
                    .attr("width", 12)
                    .attr("height", 12)
                    .attr("rx", 3)
                    .attr("fill", (d) => d.color);
                group.append("text")
                    .attr("x", 18)
                    .attr("y", 10)
                    .text((d) => d.label);
            });

        const bisector = d3.bisector((d) => d.year).center;
        const hoverGuide = this.root.append("line")
            .attr("class", "guide-line")
            .attr("y1", 0)
            .attr("y2", innerHeight)
            .attr("stroke", ENERGY_COLORS.line)
            .attr("stroke-opacity", 0.18)
            .attr("stroke-dasharray", "4,4")
            .style("display", "none");

        this.root.append("rect")
            .attr("width", innerWidth)
            .attr("height", innerHeight)
            .attr("fill", "transparent")
            .on("mousemove", (event) => {
                const [mx] = d3.pointer(event);
                const year = x.invert(mx);
                const index = bisector(this.data, year);
                const item = this.data[index];
                if (!item) return;
                hoverGuide
                    .style("display", null)
                    .attr("x1", x(item.year))
                    .attr("x2", x(item.year));
                const rows = this.keys
                    .map((layer) => ({
                        label: layer.label,
                        value: this.mode === "share"
                            ? `${d3.format(".2f")(item[layer.key])}%`
                            : `${d3.format(",.2f")(item[layer.key])} TWh`,
                    }))
                    .sort((a, b) => {
                        const av = parseFloat(a.value.replace(/[^\d.-]/g, ""));
                        const bv = parseFloat(b.value.replace(/[^\d.-]/g, ""));
                        return bv - av;
                    });
                this.tooltip.show(event, tooltipHtml(`Mix eletrico mundial · ${item.year}`, rows, "Valores exatos por fonte"));
            })
            .on("mouseleave", () => {
                hoverGuide.style("display", "none");
                this.tooltip.hide();
            });
    }
}

class RankingChart extends ResponsiveChart {
    constructor(selector, tooltip, meta, onSelect) {
        super(selector, { minHeight: 400, margin: { top: 16, right: 28, bottom: 36, left: 140 } });
        this.tooltip = tooltip;
        this.meta = meta;
        this.onSelect = onSelect;
    }

    update(data, metric, selectedCountry) {
        this.data = data;
        this.metric = metric;
        this.selectedCountry = selectedCountry;
        this.render();
    }

    render() {
        if (!this.data || !this.metric) return;
        const { innerWidth, innerHeight } = this.getDimensions();
        const x = d3.scaleLinear()
            .domain([0, d3.max(this.data, (d) => d.value) || 0])
            .nice()
            .range([0, innerWidth]);
        const y = d3.scaleBand()
            .domain(this.data.map((d) => d.country))
            .range([0, innerHeight])
            .padding(0.18);

        this.root.selectAll("*").remove();

        this.root.append("g")
            .attr("class", "grid")
            .call(d3.axisBottom(x).ticks(5).tickSize(innerHeight).tickFormat(""))
            .attr("transform", `translate(0,0)`);

        this.root.append("g")
            .attr("class", "axis")
            .call(d3.axisLeft(y).tickSize(0));

        this.root.append("g")
            .attr("class", "axis")
            .attr("transform", `translate(0,${innerHeight})`)
            .call(d3.axisBottom(x).ticks(5).tickFormat((value) => shortNumber(value)));

        this.root.append("text")
            .attr("class", "annotation")
            .attr("x", 0)
            .attr("y", -6)
            .text(`Ranking de paises · ${metricLabel(this.meta, this.metric)}`);

        this.root.append("text")
            .attr("class", "annotation")
            .attr("x", innerWidth / 2)
            .attr("y", innerHeight + 34)
            .attr("text-anchor", "middle")
            .text(metricLabel(this.meta, this.metric));

        this.root.selectAll(".rank-bar")
            .data(this.data, (d) => d.country)
            .join("rect")
            .attr("class", (d) => `rank-bar${d.country === this.selectedCountry ? " active" : ""}`)
            .attr("x", 0)
            .attr("y", (d) => y(d.country))
            .attr("width", (d) => x(d.value))
            .attr("height", y.bandwidth())
            .attr("rx", 8)
            .on("mousemove", (event, d) => {
                this.tooltip.show(
                    event,
                    tooltipHtml(
                        d.country,
                        [{ label: metricLabel(this.meta, this.metric), value: formatMetricExact(this.meta, this.metric, d.value) }],
                        `Ano ${d.year} · clique para ver detalhe do pais`
                    )
                );
            })
            .on("mouseleave", () => this.tooltip.hide())
            .on("click", (_, d) => this.onSelect(d.country));

        this.root.selectAll(".rank-value")
            .data(this.data, (d) => d.country)
            .join("text")
            .attr("class", "annotation rank-value")
            .attr("x", (d) => Math.min(x(d.value) + 8, innerWidth - 4))
            .attr("y", (d) => y(d.country) + y.bandwidth() / 2 + 4)
            .attr("text-anchor", (d) => x(d.value) > innerWidth - 70 ? "end" : "start")
            .attr("dx", (d) => x(d.value) > innerWidth - 70 ? -8 : 0)
            .text((d) => shortNumber(d.value));
    }
}

class ScatterChart extends ResponsiveChart {
    constructor(selector, tooltip, meta, onSelect) {
        super(selector, { minHeight: 460, margin: { top: 24, right: 28, bottom: 48, left: 72 } });
        this.tooltip = tooltip;
        this.meta = meta;
        this.onSelect = onSelect;
    }

    update(data, options) {
        this.data = data;
        this.options = options;
        this.render();
    }

    render() {
        if (!this.data || !this.options) return;
        const { xMetric, yMetric, sizeMetric, selectedCountry, scaleMode } = this.options;
        const { innerWidth, innerHeight } = this.getDimensions();
        const xValues = this.data.map((d) => d[xMetric]).filter((value) => value > 0);
        const yValues = this.data.map((d) => d[yMetric]).filter((value) => value > 0);
        const useLog = scaleMode === "log" || (scaleMode === "auto" && d3.max(xValues) / d3.min(xValues) > 1000 && d3.max(yValues) / d3.min(yValues) > 1000);
        const x = (useLog ? d3.scaleLog() : d3.scaleLinear())
            .domain(useLog ? d3.extent(xValues) : d3.extent(this.data, (d) => d[xMetric]))
            .nice()
            .range([0, innerWidth]);
        const y = (useLog ? d3.scaleLog() : d3.scaleLinear())
            .domain(useLog ? d3.extent(yValues) : d3.extent(this.data, (d) => d[yMetric]))
            .nice()
            .range([innerHeight, 0]);
        const size = d3.scaleSqrt()
            .domain(d3.extent(this.data, (d) => d[sizeMetric]))
            .range([4, 20]);

        this.root.selectAll("*").remove();

        this.root.append("g")
            .attr("class", "grid")
            .attr("transform", `translate(0,${innerHeight})`)
            .call(d3.axisBottom(x).ticks(6).tickSize(-innerHeight).tickFormat(""));

        this.root.append("g")
            .attr("class", "grid")
            .call(d3.axisLeft(y).ticks(6).tickSize(-innerWidth).tickFormat(""));

        this.root.append("g")
            .attr("class", "axis")
            .attr("transform", `translate(0,${innerHeight})`)
            .call(d3.axisBottom(x).ticks(6).tickFormat((value) => shortNumber(value)));

        this.root.append("g")
            .attr("class", "axis")
            .call(d3.axisLeft(y).ticks(6).tickFormat((value) => shortNumber(value)));

        const plotLayer = this.root.append("g").attr("class", "scatter-plot-layer");
        const labelsLayer = this.root.append("g").attr("class", "scatter-labels-layer");

        this.root.append("text")
            .attr("class", "annotation")
            .attr("x", 0)
            .attr("y", -8)
            .text(`Relacoes entre paises · ${xMetric === yMetric ? "mesma metrica" : `${metricLabel(this.meta, xMetric)} vs ${metricLabel(this.meta, yMetric)}`}`);

        this.root.append("text")
            .attr("class", "annotation")
            .attr("x", innerWidth / 2)
            .attr("y", innerHeight + 42)
            .attr("text-anchor", "middle")
            .text(metricLabel(this.meta, xMetric));

        this.root.append("text")
            .attr("class", "annotation")
            .attr("transform", "rotate(-90)")
            .attr("x", -innerHeight / 2)
            .attr("y", -52)
            .attr("text-anchor", "middle")
            .text(metricLabel(this.meta, yMetric));

        const showScatterTooltip = (event, d, useLogScale) => {
            this.tooltip.show(
                event,
                tooltipHtml(
                    d.country,
                    [
                        { label: metricLabel(this.meta, xMetric), value: formatMetricExact(this.meta, xMetric, d[xMetric]) },
                        { label: metricLabel(this.meta, yMetric), value: formatMetricExact(this.meta, yMetric, d[yMetric]) },
                        { label: metricLabel(this.meta, sizeMetric), value: formatMetricExact(this.meta, sizeMetric, d[sizeMetric]) },
                    ],
                    `${useLogScale ? "Escala logaritmica" : "Escala linear"} · Ano ${d.year}`
                )
            );
        };

        const circles = plotLayer.selectAll("circle")
            .data(this.data, (d) => d.country)
            .join("circle")
            .attr("class", (d) => d.country === selectedCountry ? "selected-dot" : "")
            .attr("cx", (d) => x(d[xMetric]))
            .attr("cy", (d) => y(d[yMetric]))
            .attr("r", (d) => size(d[sizeMetric]))
            .attr("fill", (d) => d.country === selectedCountry ? ENERGY_COLORS.accent : ENERGY_COLORS.scatter)
            .attr("opacity", (d) => d.country === selectedCountry ? 0.95 : 0.42)
            .attr("stroke", "#fff8f0")
            .attr("stroke-width", (d) => d.country === selectedCountry ? 2.2 : 1)
            .on("mouseenter", (event, d) => {
                circles
                    .attr("opacity", (item) => item.country === d.country || item.country === selectedCountry ? 0.95 : 0.22)
                    .attr("stroke-width", (item) => item.country === d.country || item.country === selectedCountry ? 2.2 : 1);
                showScatterTooltip(event, d, useLog);
            })
            .on("mousemove", (event, d) => {
                showScatterTooltip(event, d, useLog);
            })
            .on("mouseleave", () => {
                circles
                    .attr("opacity", (d) => d.country === selectedCountry ? 0.95 : 0.42)
                    .attr("stroke-width", (d) => d.country === selectedCountry ? 2.2 : 1);
                this.tooltip.hide();
            })
            .on("click", (_, d) => this.onSelect(d.country));

        const labelled = this.data.slice(0, 10);
        const labels = labelsLayer.selectAll(".scatter-label")
            .data(labelled, (d) => d.country)
            .join("text")
            .attr("class", "annotation scatter-label")
            .attr("x", (d) => x(d[xMetric]) + size(d[sizeMetric]) + 5)
            .attr("y", (d) => y(d[yMetric]) + 3)
            .text((d) => d.country);

        const delaunay = d3.Delaunay.from(
            this.data,
            (d) => x(d[xMetric]),
            (d) => y(d[yMetric])
        );

        this.root.append("rect")
            .attr("width", innerWidth)
            .attr("height", innerHeight)
            .attr("fill", "transparent")
            .on("mousemove", (event) => {
                const [mx, my] = d3.pointer(event);
                const index = delaunay.find(mx, my);
                const d = this.data[index];
                if (!d) return;
                circles
                    .attr("opacity", (item) => item.country === d.country || item.country === selectedCountry ? 0.95 : 0.22)
                    .attr("stroke-width", (item) => item.country === d.country || item.country === selectedCountry ? 2.2 : 1);
                showScatterTooltip(event, d, useLog);
            })
            .on("mouseleave", () => {
                circles
                    .attr("opacity", (d) => d.country === selectedCountry ? 0.95 : 0.42)
                    .attr("stroke-width", (d) => d.country === selectedCountry ? 2.2 : 1);
                this.tooltip.hide();
            });
    }
}

class CompareLineChart extends ResponsiveChart {
    constructor(selector, tooltip, meta) {
        super(selector, { minHeight: 420 });
        this.tooltip = tooltip;
        this.meta = meta;
    }

    update(countrySeries, worldSeries, metric, countryName) {
        this.metric = metric;
        this.countryName = countryName;
        const worldMap = new Map(worldSeries.filter((d) => d[metric] != null).map((d) => [d.year, d[metric]]));
        const countryMap = new Map(countrySeries.filter((d) => d[metric] != null).map((d) => [d.year, d[metric]]));
        const commonYears = [...countryMap.keys()].filter((year) => worldMap.has(year)).sort((a, b) => a - b);
        if (!commonYears.length) {
            this.data = [];
            this.render();
            return;
        }
        const baseYear = commonYears[0];
        const baseCountry = countryMap.get(baseYear);
        const baseWorld = worldMap.get(baseYear);
        this.data = commonYears.map((year) => ({
            year,
            countryRaw: countryMap.get(year),
            worldRaw: worldMap.get(year),
            countryIndex: (countryMap.get(year) / baseCountry) * 100,
            worldIndex: (worldMap.get(year) / baseWorld) * 100,
            baseYear,
        }));
        this.render();
    }

    render() {
        const { innerWidth, innerHeight } = this.getDimensions();
        this.root.selectAll("*").remove();
        if (!this.data || !this.data.length) return;

        const x = d3.scaleLinear()
            .domain(d3.extent(this.data, (d) => d.year))
            .range([0, innerWidth]);
        const y = d3.scaleLinear()
            .domain([0, d3.max(this.data, (d) => Math.max(d.countryIndex, d.worldIndex))])
            .nice()
            .range([innerHeight, 0]);
        const line = d3.line()
            .x((d) => x(d.year))
            .y((d) => y(d.value));

        this.root.append("g")
            .attr("class", "grid")
            .call(d3.axisLeft(y).ticks(6).tickSize(-innerWidth).tickFormat(""));

        this.root.append("g")
            .attr("class", "axis")
            .attr("transform", `translate(0,${innerHeight})`)
            .call(d3.axisBottom(x).ticks(8).tickFormat(d3.format("d")));

        this.root.append("g")
            .attr("class", "axis")
            .call(d3.axisLeft(y).ticks(6).tickFormat((value) => `${d3.format(".0f")(value)}`));

        this.root.append("text")
            .attr("class", "annotation")
            .attr("x", 0)
            .attr("y", -8)
            .text(`${this.countryName} vs Mundo · indice base 100 no primeiro ano comum`);

        this.root.append("text")
            .attr("class", "annotation")
            .attr("x", innerWidth / 2)
            .attr("y", innerHeight + 36)
            .attr("text-anchor", "middle")
            .text("Ano");

        this.root.append("text")
            .attr("class", "annotation")
            .attr("transform", "rotate(-90)")
            .attr("x", -innerHeight / 2)
            .attr("y", -52)
            .attr("text-anchor", "middle")
            .text("Indice (base = 100)");

        const series = [
            { label: this.countryName, color: ENERGY_COLORS.compareCountry, accessor: "countryIndex", rawAccessor: "countryRaw" },
            { label: "Mundo", color: ENERGY_COLORS.compareWorld, accessor: "worldIndex", rawAccessor: "worldRaw" },
        ];

        this.root.selectAll(".compare-line")
            .data(series)
            .join("path")
            .attr("class", "line-path compare-line")
            .attr("stroke", (d) => d.color)
            .attr("d", (seriesDef) => line(this.data.map((d) => ({ year: d.year, value: d[seriesDef.accessor] }))));

        const legend = this.root.append("g")
            .attr("class", "legend")
            .attr("transform", `translate(${innerWidth - 180}, -14)`);

        legend.selectAll("g")
            .data(series)
            .join("g")
            .attr("transform", (_, i) => `translate(${i * 88}, 0)`)
            .call((group) => {
                group.append("line")
                    .attr("x1", 0)
                    .attr("x2", 20)
                    .attr("y1", 8)
                    .attr("y2", 8)
                    .attr("stroke", (d) => d.color)
                    .attr("stroke-width", 3);
                group.append("text")
                    .attr("x", 26)
                    .attr("y", 12)
                    .text((d) => d.label);
            });

        const guide = this.root.append("line")
            .attr("class", "guide-line")
            .attr("y1", 0)
            .attr("y2", innerHeight)
            .attr("stroke", ENERGY_COLORS.line)
            .attr("stroke-opacity", 0.18)
            .attr("stroke-dasharray", "4,4")
            .style("display", "none");

        const bisector = d3.bisector((d) => d.year).center;
        this.root.append("rect")
            .attr("width", innerWidth)
            .attr("height", innerHeight)
            .attr("fill", "transparent")
            .on("mousemove", (event) => {
                const [mx] = d3.pointer(event);
                const year = x.invert(mx);
                const index = bisector(this.data, year);
                const item = this.data[index];
                if (!item) return;
                guide.style("display", null).attr("x1", x(item.year)).attr("x2", x(item.year));
                this.tooltip.show(
                    event,
                    tooltipHtml(
                        `${this.countryName} vs Mundo · ${item.year}`,
                        [
                            { label: `Indice de ${this.countryName}`, value: d3.format(".1f")(item.countryIndex) },
                            { label: `Valor de ${this.countryName}`, value: formatMetricExact(this.meta, this.metric, item.countryRaw) },
                            { label: "Indice do mundo", value: d3.format(".1f")(item.worldIndex) },
                            { label: "Valor do mundo", value: formatMetricExact(this.meta, this.metric, item.worldRaw) },
                        ],
                        `Base 100 em ${item.baseYear}`
                    )
                );
            })
            .on("mouseleave", () => {
                guide.style("display", "none");
                this.tooltip.hide();
            });
    }
}

class WorldMapChart extends ResponsiveChart {
    constructor(selector, tooltip, meta, worldMap, onSelect) {
        super(selector, { minHeight: 500, margin: { top: 16, right: 24, bottom: 64, left: 24 } });
        this.tooltip = tooltip;
        this.meta = meta;
        this.worldMap = worldMap;
        this.onSelect = onSelect;
    }

    update(data, options) {
        this.data = data;
        this.options = options;
        this.render();
    }

    render() {
        const { innerWidth, innerHeight } = this.getDimensions();
        this.root.selectAll("*").remove();

        if (!this.worldMap?.features?.length) {
            this.root.append("text")
                .attr("class", "annotation")
                .attr("x", 0)
                .attr("y", 20)
                .text("Nao foi possivel carregar o mapa mundial.");
            return;
        }

        const projection = d3.geoNaturalEarth1()
            .fitExtent([[0, 6], [innerWidth, innerHeight - 42]], { type: "Sphere" });
        const path = d3.geoPath(projection);
        const graticule = d3.geoGraticule10();
        const metric = this.options.metric;
        const selectedCountry = this.options.selectedCountry;
        const dataLookup = new Map(
            this.data.map((row) => [normalizeGeoName(row.country), row])
        );
        const features = this.worldMap.features.map((feature) => {
            const featureName = feature.properties?.name || "";
            const normalizedName = normalizeGeoName(featureName);
            const resolvedName = WORLD_NAME_ALIASES.get(normalizedName) || normalizedName;
            return {
                ...feature,
                properties: {
                    ...feature.properties,
                    row: dataLookup.get(resolvedName) || null,
                },
            };
        });
        const values = features
            .map((feature) => feature.properties.row?.value)
            .filter((value) => value != null && !Number.isNaN(value));
        const unit = metricUnit(this.meta, metric);
        const ramp = unit === "%"
            ? d3.schemeYlGn[7]
            : d3.schemeYlOrRd[7];
        const color = values.length
            ? d3.scaleQuantile().domain(values).range(ramp)
            : () => "#d9dfdc";

        this.root.append("path")
            .datum({ type: "Sphere" })
            .attr("class", "map-sphere")
            .attr("d", path);

        this.root.append("path")
            .datum(graticule)
            .attr("class", "map-graticule")
            .attr("d", path);

        this.root.append("g")
            .selectAll("path")
            .data(features)
            .join("path")
            .attr("class", "map-country")
            .attr("d", path)
            .attr("fill", (d) => {
                const row = d.properties.row;
                return row?.value != null ? color(row.value) : "#d9dfdc";
            })
            .attr("stroke", (d) => d.properties.row?.country === selectedCountry ? ENERGY_COLORS.accent : "rgba(255,250,242,0.92)")
            .attr("stroke-width", (d) => d.properties.row?.country === selectedCountry ? 2.2 : 0.7)
            .on("mousemove", (event, d) => {
                const row = d.properties.row;
                this.tooltip.show(
                    event,
                    tooltipHtml(
                        row?.country || d.properties?.name || "Sem correspondencia",
                        [
                            {
                                label: metricLabel(this.meta, metric),
                                value: row?.value != null ? formatMetricExact(this.meta, metric, row.value) : "n/d",
                            },
                        ],
                        row
                            ? `Ano ${row.year} · clique para focar este pais`
                            : "Sem valor disponivel para esta metrica/ano"
                    )
                );
            })
            .on("mouseleave", () => this.tooltip.hide())
            .on("click", (_, d) => {
                const row = d.properties.row;
                if (row) this.onSelect(row.country);
            });

        this.root.append("text")
            .attr("class", "annotation")
            .attr("x", 0)
            .attr("y", -2)
            .text(`Mapa mundial · ${metricLabel(this.meta, metric)}`);

        this.root.append("text")
            .attr("class", "annotation")
            .attr("x", innerWidth / 2)
            .attr("y", innerHeight + 28)
            .attr("text-anchor", "middle")
            .text(`Ano ${this.options.year} · cinzento = sem valor`);

        if (values.length) {
            const legendWidth = Math.min(320, innerWidth - 24);
            const legendX = Math.max(0, innerWidth - legendWidth);
            const legendY = innerHeight + 38;
            const minValue = d3.min(values);
            const maxValue = d3.max(values);
            const medianValue = d3.median(values);
            const blocks = color.range();

            const legend = this.root.append("g")
                .attr("class", "legend")
                .attr("transform", `translate(${legendX}, ${legendY})`);

            legend.append("text")
                .attr("x", 0)
                .attr("y", -8)
                .text(metricLabel(this.meta, metric));

            legend.selectAll("rect")
                .data(blocks)
                .join("rect")
                .attr("x", (_, index) => index * (legendWidth / blocks.length))
                .attr("y", 0)
                .attr("width", legendWidth / blocks.length - 4)
                .attr("height", 12)
                .attr("rx", 3)
                .attr("fill", (d) => d);

            const labels = [
                { x: 0, anchor: "start", value: minValue },
                { x: legendWidth / 2, anchor: "middle", value: medianValue },
                { x: legendWidth, anchor: "end", value: maxValue },
            ];

            legend.selectAll(".map-legend-label")
                .data(labels)
                .join("text")
                .attr("class", "map-legend-label")
                .attr("x", (d) => d.x)
                .attr("y", 28)
                .attr("text-anchor", (d) => d.anchor)
                .text((d) => formatMetric(this.meta, metric, d.value));
        }
    }
}

class SmallMultiplesChart {
    constructor(selector, tooltip) {
        this.container = d3.select(selector);
        this.tooltip = tooltip;
    }

    update(seriesData, mode, countryName, focusYear) {
        this.seriesData = seriesData;
        this.mode = mode;
        this.countryName = countryName;
        this.focusYear = focusYear;
        this.render();
    }

    render() {
        this.container.html("");
        if (!this.seriesData || !this.seriesData.length) return;

        const metricKey = this.mode === "share" ? "share" : "absolute";
        const unit = this.mode === "share" ? "%" : "TWh";

        SOURCE_SERIES.forEach((source) => {
            const points = this.seriesData
                .filter((d) => d[source[metricKey]] != null)
                .map((d) => ({ year: d.year, value: d[source[metricKey]] }));

            if (!points.length) return;

            const card = this.container.append("div").attr("class", "multiple-card");
            card.append("div")
                .attr("class", "multiple-title")
                .text(`${source.label} · ${this.countryName}`);

            const svg = card.append("svg");
            const width = 320;
            const height = 170;
            const margin = { top: 10, right: 10, bottom: 26, left: 44 };
            const innerWidth = width - margin.left - margin.right;
            const innerHeight = height - margin.top - margin.bottom;
            svg.attr("viewBox", `0 0 ${width} ${height}`);
            const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

            const x = d3.scaleLinear()
                .domain(d3.extent(points, (d) => d.year))
                .range([0, innerWidth]);
            const y = d3.scaleLinear()
                .domain([0, d3.max(points, (d) => d.value) || 0])
                .nice()
                .range([innerHeight, 0]);

            const line = d3.line()
                .x((d) => x(d.year))
                .y((d) => y(d.value))
                .curve(d3.curveMonotoneX);

            g.append("g")
                .attr("class", "grid")
                .call(d3.axisLeft(y).ticks(4).tickSize(-innerWidth).tickFormat(""));

            g.append("g")
                .attr("class", "axis")
                .attr("transform", `translate(0,${innerHeight})`)
                .call(d3.axisBottom(x).ticks(4).tickFormat(d3.format("d")));

            g.append("g")
                .attr("class", "axis")
                .call(d3.axisLeft(y).ticks(4).tickFormat((value) => this.mode === "share" ? `${d3.format(".0f")(value)}%` : shortNumber(value)));

            g.append("path")
                .datum(points)
                .attr("class", "line-path")
                .attr("stroke", source.color)
                .attr("d", line);

            const bisector = d3.bisector((d) => d.year).center;
            const dot = g.append("circle")
                .attr("r", 4.5)
                .attr("fill", source.color)
                .style("display", "none");
            const guide = g.append("line")
                .attr("class", "guide-line")
                .attr("y1", 0)
                .attr("y2", innerHeight)
                .attr("stroke", source.color)
                .attr("stroke-opacity", 0.18)
                .attr("stroke-dasharray", "4,4");

            const updateDetail = (item) => {
                if (!item) return;
                guide
                    .attr("x1", x(item.year))
                    .attr("x2", x(item.year));
                dot.style("display", null).attr("cx", x(item.year)).attr("cy", y(item.value));
            };

            const defaultPoint = points.find((d) => d.year === this.focusYear) || points[points.length - 1];
            updateDetail(defaultPoint);

            g.append("rect")
                .attr("width", innerWidth)
                .attr("height", innerHeight)
                .attr("fill", "transparent")
                .on("mousemove", (event) => {
                    const [mx] = d3.pointer(event);
                    const year = x.invert(mx);
                    const index = bisector(points, year);
                    const item = points[index];
                    if (!item) return;
                    updateDetail(item);
                    this.tooltip.show(
                        event,
                        tooltipHtml(
                            `${source.label} · ${this.countryName} · ${item.year}`,
                            [
                                {
                                    label: this.mode === "share" ? "Quota no mix eletrico" : "Geracao eletrica",
                                    value: this.mode === "share"
                                        ? `${d3.format(".2f")(item.value)}%`
                                        : `${d3.format(",.2f")(item.value)} TWh`,
                                },
                            ],
                            "Passa o cursor para comparar a evolucao desta fonte"
                        )
                    );
                })
                .on("mouseleave", () => {
                    updateDetail(defaultPoint);
                    this.tooltip.hide();
                });
        });
    }
}
