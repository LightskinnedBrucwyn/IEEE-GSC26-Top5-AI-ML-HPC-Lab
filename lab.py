"""Independent teaching experiment. All inputs are generated locally."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory

import duckdb
import lightgbm as lgb
import numpy as np
import pyarrow as pa
import pyarrow.parquet as pq
from sklearn.metrics import average_precision_score, precision_recall_curve

ROOT = Path(__file__).resolve().parent
N = 6000
SEED = 191
CUT = 4500
WINDOW = 12


def simulate(path, linked):
    """Jobs start hourly. Sample every five minutes. Outcomes mature at 2h."""
    rng = np.random.default_rng(SEED)
    cpu, ram = rng.integers(2, 20, (2, N)) * 5
    gaps = rng.integers(0, 9, N)
    unrelated = rng.integers(0, 9, N)
    # Switch only the link between recorded gaps and the outcome.
    driver = gaps if linked else unrelated
    z = -3.1 + .032 * (cpu - 50) + .045 * (ram - 50) + .49 * (driver - 4)
    labels = (rng.random(N) < 1 / (1 + np.exp(-z))).astype(int)
    # A 13th sample is always present but outside the feature window.
    ticks = np.arange(1, WINDOW + 2)
    mask = rng.random((N, WINDOW)).argsort(axis=1) >= gaps[:, None]
    mask = np.column_stack([mask, np.ones(N, bool)])
    rows, col = np.where(mask)
    def sensor(base):
        return np.clip(base[rows] + rng.normal(0, 6, len(rows)), 0, 100)
    pq.write_table(pa.table(dict(job=rows, minute=5*ticks[col],
                                 cpu=sensor(cpu), ram=sensor(ram))), path)
    return labels, gaps


def aggregate(path):
    with duckdb.connect() as db:
        return db.execute("""
          SELECT job, avg(cpu), avg(ram), 12 - count(distinct minute)
          FROM read_parquet(?) WHERE minute BETWEEN 5 AND 60
          GROUP BY job ORDER BY job
        """, [str(path)]).fetchnumpy()


def experiment(path, linked):
    y, gaps = simulate(path, linked)
    ids, cpu, ram, missing = aggregate(path).values()
    np.testing.assert_array_equal(ids, np.arange(N))
    np.testing.assert_array_equal(missing, gaps)
    X = np.column_stack([cpu, ram, missing])
    test = slice(CUT, N)
    result = dict(rate=y[test].mean(), models=[])
    # Same order as browser controls, last index varies fastest.
    grid = np.array([[c, r, g] for c in range(10, 100, 5)
                     for r in range(10, 100, 5) for g in range(9)])
    for k in (2, 3):
        train = lgb.Dataset(X[:CUT-2, :k], label=y[:CUT-2],
                            feature_name=['CPU', 'Memory', 'Missing samples'][:k])
        model = lgb.train(dict(objective='binary', num_leaves=8, min_data_in_leaf=65,
                               learning_rate=.07, seed=SEED, num_threads=1,
                               force_col_wise=True, verbosity=-1), train, num_boost_round=65)
        scores = model.predict(X[test, :k], num_threads=1)
        p, r, _ = precision_recall_curve(y[test], scores)
        idx = np.linspace(0, len(p)-1, 250).astype(int)
        gain = model.feature_importance(importance_type='gain')
        effects = model.predict(grid[:, :k], pred_contrib=True, num_threads=1)
        predictions = model.predict(grid[:, :k], num_threads=1)
        np.testing.assert_allclose(1 / (1 + np.exp(-effects.sum(axis=1))), predictions)
        result['models'].append(dict(ap=average_precision_score(y[test], scores),
            curve=np.column_stack([r[idx], p[idx]]).round(4).tolist(),
            gain=(gain/gain.sum()).round(4).tolist(),
            effects=effects.round(6).tolist() if k == 3 else [],
            grid=predictions.round(5).tolist()))
    return result


def build():
    with TemporaryDirectory() as temp:
        data = [experiment(Path(temp)/'events.parquet', flag) for flag in (True, False)]
    page = (ROOT/'template.html').read_text().replace('__RESULTS__', json.dumps(data, allow_nan=False))
    (ROOT/'index.html').write_text(page)
    for item in data:
        print('Prevalence, baseline AP, expanded AP', [round(float(x), 4) for x in
              [item['rate'], *[m['ap'] for m in item['models']]]])


if __name__ == '__main__':
    build()
