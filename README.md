# AI/ML HPC Failure Prediction Simulator

**Treyvon Matthews** · Team Lead, Team 191 · [IEEE Computer Society Global Student Challenge 2026 — Top 5 Finalist](https://www.computer.org/publications/tech-news/events/global-student-challenge-2026)

Can missing telemetry help a machine learning model predict computational workload failures?

Inspired by my research in Challenge 3 of the 2026 IEEE Computer Society Global Student Challenge, I developed this interactive 3D simulator to demonstrate how machine learning, telemetry analysis, and behavioral pattern recognition can be applied to high-performance computing environments.

Using independently generated synthetic data, the simulator explores how missing information itself can become a meaningful predictive signal.

The outage and workload redistribution are scripted. The browser displays precomputed LightGBM scores and TreeSHAP explanations for synthetic workloads. You can reproduce the results with the [Python experiment](lab.py).

## [Launch the interactive 3D simulator](https://lightskinnedbrucwyn.github.io/IEEE-GSC26-Top5-AI-ML-HPC-Lab/)

1. Choose **Start incident**, then **Spillover** to pause at minute 36.
2. Select **N-04** and open **Explain this score**.
3. Switch from **Gaps carry signal** to **Random gaps**. The rack and incident stay the same while the model changes.

At this snapshot the expanded score changes from 0.844 to 0.491. Open **Model evaluation** to compare average precision across all 1,500 held-out jobs. In this simulation, adding missing readings raised AP from 0.3323 to 0.5681 when gaps carried signal. With random gaps, AP went from 0.3357 to 0.3317.

**[Download the offline 3D demo](https://github.com/LightskinnedBrucwyn/IEEE-GSC26-Top5-AI-ML-HPC-Lab/raw/refs/heads/main/index.html)** · [Python experiment](lab.py) · [Replay logic](incident.js) · [Tests](test_lab.py)

For offline use, save the HTML file and open it in a WebGL 2 browser.

![HPC Systems Lab V4 showing the simulated outage on rack N-05](preview.png)

<details>
<summary><strong>The Psychology of Machines — My Engineering Methodology</strong></summary>

### Why I chose Challenge 3

As Team 191’s Team Lead, I coordinated our work and documentation across all three challenges. I chose to focus on Challenge 3 because machine learning intimidated me the most. That also made it my biggest opportunity to learn.

We wanted to know whether we could predict which individual computing jobs were likely to fail across three high-performance computing (HPC) clusters — Stampede, Anvil and Conte.

### What was at stake?

Imagine a research team running a climate simulation on a supercomputer. If the job fails just before it finishes, the team could lose days of computing time. Other researchers may have spent those same days waiting for access.

An early warning could help operators decide which jobs to investigate first. Our experiment measured how well we could rank jobs by risk. It did not establish how much time an operator would have to intervene.

### My approach

When our initial results fell short, I returned to the scientific method. I wrote down my assumptions, formed hypotheses and tested one change at a time. I rediscovered what first drew me to engineering — the chance to uncover relationships I might otherwise overlook.

I approached the problem like a behavioral investigation. I compared the way each cluster used resources and reported measurements. Which patterns appeared across all three? Which were normal on one cluster but unusual on another?

I call it *psychology for machines.*

**What is the system telling us? How is it behaving? What isn't it telling us? Could the absence of information itself become a meaningful predictor?**

### Looking beyond the measurements

Telemetry is the stream of measurements a system reports about itself. Consider two hypothetical jobs scheduled to report every five minutes for an hour.

| Measurement | Job A | Job B |
|---|---:|---:|
| Average CPU use across recorded samples | 75% | 75% |
| Average memory use across recorded samples | 80% | 80% |
| Expected readings | 12 | 12 |
| Readings received | 12 | 5 |
| Missing readings | 0 | 7 |
| Telemetry coverage | 100% | 41.7% |

The averages look identical. But for Job B, we only saw five of the twelve readings we expected. Dividing five by twelve gives us 41.7% coverage. We don't know what happened during the gaps.

Was the job struggling? Did the monitoring system miss a sample? Was this routine for that cluster? I wanted to know whether similar gaps appeared more often in jobs that later failed.

Across millions of jobs, I examined how often measurements arrived, the longest gaps between them, the share of expected readings received and the time since the last observation.

### What I discovered

In our competition validation experiments, adding information about telemetry coverage helped the models rank failing jobs more accurately on both Stampede and Anvil. The additional memory-pressure features I tested had a negative overall effect on validation performance, so I left them out.

A hypothesis can make sense and still fall short when you test it. Learning which ideas to set aside became just as valuable to me as finding the ones that worked.

### Bringing the research to life

I built this interactive lab so you can try the idea yourself. The lab lets you compare two scenarios. In one, the simulator deliberately links gaps to failure. In the other, gaps are random. Watch how the model responds to the same job, then check whether the pattern holds across 1,500 jobs it never trained on.

*Sometimes, understanding a system requires examining both what it communicates and what it leaves unsaid.*

</details>

## Research background

Treyvon Matthews served as **Team Lead** for Team 191. IEEE lists Pasquale Mesagna and Treyvon Matthews among the [five finalist teams in the 2026 IEEE Computer Society Global Student Challenge](https://www.computer.org/publications/tech-news/events/global-student-challenge-2026).

The cover below belongs to the team's Challenge 3 report. This separate lab was built with AI assistance and uses its own simulation and models. It contains no competition data or submission code.

![FRESCO Early Job Failure Prediction Challenge — Team 191, Pasquale Mesagna and Treyvon Matthews](challenge-3-cover-lightgbm.png)

## Technical architecture

| Stage | What happens |
|---|---|
| Generate | Python creates synthetic jobs and saves telemetry in Parquet files. |
| Summarize | DuckDB turns the first hour of readings into one row per job. |
| Compare | LightGBM trains a baseline model and a second model that also sees missing readings. |
| Explain | TreeSHAP breaks each score down into contributions from individual inputs. |
| Explore | Three.js displays the cluster and the browser looks up precomputed results. |

### Start an incident

Open index.html and choose Start incident. The default cut opens at minute 21. N-05 fails at minute 24, 1.2 seconds after clicking at 1×. For the full 24-second replay, choose Normal and then Resume. The scrubber covers the entire hour. See SIGNATURE.md for the visual and interaction guide. Jump to Spillover to see N-05 offline and the two stages of workload redistribution. Select N-04, then N-06. The line above the scrubber tracks the selected rack’s expanded score. The dim part previews the rest of the script. The horizontal dashed line is 0.5. Click Explain this score to see local TreeSHAP contributions in log-odds. Use Focus rack and Open sled to inspect a stylized dual-processor tray. Reset in the replay controls returns to your saved sandbox. Reset view changes the camera only.

The timeline is scripted in incident.js. Each minute is an independent synthetic summary of a rolling one-hour window. N-05 holds its minute 23 readings from minute 24 through 47. Red denotes the scripted outage. Paths illustrate redistribution, not measured traffic. No model controls the incident or predicts its onset. Switching the experiment changes scores and explanations but keeps the events identical. Local contributions and their intercept are computed during training and verified against every expanded-model output in both settings. No production telemetry, competition files or remote services are required.

### Explore the 3D cluster

Open index.html locally in a modern WebGL 2 browser. All assets and model outputs are embedded. Select a rack or its numbered button, drag to orbit, scroll to zoom, or use Focus rack for an isolated view. Orbit toggles automatic rotation. Reset view resets the camera. Restore values restores the selected job. Without WebGL use the numbered selector and model evaluation tab.

Each rack is one synthetic scenario. Cyan means the expanded score is below 0.5 and amber means it is at least 0.5. This cutoff is a visual cue only. Start on N-05. Move missing readings to zero and compare the two scores. Switch to random gaps and open Model evaluation to see why a seemingly useful feature may fail to generalize. The sample strip illustrates a count, not a recorded timeline. The browser looks up 2,916 combinations per model. No data leaves the browser.

### Frontend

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
