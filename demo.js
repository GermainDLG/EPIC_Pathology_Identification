const stageIndex = document.querySelector("#stage-index");
const stageContent = document.querySelector("#stage");
const walkthrough = document.querySelector("#walkthrough");
const credits = document.querySelector("#credits");
const announcement = document.querySelector("#announcement");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const recapIndex = demoData.stages.length;
let activeStage = 0;
let roundTimers = [];
let creditOrigin;
let creditScroll;
let states = freshStates();

function freshStates() {
  return [
    { server: false, detail: false },
    { tile: 0, inspected: false, detail: false },
    { phase: 0, running: false, inspector: false, protected: true, detail: false },
    { revealed: false, regions: false, tile: 0, detail: false },
  ];
}

function format(text) {
  return text.replace(/\[SRC(\d+)\]/g, (_, index) =>
    `<a class="source" href="#src${index}" data-source="${index}" aria-label="Source ${index}">[SRC${index}]</a>`);
}

function button(label, action, options = {}) {
  const { css = "", key = action, pressed, disabled = false, value = "" } = options;
  return `<button type="button" class="${css}" data-action="${action}" data-key="${key}" data-value="${value}"${pressed === undefined ? "" : ` aria-pressed="${pressed}"`}${disabled ? ' aria-disabled="true"' : ""}>${label}</button>`;
}

function coord(tile) {
  return `${String.fromCharCode(65 + tile.col)}${tile.row + 1}`;
}

function tilePosition(tile) {
  return `grid-column:${tile.col + 1};grid-row:${tile.row + 1}`;
}

function canvas(kind, tile, description) {
  const crop = tile ? ` data-col="${tile.col}" data-row="${tile.row}"` : "";
  const semantics = description ? `role="img" aria-label="${description}"` : 'aria-hidden="true"';
  return `<canvas data-tissue="${kind}"${crop} width="${tile ? 200 : 600}" height="${tile ? 200 : 400}" ${semantics}></canvas>`;
}

function slide({ kind = "train", overlay = "", grid = true, bag = false } = {}) {
  const description = kind === "train"
    ? "A-01 synthetic pink tissue section with a dense purple region to the right of center"
    : "A-TEST synthetic tissue section with a hooked lower lobe and a dense region near the center";
  return `<div class="glass ${bag ? "bag" : ""}">${canvas(kind, null, description)}
    ${grid ? `<div class="tile-grid">${overlay}</div>` : ""}</div>`;
}

function sites(content) {
  return `<div class="sites">${demoData.hospitals.map((site, index) =>
    `<div class="site"><strong>${site.name}</strong>${content(site, index)}</div>`).join("")}</div>`;
}

function miniSlide(code) {
  return `<span class="mini-slide">${canvas("train")}<span>${code}</span></span>`;
}

function movingTokens(content) {
  return demoData.hospitals.map((site, index) =>
    `<span class="transfer-token" style="--lane:${index}" aria-hidden="true">${content(site)}</span>`).join("");
}

function server(content) {
  return `<div class="server"><strong>Central research server</strong><div>${content}</div></div>`;
}

function diagram(location, content, label = "") {
  return `<div class="diagram"><div class="diagram-header"><span class="location">${location}</span>${label ? `<span>${label}</span>` : ""}</div>${content}</div>`;
}

function inventory(content) {
  return `<p class="inventory"><strong>At the central server</strong> ${content}</p>`;
}

function panel(side, figure, stage) {
  const left = side === 0;
  return `<section class="panel">
    <h3>${left ? "Centralized CNN" : "Federated MIL"}</h3>
    ${figure}
    <p class="explanation">${format(left ? stage.left : stage.right)}</p>
    <div class="callout ${left ? "risk" : "approach"}"><strong>${left ? "Privacy concern" : "Our approach"}</strong>
    <p>${format(left ? stage.risk : stage.approach)}</p></div>
  </section>`;
}

function preparePanel(side, stage, state) {
  const left = side === 0;
  const hospitals = sites((site) => miniSlide(site.slide));
  const initialServer = server(left ? "Waiting for slides and training labels" : "Initial shared model");
  if (state.server) {
    const copies = demoData.hospitals.map((site) => miniSlide(site.slide)).join("");
    const transfer = left ? "↓ Slides and training labels go to the server" : "The hospitals keep their slides and diagnoses";
    return diagram("Central research server", `<div class="map prep-map">
      ${hospitals}<div class="transfer ${left ? "copies" : ""}">${transfer}${left ? movingTokens((site) => `${miniSlide(site.slide)} + label`) : ""}</div>
      ${server(left ? `<div class="server-copies">${copies}<span class="tag">Training labels</span></div>` : "Initial shared model")}
    </div>${inventory(stage.inventories[side])}`, demoData.syntheticCaption);
  }

  const selected = demoData.trainingTiles[0];
  const selection = `<span class="tile-marker" style="${tilePosition(selected)}">${coord(selected)}</span>`;
  const label = left ? "Slide label" : "Bag label";
  return diagram("Hospital A", `<div class="prepare-body">
    <div class="slide-example">
      <div class="slide-and-crop">${slide({ overlay: selection, bag: !left })}
        <div class="inset">${canvas("train", selected, `Magnified tile ${coord(selected)}, crowded purple nuclei`)}<span>Tile ${coord(selected)}</span></div>
      </div>
      <div class="slide-label"><strong>A-01</strong><span class="tag">${label} · Tumor present</span></div>
    </div>
    <div class="map overview-map">${hospitals}${initialServer}</div>
    </div>${inventory(left ? "The server has yet to receive any slides." : stage.inventories[side])}`, demoData.syntheticCaption);
}

function featurePanel(side, stage, state) {
  const left = side === 0;
  const selected = demoData.trainingTiles[state.tile];
  const overlay = demoData.trainingTiles.map((tile, index) =>
    `<button type="button" class="tile-marker tile-choice" style="${tilePosition(tile)}" data-action="feature-tile" data-value="${index}" data-key="feature-${side}-${index}" aria-label="Inspect tile ${coord(tile)} in ${left ? "Centralized CNN" : "Federated MIL"}" aria-pressed="${state.inspected && index === state.tile}">${coord(tile)}</button>`).join("");
  const extraction = state.inspected ? `<div class="feature-strip">
    <div>${canvas("train", selected, `Magnified tile ${coord(selected)}`)}<span>Tile ${coord(selected)}</span></div>
    <div>${canvas("filter", selected, "Example of a convolutional filter picking out cell boundaries")}<span>Filter response</span></div>
    <div class="feature-summary"><strong>Patterns in this tile</strong><span>${selected.feature}</span></div>
  </div><div class="tile-label">${left ? `<span class="tag">Pathologist’s label: ${selected.label}</span>` :
    '<span class="tag">Tile diagnosis unknown. Slide diagnosis: tumor present.</span><span class="bag-note">These features join the other tile features in the A-01 bag.</span>'}</div>` :
    '<p class="diagram-hint">Choose a tile to see the tissue and the features the model picks out.</p>';
  return diagram(left ? "Central research server" : "Hospital A", `<div class="features-body">
    <div class="feature-slide">${slide({ overlay, bag: !left })}<div class="slide-label"><strong>A-01</strong> ${left ? "Tiles" : "Bag of tiles"}</div></div>
    <div class="extraction">${extraction}</div>
    </div>${inventory(stage.inventories[side])}`, demoData.syntheticCaption);
}

function signed(number) {
  return number >= 0 ? `+${number}` : String(number);
}

function weightedChange() {
  const { hospitals } = demoData;
  const total = hospitals.reduce((sum, site) => sum + site.units, 0);
  return hospitals.reduce((sum, site) => sum + site.change * site.units, 0) / total;
}

function trainPanel(side, stage, state) {
  const { phase, protected: protectedView } = state;
  const left = side === 0;
  const { initial, protectedInventory, comparisonInventory } = stage;
  const { protectedChange } = demoData;
  if (left) {
    const flow = ["Labeled tiles ready", "Labeled tiles go into the CNN", "Low tumor score. Pathologist’s label: tumor present.", "Training changes weight w to w′", "Updated CNN weight: w′"];
    return diagram("Central research server", `<div class="map training-map">
      ${sites((site) => miniSlide(site.slide))}
      <div class="transfer">↓ Slides and annotations for training
        ${state.running && phase === 1 ? '<span class="transfer-token" style="--lane:0" aria-hidden="true">Batch of labeled tiles</span>' : ""}
      </div>
      ${server(`<div class="server-copies">${demoData.hospitals.map((site) => miniSlide(site.slide)).join("")}<span class="model-token ${phase === 2 ? "mismatch" : ""}">${flow[phase]}</span></div>`)}
      <p class="step-line">${stage.leftSteps[phase]}</p>
    </div>${inventory(phase === 4 ? "Pooled slides, pathologists’ annotations and the updated CNN." : initial[0])}`);
  }

  const transfer = ["Ready for a round of training", "↑ Copies of the current model go to the hospitals", "Hospitals compare their predictions with the slide diagnoses",
    protectedView ? "↓ Hospitals send updates through secure aggregation" : "↓ Hospitals send their individual model updates", "↑ The updated model goes back to the hospitals"];
  const model = phase < 4 ? "Initial global model" : protectedView
    ? `Global model. Combined update: ${signed(protectedChange)} (example)`
    : `Global model. Weighted average: ${signed(weightedChange())}`;
  return diagram("Hospitals A, B and C", `<div class="map training-map">
    ${sites((site) => `${miniSlide(site.slide)}${phase > 0 ? `<span class="local-model">${phase === 1 ? "Model copy" : phase === 4 ? "Revised model" : "Local update"}${phase === 2 ? ` [${signed(site.change)}]` : ""}</span>` : ""}`)}
    <div class="transfer" data-phase="${phase}">${transfer[phase]}
      ${state.running && [1, 3, 4].includes(phase) ? movingTokens((site) => phase === 3 ?
        (protectedView ? "[Protected]" : `[${signed(site.change)}]`) : "Model copy") : ""}
    </div>
    ${server(`<span class="model-token">${model}</span>`)}
    <p class="step-line">${stage.rightSteps[phase]}</p>
  </div>${inventory(phase === 4 ? (protectedView ? protectedInventory : comparisonInventory) : initial[1])}`);
}

function visibilityTray(state) {
  const hasRun = state.phase === 4;
  const { protectedChange, hospitals } = demoData;
  const contributions = hospitals.map((site) =>
    `<span class="vector"><strong>${site.name}</strong><span>[${signed(site.change)}] · ${site.units} ${site.units === 1 ? "unit" : "units"}</span></span>`).join("");
  const title = "What can the server read?";
  return `<section class="inspector" aria-label="${title}"><h3>${title}</h3>
    <div class="compare tray-compare">
    <div><h4>Centralized CNN</h4><p>The server has the CNN, the slides and the pathologists’ tile annotations.</p></div>
    <div><h4>Federated MIL</h4>
      <div class="segmented" role="group" aria-label="How the server receives hospital updates">
        ${button("With safeguards", "safeguards", { pressed: state.protected, key: "protected", value: "true" })}
        ${button("Federation alone", "safeguards", { pressed: !state.protected, key: "unprotected", value: "false" })}
      </div>
      <p>The server has the global model and knows which hospitals took part. Each hospital keeps its own slides.</p>
      ${!hasRun ? "<p>Run a round to see the update the server receives.</p>" : state.protected ?
        `<p><strong>Combined update with safeguards: ${signed(protectedChange)} (example)</strong></p>` :
        `<div class="vectors">${contributions}</div><p><strong>Weighted average of hospital updates: ${signed(weightedChange())}</strong></p>`}
      <p>${format(state.protected ? "Secure aggregation lets the server read only the combined update. Differential privacy can limit how much one patient’s data affects it. [SRC5] [SRC6]" : "The server can read each hospital’s update. Slides, diagnoses and tile features still stay at the hospitals. [SRC3] [SRC4]")}</p>
    </div></div>
  </section>`;
}

function scoresFor(side) {
  return side === 0 ? demoData.testTiles : [...demoData.testTiles].sort((a, b) => b.score - a.score).slice(0, demoData.topCount);
}

function resultPanel(side, stage, state) {
  const left = side === 0;
  const top = scoresFor(1);
  const tiles = scoresFor(side);
  const score = tiles.reduce((sum, tile) => sum + tile.score, 0) / tiles.length;
  const overlay = state.revealed ? demoData.testTiles.map((tile) => {
    const rank = top.indexOf(tile);
    const reviewed = !left && state.regions && rank >= 0;
    const css = `result-tile ${left ? "heat" : ""} ${!left && rank >= 0 ? "top-tile" : ""} ${reviewed ? "reviewed" : ""}`;
    const style = `${tilePosition(tile)};--score:${tile.score}`;
    return rank >= 0 ?
      `<button type="button" class="${css}" style="${style}" data-action="result-tile" data-value="${rank}" data-key="result-${side}-${rank}" aria-pressed="${state.tile === rank}" aria-label="Tile ${coord(tile)}, score ${tile.score.toFixed(2)}">${tile.score.toFixed(2)}</button>` :
      `<span class="${css}" style="${style}" aria-label="Tile ${coord(tile)}, score ${tile.score.toFixed(2)}">${tile.score.toFixed(2)}</span>`;
  }).join("") : "";
  const formula = tiles.map((tile) => tile.score.toFixed(2)).join(" + ");
  const summary = state.revealed ? `<div class="score-box">
    <span>${left ? "Average of all six tile scores" : `Average of the top ${demoData.topCount} tile scores`}</span>
    <strong class="score-number">${score.toFixed(2)}</strong>
    <span class="formula">(${formula}) ÷ ${tiles.length}</span>
    <strong>${score >= demoData.threshold ? "Flag for tumor review" : "Below the cutoff for review"}</strong>
    <span>Review cutoff: ${demoData.threshold.toFixed(2)} · Selected tile: ${coord(top[state.tile])}</span>
  </div>` : '<p class="diagram-hint">The trained model will score this slide, which was set aside during training.</p>';
  const centralInventory = left && state.revealed ? "Trained CNN, test slide, heatmap and review result." : stage.inventories[side];
  return diagram(left ? "Central research server" : "Hospital A", `<div class="result-body">
    <div class="result-slide">${slide({ kind: "test", overlay })}<div class="slide-label"><strong>A-TEST</strong> ${demoData.syntheticCaption}</div></div>
    ${summary}
  </div>${inventory(centralInventory)}`, "Held-out slide with example scores");
}

function optionalDetail(stage, state) {
  const { detail, detailTitle } = stage;
  const { hospitals } = demoData;
  const localFormula = hospitals.map((site) =>
    `<span class="vector"><strong>${site.name} · local view</strong> <span>[${signed(site.change)}] × ${site.units}</span></span>`).join("");
  const formula = `<div class="vectors">${localFormula}</div><p>The server gives more weight to hospitals with more training data. The weighted average here is ${signed(weightedChange())}. With both safeguards in place, the server sees a combined update of ${signed(demoData.protectedChange)}.</p>`;
  return `<details ${state.detail ? "open" : ""}><summary data-key="detail">${detailTitle}</summary>
    ${activeStage === 2 ? formula : ""}<p>${format(detail)}</p></details>`;
}

function nav(actions = "") {
  const next = activeStage === recapIndex - 1 ? "Recap" : "Next";
  return `<nav class="bottom-nav" aria-label="Walkthrough navigation">
    ${button('<span aria-hidden="true">←</span> Back', "back", { disabled: activeStage === 0, css: "secondary" })}
    <div class="action-group">${actions}</div>
    ${activeStage === recapIndex ? button('Credits <span aria-hidden="true">→</span>', "credits", { css: "secondary", key: "recap-credits" }) :
      button(`${next} <span aria-hidden="true">→</span>`, "next", { css: "secondary" })}
  </nav>`;
}

function renderRecap() {
  const { recap, stages } = demoData;
  return `<article class="recap">
    <h2 id="stage-title" tabindex="-1">Recap</h2>
    <div class="compare recap-head">
      <div><h3>Centralized CNN</h3><p>${recap.summaries[0]}</p></div>
      <div><h3>Federated MIL</h3><p>${recap.summaries[1]}</p></div>
    </div>
    <div class="recap-rows">${recap.rows.map(([left, right], index) =>
      `<section class="recap-row"><h4>${button(stages[index].title, "stage", { value: index, key: `recap-${index}`, css: "text-button" })}</h4>
      <div class="compare"><p>${format(left)}</p><p>${format(right)}</p></div></section>`).join("")}</div>
    <p class="policy">${format(recap.policy)}</p>
    ${nav(button("Replay walkthrough", "restart", { css: "primary" }))}
  </article>`;
}

function renderStage() {
  const focusKey = document.activeElement?.dataset.key;
  const focusSource = document.activeElement?.dataset.source;
  const sameSources = () => [...stageContent.querySelectorAll(`[data-source="${focusSource}"]`)];
  const sourcePosition = focusSource ? sameSources().indexOf(document.activeElement) : -1;
  stageIndex.innerHTML = [...demoData.stages.map((stage) => stage.index), "Recap"].map((name, index) =>
    `<button type="button" data-action="stage" data-value="${index}" data-key="stage-${index}" ${index === activeStage ? 'aria-current="step"' : ""}>
      ${index < recapIndex ? `<span class="stage-number">0${index + 1}</span>` : '<span class="stage-number recap-mark" aria-hidden="true">≡</span>'}<span>${name}</span>
    </button>`).join("");

  if (activeStage === recapIndex) {
    stageContent.innerHTML = renderRecap();
  } else {
    const stage = demoData.stages[activeStage];
    const state = states[activeStage];
    const renderPanel = [preparePanel, featurePanel, trainPanel, resultPanel][activeStage];
    const alternate = [state.server, state.inspected, state.phase === 4, state.revealed][activeStage];
    const action = state.running ? "Training this round…" : alternate ? stage.alternate : stage.action;
    let extra = "";
    if (activeStage === 2) extra = button("What can the server read?", "inspector", { css: "secondary", pressed: state.inspector });
    if (activeStage === 3 && state.revealed) extra = button("Show regions for review", "regions", { css: "secondary", pressed: state.regions });
    stageContent.innerHTML = `<article>
      <h2 id="stage-title" tabindex="-1"><span>${activeStage + 1}</span> ${stage.title}</h2>
      <div class="compare main-compare">${[0, 1].map((side) => panel(side, renderPanel(side, stage, state), stage)).join("")}</div>
      ${nav(button(action, "primary", { css: "primary", disabled: state.running }) + extra)}
      ${stage.residual ? `<p class="residual">${format(stage.residual)}</p>` : ""}
      ${activeStage === 2 && state.inspector ? visibilityTray(state) : ""}
      ${optionalDetail(stage, state)}
    </article>`;
    tissue.paint(stageContent);
    const details = stageContent.querySelector("details");
    details.addEventListener("toggle", () => { state.detail = details.open; });
  }
  if (focusKey) document.querySelector(`[data-key="${focusKey}"]`)?.focus({ preventScroll: true });
  if (sourcePosition >= 0) sameSources()[sourcePosition]?.focus({ preventScroll: true });
}

function announce(text) {
  announcement.textContent = text;
}

function cancelRound() {
  pauseRound();
  roundTimers = [];
  const training = states[2];
  if (training.running) {
    training.running = false;
    training.phase = 0;
  }
}

function pauseRound() {
  for (const timer of roundTimers) {
    window.clearTimeout(timer.id);
    timer.remaining = Math.max(timer.due - performance.now(), 0);
  }
}

function startTimer(timer) {
  timer.due = performance.now() + timer.remaining;
  timer.id = window.setTimeout(() => {
    roundTimers = roundTimers.filter((pending) => pending !== timer);
    timer.callback();
  }, timer.remaining);
}

function scheduleRound(callback, remaining) {
  const timer = { callback, remaining };
  roundTimers.push(timer);
  startTimer(timer);
}

function goTo(index) {
  if (index < 0 || index > recapIndex || index === activeStage) return;
  cancelRound();
  activeStage = index;
  renderStage();
  document.querySelector("#stage-title").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function runRound() {
  const state = states[2];
  const stage = demoData.stages[2];
  cancelRound();
  const finish = () => {
    state.phase = 4;
    state.running = false;
    roundTimers = [];
    renderStage();
    announce(`${stage.leftSteps[4]}. ${stage.rightSteps[4]}. ${state.protected ? stage.protectedInventory : stage.comparisonInventory}.`);
  };
  if (reducedMotion.matches) {
    finish();
    return;
  }
  state.running = true;
  state.phase = 1;
  renderStage();
  announce(stage.rightSteps[1]);
  for (const phase of [2, 3]) {
    scheduleRound(() => {
      state.phase = phase;
      renderStage();
      announce(`${stage.leftSteps[phase]}. ${stage.rightSteps[phase]}.`);
    }, demoData.roundMs * (phase - 1) / 4);
  }
  scheduleRound(() => {
    state.phase = 4;
    renderStage();
    announce(stage.rightSteps[4]);
  }, demoData.roundMs * 3 / 4);
  scheduleRound(finish, demoData.roundMs);
}

function showCredits(trigger, source) {
  if (!credits.hidden) return;
  creditOrigin = trigger;
  creditScroll = window.scrollY;
  pauseRound();
  walkthrough.hidden = true;
  credits.hidden = false;
  credits.innerHTML = `<div class="credits-header"><h1 id="credits-title" tabindex="-1">Credits</h1>
    ${button("← Return to demo", "return", { css: "secondary" })}</div>
    <section class="credit-group"><h2>EPIC project drafts</h2>
      <p><strong>Specification Document.</strong> The four stages and the comparison of centralized and federated learning come from this draft. Some passages use its wording directly.</p>
      <p><strong>Policy &amp; Privacy Considerations Writeup.</strong> This draft informs the discussion of who can access health information and the risks of sharing it.</p>
      <p><strong>Demo slides and numbers.</strong> We drew the tissue and chose the example values to show how each approach works.</p>
    </section>
    <section class="credit-group"><h2>Published sources</h2><p>These papers and guidance informed the examples. The links open online.</p>
      <ol class="credit-list">${demoData.sources.map(([author, title, supports, url], index) =>
        `<li id="src${index + 1}" tabindex="-1"><span class="source">[SRC${index + 1}]</span><div><strong>${author}</strong>
        <p>${title}. ${supports}</p><a href="${url}" target="_blank" rel="noopener noreferrer">Open source <span aria-hidden="true">↗</span></a></div></li>`).join("")}</ol>
    </section>`;
  const target = document.getElementById(source ? `src${source}` : "credits-title");
  target.focus();
  target.scrollIntoView({ block: source ? "center" : "start" });
}

function returnToDemo() {
  credits.hidden = true;
  walkthrough.hidden = false;
  for (const timer of roundTimers) startTimer(timer);
  window.scrollTo(0, creditScroll);
  if (creditOrigin.isConnected) {
    creditOrigin.focus({ preventScroll: true });
  } else {
    const { source, key } = creditOrigin.dataset;
    const replacement = source
      ? [...stageContent.querySelectorAll(`[data-source="${source}"]`)][creditOrigin.sourceOccurrence]
      : document.querySelector(`[data-key="${key}"]`);
    (replacement || document.querySelector("#stage-title")).focus({ preventScroll: true });
  }
}

function primaryAction() {
  const state = states[activeStage];
  if (activeStage === 2) {
    runRound();
    return;
  }
  if (activeStage === 0) {
    state.server = !state.server;
    announce(state.server ? demoData.stages[0].inventories.join(" ") : "Both diagrams show slide A-01 at Hospital A.");
  }
  if (activeStage === 1) {
    if (state.inspected) state.tile = (state.tile + 1) % demoData.trainingTiles.length;
    state.inspected = true;
    announce(`Both diagrams show tile ${coord(demoData.trainingTiles[state.tile])}.`);
  }
  if (activeStage === 3) {
    state.revealed = !state.revealed;
    if (!state.revealed) state.regions = false;
    announce(state.revealed ? [0, 1].map((side) => {
      const tiles = scoresFor(side);
      const mean = tiles.reduce((sum, tile) => sum + tile.score, 0) / tiles.length;
      return `${side === 0 ? "Centralized CNN" : "Federated MIL"}: ${mean.toFixed(2)}, ${mean >= demoData.threshold ? "flag for tumor review" : "below review threshold"}.`;
    }).join(" ") : "Both diagrams now show the slide without its scores.");
  }
  renderStage();
}

document.addEventListener("click", (event) => {
  const { target } = event;
  const source = target.closest("[data-source]");
  if (source) {
    event.preventDefault();
    source.sourceOccurrence = [...stageContent.querySelectorAll(`[data-source="${source.dataset.source}"]`)].indexOf(source);
    showCredits(source, source.dataset.source);
    return;
  }
  const control = target.closest("[data-action]");
  if (!control || control.getAttribute("aria-disabled") === "true") return;
  const { action, value } = control.dataset;
  const state = states[activeStage];
  switch (action) {
    case "credits": showCredits(control); return;
    case "return": returnToDemo(); return;
    case "stage": goTo(Number(value)); return;
    case "next": goTo(activeStage + 1); return;
    case "back": goTo(activeStage - 1); return;
    case "primary": primaryAction(); return;
    case "restart":
      cancelRound();
      states = freshStates();
      goTo(0);
      return;
    case "feature-tile":
      state.tile = Number(value);
      state.inspected = true;
      announce(`Both diagrams show tile ${coord(demoData.trainingTiles[state.tile])}.`);
      break;
    case "result-tile":
      state.tile = Number(value);
      announce(`Tile ${coord(scoresFor(1)[state.tile])} selected in both diagrams.`);
      break;
    case "regions":
      state.regions = !state.regions;
      announce(state.regions ? "The Hospital A slide highlights the regions with the highest scores." : "The Hospital A slide no longer highlights the regions for review.");
      break;
    case "inspector": state.inspector = !state.inspector; break;
    case "safeguards":
      state.protected = value === "true";
      announce(state.protected ? "With safeguards, the server can read only the combined update." : "With federation alone, the server can read each hospital’s update.");
      break;
  }
  renderStage();
  if (action === "inspector" && state.inspector) {
    stageContent.querySelector(".inspector").scrollIntoView({ block: "nearest" });
  }
});

renderStage();
