#!/usr/bin/env python3

import csv
import json
from collections import Counter, defaultdict
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "Avaliacao" / "owid-energy-data.csv"
TARGET = ROOT / "avaliacao" / "data" / "energy_dashboard.json"

SELECTED_METRICS = [
    "population",
    "gdp",
    "primary_energy_consumption",
    "energy_per_capita",
    "energy_per_gdp",
    "electricity_generation",
    "per_capita_electricity",
    "electricity_demand",
    "electricity_demand_per_capita",
    "electricity_share_energy",
    "net_elec_imports",
    "net_elec_imports_share_demand",
    "greenhouse_gas_emissions",
    "carbon_intensity_elec",
    "fossil_fuel_consumption",
    "renewables_consumption",
    "nuclear_consumption",
    "low_carbon_consumption",
    "fossil_share_energy",
    "renewables_share_energy",
    "nuclear_share_energy",
    "low_carbon_share_energy",
    "coal_share_energy",
    "oil_share_energy",
    "gas_share_energy",
    "fossil_electricity",
    "renewables_electricity",
    "nuclear_electricity",
    "low_carbon_electricity",
    "coal_electricity",
    "gas_electricity",
    "oil_electricity",
    "hydro_electricity",
    "wind_electricity",
    "solar_electricity",
    "biofuel_electricity",
    "other_renewable_electricity",
    "fossil_share_elec",
    "renewables_share_elec",
    "nuclear_share_elec",
    "low_carbon_share_elec",
    "coal_share_elec",
    "gas_share_elec",
    "oil_share_elec",
    "hydro_share_elec",
    "wind_share_elec",
    "solar_share_elec",
    "biofuel_share_elec",
    "other_renewables_share_elec",
]

WORLD_SERIES = {
    "population",
    "gdp",
    "primary_energy_consumption",
    "electricity_generation",
    "greenhouse_gas_emissions",
    "carbon_intensity_elec",
    "fossil_fuel_consumption",
    "renewables_consumption",
    "nuclear_consumption",
    "low_carbon_consumption",
    "fossil_share_energy",
    "renewables_share_energy",
    "nuclear_share_energy",
    "low_carbon_share_energy",
    "coal_share_energy",
    "oil_share_energy",
    "gas_share_energy",
    "fossil_electricity",
    "renewables_electricity",
    "nuclear_electricity",
    "low_carbon_electricity",
    "coal_electricity",
    "gas_electricity",
    "oil_electricity",
    "hydro_electricity",
    "wind_electricity",
    "solar_electricity",
    "biofuel_electricity",
    "other_renewable_electricity",
    "fossil_share_elec",
    "renewables_share_elec",
    "nuclear_share_elec",
    "low_carbon_share_elec",
    "coal_share_elec",
    "gas_share_elec",
    "oil_share_elec",
    "hydro_share_elec",
    "wind_share_elec",
    "solar_share_elec",
    "biofuel_share_elec",
    "other_renewables_share_elec",
}

HISTORICAL_ENTITIES = {
    "USSR",
    "Czechoslovakia",
    "East Germany",
    "West Germany",
    "Serbia and Montenegro",
}

METRIC_META = {
    "primary_energy_consumption": {"label": "Primary energy", "unit": "TWh", "section": "energy"},
    "electricity_generation": {"label": "Electricity generation", "unit": "TWh", "section": "electricity"},
    "greenhouse_gas_emissions": {"label": "Greenhouse gas emissions", "unit": "MtCO2e", "section": "environment"},
    "carbon_intensity_elec": {"label": "Electricity carbon intensity", "unit": "gCO2/kWh", "section": "environment"},
    "energy_per_capita": {"label": "Energy per capita", "unit": "kWh/person", "section": "energy"},
    "per_capita_electricity": {"label": "Electricity per capita", "unit": "kWh/person", "section": "electricity"},
    "fossil_share_energy": {"label": "Fossil share in energy", "unit": "%", "section": "energy"},
    "low_carbon_share_energy": {"label": "Low-carbon share in energy", "unit": "%", "section": "energy"},
    "renewables_share_elec": {"label": "Renewables share in electricity", "unit": "%", "section": "electricity"},
    "low_carbon_share_elec": {"label": "Low-carbon share in electricity", "unit": "%", "section": "electricity"},
    "fossil_fuel_consumption": {"label": "Fossil fuel consumption", "unit": "TWh", "section": "energy"},
    "renewables_consumption": {"label": "Renewables consumption", "unit": "TWh", "section": "energy"},
    "nuclear_consumption": {"label": "Nuclear consumption", "unit": "TWh", "section": "energy"},
    "gdp": {"label": "GDP", "unit": "USD", "section": "economy"},
    "population": {"label": "Population", "unit": "people", "section": "demography"},
}


def parse_number(value):
    if value == "":
        return None
    return round(float(value), 6)


def entity_type(row):
    country = row["country"]
    if country in HISTORICAL_ENTITIES:
        return "historical"
    if row["iso_code"]:
        return "country"
    return "aggregate"


def compress_row(row, fields):
    compressed = {"year": int(row["year"])}
    for field in fields:
        value = parse_number(row.get(field, ""))
        if value is not None:
            compressed[field] = value
    return compressed


def sort_by_year(items):
    return sorted(items, key=lambda item: item["year"])


def latest_non_null(rows, field):
    for row in reversed(rows):
        if field in row:
            return {"year": row["year"], "value": row[field]}
    return None


def main():
    with SOURCE.open(newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        rows = list(reader)

    rows_by_country = defaultdict(list)
    years = set()
    counts_by_metric = Counter()

    for row in rows:
        years.add(int(row["year"]))
        rows_by_country[row["country"]].append(row)
        for metric in SELECTED_METRICS:
            if row.get(metric, "") != "":
                counts_by_metric[metric] += 1

    entities = []
    countries = []
    world_series = []

    for country, items in rows_by_country.items():
        items_sorted = sorted(items, key=lambda item: int(item["year"]))
        sample = items_sorted[0]
        etype = entity_type(sample)
        first_year = int(items_sorted[0]["year"])
        last_year = int(items_sorted[-1]["year"])
        entity = {
            "country": country,
            "iso_code": sample["iso_code"] or None,
            "entity_type": etype,
            "first_year": first_year,
            "last_year": last_year,
            "row_count": len(items_sorted),
        }
        entities.append(entity)

        if country == "World":
            world_series = [compress_row(item, WORLD_SERIES) for item in items_sorted]
        elif etype == "country":
            annual = [compress_row(item, SELECTED_METRICS) for item in items_sorted]
            countries.append(
                {
                    **entity,
                    "annual": annual,
                    "latest": {
                        metric: latest_non_null(annual, metric)
                        for metric in METRIC_META
                    },
                }
            )

    entities.sort(key=lambda item: (item["entity_type"], item["country"]))
    countries.sort(key=lambda item: item["country"])
    world_series = sort_by_year(world_series)

    latest_available = {}
    for metric in SELECTED_METRICS:
        metric_years = [int(row["year"]) for row in rows if row.get(metric, "") != ""]
        if metric_years:
            latest_available[metric] = max(metric_years)

    output = {
        "metadata": {
            "source_file": str(SOURCE.relative_to(ROOT)),
            "generated_file": str(TARGET.relative_to(ROOT)),
            "row_count": len(rows),
            "column_count": len(rows[0].keys()) if rows else 0,
            "entity_count": len(rows_by_country),
            "country_count": sum(1 for item in entities if item["entity_type"] == "country"),
            "aggregate_count": sum(1 for item in entities if item["entity_type"] == "aggregate"),
            "historical_count": sum(1 for item in entities if item["entity_type"] == "historical"),
            "year_min": min(years),
            "year_max": max(years),
            "latest_available_by_metric": latest_available,
            "metric_non_null_rows": dict(counts_by_metric),
            "metric_meta": METRIC_META,
            "notes": [
                "2025 is partial and strongest for electricity and emissions.",
                "GDP stops at 2022 in this extract.",
                "Country-level views only include rows with ISO codes.",
            ],
        },
        "entities": entities,
        "world": world_series,
        "countries": countries,
        "years": sorted(years),
    }

    TARGET.write_text(json.dumps(output, separators=(",", ":"), ensure_ascii=True), encoding="utf-8")
    print(f"Wrote {TARGET}")


if __name__ == "__main__":
    main()
