# Treyvon Matthews | Engineering portfolio design signature

Use this pattern for interactive systems projects. The HPC Systems Lab V4 is the reference implementation.

## Show the event first

Open on a system the visitor can manipulate. Give the primary action a concrete label like “Start incident.” Show a meaningful change within two seconds of that click. Leave enough time afterward to inspect the consequences.

In V4 the camera starts on the cluster. Playback enters at minute 21. N-05 goes offline at minute 24, 1.2 seconds later at normal speed. Transfer paths explain where the workload goes. Normal → Resume restores the full timeline. Reset restores the visitor’s original inputs.

## Give the scene a job

- Use a graphite background (#080E15), ice blue controls (#93E5FF), amber for elevated scores (#FFAC62) and red for scripted outages (#FF6867). Pair each color with words or numbers.
- Keep the system in the center, the inspector on the right and time controls below. On phones, place the inspector below playback.
- Make each object selectable. Keep the numbered selector available for keyboard users and browsers without WebGL.
- Move the camera to reveal a detail. Animate a path to show a transfer. Respect reduced motion and avoid decorative motion that competes with the event.

## Make the engineering inspectable

Keep three levels of detail within reach. Show what changed in the scene, explain one result in the inspector, then let the visitor examine validation and limitations. Give each state a pause, replay or reset path.

Label synthetic inputs and scripted events. Keep measured results separate from simulated behavior. In this lab, LightGBM scores snapshots and TreeSHAP explains those scores. The script determines the outage. The offline display holds the last stressed score.

## Release check

Verify the opening timing, full replay, mobile layout, keyboard selection, score explanations and fallback controls. Save a versioned offline demo, source archive and representative screenshot. Keep the previous release intact.
