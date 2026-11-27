"""Rebuild forecasts using only information available at each December cutoff."""
import csv
import json
from collections import defaultdict
from pathlib import Path
from statistics import mean

ROOT = Path(__file__).parent
weeks = defaultdict(list)
with (ROOT / "co2.csv").open() as source:
    for row in csv.DictReader(source):
        if row["co2"]:
            key = (int(row["date"][:4]), int(row["date"][4:6]))
            weeks[key].append(float(row["co2"]))
monthly = {key: mean(obs) for key, obs in weeks.items()}

def forecast(history, year):
    """Next 12 months: last year's cycle plus mean annual growth over five years."""
    growth = mean(history[year-1, m] - history[year-6, m] for m in range(1, 13)) / 5
    return [(history[year-1, m], history[year-1, m] + growth) for m in range(1, 13)]

rows = []
for year in range(1992, 2002):
    past = {key: value for key, value in monthly.items() if key[0] < year}
    predictions = forecast(past, year)
    for month, (baseline, model) in enumerate(predictions, 1):
        rows.append(dict(year=year, month=month, observed=monthly[year, month],
                         baseline=baseline, model=model))
assert len({(r["year"], r["month"]) for r in rows}) == 120
def mae(sample, model):
    return mean(abs(row["observed"] - row[model]) for row in sample)

scores = {key: mae(rows, key) for key in ["model", "baseline"]}
wins = sum(mae(batch, "model") < mae(batch, "baseline")
           for year in range(1992, 2002) if (batch := [r for r in rows if r["year"] == year]))
print(scores, "years improved:", wins)
(ROOT / "results.json").write_text(json.dumps(dict(scores=scores, wins=wins, rows=rows), indent=2)+"\n")
