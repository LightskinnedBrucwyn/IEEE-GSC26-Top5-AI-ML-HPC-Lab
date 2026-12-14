![FRESCO Early Job Failure Prediction Challenge — Team 191, Pasquale Mesagna and Treyvon Matthews](challenge-3-cover-lightgbm.png)

# AI/ML HPC Lab

An independent project by **Treyvon Matthews**, **Team Lead** for Team 191, a **Top 5 finalist** in the 2026 IEEE Computer Society Global Student Challenge.

## [Launch the interactive 3D lab](https://lightskinnedbrucwyn.github.io/IEEE-GSC26-Top5-AI-ML-HPC-Lab/)

Open the lab in your browser and choose **Start incident** to see N-05 go offline. Select **Explain this score** to inspect the model’s prediction. No installation or account required.

**[Download the offline 3D demo](https://github.com/LightskinnedBrucwyn/IEEE-GSC26-Top5-AI-ML-HPC-Lab/raw/refs/heads/main/index.html)** · [Python experiment](lab.py) · [Replay logic](incident.js) · [Tests](test_lab.py)

For offline use, save the HTML file and open it in a WebGL 2 browser.

![HPC Systems Lab V4 showing the simulated outage on rack N-05](preview.png)

## What the lab tests

Can missing telemetry help rank jobs by failure risk? This independent teaching project compares two LightGBM classifiers under two simulated conditions. It uses no competition files, team implementation, trained weights or external APIs. The motivating question comes from Treyvon Matthews’s work with Pasquale Mesagna on Team 191. The simulation and dashboard were built with AI assistance.

## Start an incident

Open index.html and choose Start incident. The default cut opens at minute 21. N-05 fails at minute 24, 1.2 seconds after clicking at 1×. For the full 24-second replay, choose Normal and then Resume. The scrubber covers the entire hour. See SIGNATURE.md for the visual and interaction guide. Jump to Spillover to see N-05 offline and the two stages of workload redistribution. Select N-04, then N-06. The line above the scrubber tracks the selected rack’s expanded score. The dim part previews the rest of the script. The horizontal dashed line is 0.5. Click Explain this score to see local TreeSHAP contributions in log-odds. Use Focus rack and Open sled to inspect a stylized dual-processor tray. Reset in the replay controls returns to your saved sandbox. Reset view changes the camera only.

The timeline is scripted in incident.js. Each minute is an independent synthetic summary of a rolling one-hour window. N-05 freezes its last stressed snapshot from minute 24 through 47. Red denotes the scripted outage. Paths illustrate redistribution, not measured traffic. No model controls the incident or predicts its onset. Switching the experiment changes scores and explanations but keeps the events identical. Local contributions and their intercept are computed during training and verified against every expanded-model output in both settings. No production telemetry, competition files or remote services are required.

## Explore the 3D cluster

Open index.html locally in a modern WebGL 2 browser. All assets and model outputs are embedded. Select a rack or its numbered button, drag to orbit, scroll to zoom, or use Focus rack for an isolated view. Orbit toggles automatic rotation. Reset view resets the camera. Restore values restores the selected job. Without WebGL use the numbered selector and model evaluation tab.

Each rack is one synthetic scenario. Cyan means the expanded score is below 0.5 and amber means it is at least 0.5. This cutoff is a visual cue only. Start on N-05. Move missing readings to zero and compare the two scores. Switch to random gaps and open Model evaluation to see why a seemingly useful feature may fail to generalize. The sample strip illustrates a count, not a recorded timeline. The browser looks up 2,916 combinations per model. No data leaves the browser.

## Frontend

The Three.js scene is in app.js. Layout and styles live in shell.html. With Node.js 24, run `npm ci && npm run build` to rebundle the interface into template.html before running lab.py. The prebuilt template is included so that Python and Docker builds work without Node. Three.js license text is included in the bundle and THREE-LICENSE.txt.

## Rebuild and serve

Run `docker compose up --build` in this directory. Open http://127.0.0.1:8000 and stop with Ctrl+C. The container builds the models and serves only the generated page. Use `docker compose down` to remove it.

Alternatively use Python 3.12 on Linux with libgomp installed.

```bash
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m unittest -v
.venv/bin/python lab.py
```

Open the regenerated index.html. The workflow under .github runs a container build and HTTP smoke check on push or pull request. For static hosting only index.html is needed.

## Experiment

The generator writes a temporary Parquet file with 6,000 jobs starting an hour apart. DuckDB aggregates samples through minute 60 and excludes a deliberately late reading. At least four readings remain per job. Outcomes are assumed known after two hours. Each run trains two classifiers on the first 4,498 jobs, leaves two jobs unused and ranks the last 1,500. Both use mean CPU and memory. The expanded model also receives the number of missing readings.

The simulation fixes seed 191 and identical telemetry across conditions. In the linked case the outcome log odds rise by 0.49 per missing sample, holding latent CPU and memory constant. The control replaces this term with an independent random count drawn from the same distribution. Outcomes therefore change between conditions. Compare models within each condition.

| Synthetic condition | Failure rate | Baseline AP | Expanded AP |
|---|---:|---:|---:|
| Linked | 13.80% | 0.3323 | 0.5681 |
| Random | 12.87% | 0.3357 | 0.3317 |

AP is average precision from scikit-learn across all thresholds. The chart shows a subset for display. The linked improvement is expected by construction. The small control difference is not evidence of harm. One seed cannot quantify uncertainty. The simulator excludes complete telemetry loss, production drift and scheduler effects. Scores are uncalibrated. This experiment does not reproduce an IEEE result or demonstrate deployment readiness.
