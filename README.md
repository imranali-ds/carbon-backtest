# Carbon Backtest

Can a recent growth estimate improve a seasonal forecast of monthly atmospheric CO₂ at Mauna Loa? Choose a test year and reveal its observations in the [interactive backtest](https://imran-data-studio.warmessay64.chatgpt.site/carbon-backtest/index.html).

## Dataset

The bundled public-domain weekly series covers March 1958 through December 2001 at Mauna Loa, Hawaii. The two fields are week date (YYYYMMDD) and atmospheric CO₂ concentration (parts per million). Monthly targets average the available weekly readings whose dates fall in each calendar month. Blank weekly readings are omitted. This aggregation can give partially observed months unequal coverage.

[Source data, statsmodels v0.14.4](https://github.com/statsmodels/statsmodels/blob/v0.14.4/statsmodels/datasets/co2/co2.csv) · [Dataset documentation, original attribution and public-domain status](https://www.statsmodels.org/stable/datasets/generated/co2.html).

## Experiment

Each December from 1991 through 2000, forecast the following twelve months. Both methods use only observations dated before the forecast year. The seasonal baseline copies the same month one year earlier. The adjusted forecast adds the change in annual mean concentration between the last complete year and the year five years earlier, divided by five. Both annual means give each month equal weight. Forecasts stay fixed throughout each test year. Earlier test years enter the historical record at later forecast origins.

## Finding

Across 120 held-out months the baseline mean absolute error was 1.5303 ppm and the adjusted error was 0.7365 ppm, a reduction of 51.9%. The adjustment improved eight of ten years. This supports retaining the growth adjustment as a benchmark in similar historical evaluations. The series ends in 2001 and represents one station. Irregular coverage and changes in growth rate limit generalization. These forecasts are retrospective and provide no uncertainty intervals.

## Reproduce

With Python 3, run the following from the project directory. All data are bundled and the analysis uses the standard library.

```sh
python3 backtest.py
python3 -m http.server 8000
```

Open http://localhost:8000. The script regenerates results.json, including all forecasts, observations and aggregate errors. Each target month has equal weight in the evaluation.
