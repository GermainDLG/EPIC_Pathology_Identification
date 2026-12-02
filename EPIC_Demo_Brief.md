# Where does the slide go?

Implementation brief for the EPIC ethics and policy presentation

## Assignment for the implementing chat

Build a desktop website in the supplied EPIC_Pathology_Identification project directory. A classmate should be able to open it mid-presentation and, within 3–4 minutes, explain which information a central researcher can see in two approaches to tumor identification. The finished class project is a specification. The website illustrates that specification with fixed examples. Use ordinary HTML, CSS and JavaScript, local assets and a short README. No model training, inference service, uploads or patient data are needed.

Use the group's *Specification Document* as the authority for the pipeline. Use its four CNN stages as shared navigation. The left panel depicts one representative, centrally trained, tile-supervised convolutional neural network (CNN). The right depicts multiple-instance learning (MIL) trained across hospitals with federated learning. These choices can be combined differently in other systems. A CNN can, for example, extract tile features inside the right-hand model. Keep the language about the proposed system technical and direct. Omit fictional patient and researcher storylines.

## Opening screen and visual language

Open directly on **1 · Prepare the slides**. Title the page **Where does the slide go?** Beneath it ask **What can a researcher see at the central server?** Use a persistent vertical divider and equal-width columns headed **Centralized CNN** and **Federated MIL**. Each column has a location label, a large interactive illustration, one brief explanation and a callout. Label the left callout **Privacy concern** in red and the right **Our approach** in green. Use labels as well as color. Give both diagrams the same neutral palette so a green mark never implies that a tile is benign or a system certified.

Draw a synthetic whole-slide image as an irregular pink tissue section on a pale glass rectangle. At overview scale, show lobes, clear gaps and regions of differing density. At tile scale, reveal groups of purple nuclei and pale spaces in the corresponding region. Keep the same orientation, grid coordinates and distinctive dense area across both panels. Label the art **Illustrative tissue · synthetic data**. Use a fixed drawing or seeded local canvas rendering. Do not substitute stock photos, a generic brain icon or a fully connected node diagram for the slide. The audience must be able to recognize a magnified tile inside the original section.

Use three fictional institutions, Hospital A, B and C, and one central server in each diagram. A boundary around each location tells the viewer who holds what. A slide thumbnail signifies image data, a tag signifies a label, and a small numbered vector signifies a model update. Label moving objects in plain English. Keep the main action shared across panels. Provide **Back**, **Next** and a clickable stage index. Show **Recap** after stage 4 and **Credits** after the recap. Optional inspection never gates navigation. Support keyboard operation, visible focus, sufficient contrast, reduced motion, and a text description of each diagram's end state. Aim for a 1280 × 720 projector at normal zoom. Keep the primary action and both privacy callouts visible together.

## Presenter route

| Elapsed time | Audience action | What should become visible |
|---|---|---|
| 0:00–0:40 | Open the page and choose **Inspect central server**. | One server holds slide copies and labels. The other has a model and no slides. |
| 0:40–1:15 | Advance and select the outlined tissue tile. | Both panels reveal the same tissue detail. Only the left has an expert label for that tile. |
| 1:15–2:15 | Advance, choose **Run one round**, then inspect **What can the server read?** | The left learns at one site. On the right, model copies travel out and protected contributions return. |
| 2:15–2:55 | Advance and choose **Reveal slide result**. | The left pools tile predictions. The right highlights the top-scoring tiles on a locally held slide. |
| 2:55–3:35 | Advance to **Recap** and scan paired risks and responses. Open **Credits**. | The class can identify a risk reduced by federation and a risk that remains. |

## 1 · Prepare the slides

**Starting scene.** Draw the three hospitals with a training slide in each. Open a magnified inset from hospital A's slide A-01. Caption it “A whole-slide image is a digital scan of a thin tissue section. Researchers divide it into smaller squares called tiles.” Show an overlaid grid. The synthetic slide carries only a study code and a tumor-present slide label.

**Interaction.** **Inspect central server** animates slide copies and associated training labels from the hospitals into the left server. On the right, the slides stay visibly inside their hospitals. Open two aligned inventories. Left reads “Slide images and training labels from A, B and C.” Right reads “Initial shared model · 0 slide images · 0 slide labels received.” Permit switching back to **Inspect hospital A** to see A-01 in both systems. Make the server inventory the end state even if animations are skipped.

**Preparation detail.** On the left, a pathologist supplies tile or region annotations in this example. On the right, outline the tiles as one bag and attach one diagnosis to the outline. A positive bag means at least one tile contains tumor under the example's labeling assumption. An individual tile's status is unknown from this label alone. Add a small expandable detail showing tissue selection, consistent tile scaling, and separate training, validation and test groups. Keep every slide and tile from one patient in the same group. Mention Coudray's 512 × 512 tiles as one published example. [SRC1] [SRC2]

**Red copy:** “Pooling slides puts images and their associated diagnoses from several hospitals within reach of one research environment.”

**Green copy:** “Each hospital keeps its slides and diagnostic labels. Its training software uses a single label for the whole slide.” [SRC2] [SRC3]

## 2 · Extract features from tiles

**Transition and action.** Carry the A-01 thumbnail forward. Expand it into the same grid on both sides. Highlight one tile and invite **Inspect this tile**. Show the location above each enlarged crop: “Central research server” on the left, “Hospital A” on the right. Allow selection of a second tile with a visibly different pattern. Preserve its coordinates when switching panels.

**Left.** A three-frame strip shows the crop, a schematic filter response highlighting boundaries, and a pooled feature summary such as “closely spaced nuclei.” Explain that convolutional filters respond to patterns and pooling summarizes responses over an area. Show the expert training label separately from the model's feature response. [SRC1]

**Right.** Show the same extraction locally. Return its feature representation to the slide's bag alongside the other tiles. On selection, display “Tile label: unknown · Bag label: tumor present.” A model can learn which patterns support a slide-level label across many training bags. The green panel should credit local processing for the privacy difference and MIL for reducing annotation work. [SRC2] [SRC3]

**Red copy:** “At this stage the central workspace can open both the tissue crop and its detailed annotation.”

**Green copy:** “Tile images and features stay at Hospital A. Training uses the slide diagnosis, which saves the pathologist from labeling every tile.” In optional detail, note the tradeoff: a slide label gives less precise feedback about where the tumor is.

## 3 · Train the model

**Transition.** Zoom back from the tile to its location in the hospital/server map. Put **Run one round** below the two panels. Animate both in the same 4–6 seconds, then leave the completed diagrams available for inspection and replay.

**Left sequence.** A batch of labeled tiles enters the central CNN. A small prediction is compared with the expert tile label. Highlight the mismatch, then change a model-weight marker. Caption: “Backpropagation changes weights to reduce prediction error. Training repeats over batches.” Show the pooled slides still present at the server.

**Right sequence.** (1) The server distributes the current model to A, B and C. (2) Each hospital scores its own tiles, pools the top scores and compares the slide prediction with the known bag label. A local training step adjusts its model. (3) Each site contributes an update. (4) The server obtains a weighted combined update, revises the global model and redistributes it for the next round. Weight contributions by local training-example count. Draw no outbound tile, label, feature or heatmap. Three hospitals illustrate the flow and do not establish a production privacy threshold. [SRC3] [SRC4]

**What can the server read?** Open a paired inspection tray. Left lists the pooled slides, annotations and central model. Right defaults to **With safeguards** and shows only the aggregate update content plus the global model. Identify secure aggregation and differential privacy as safeguards discussed in the specification and illustrated together for this demo. A two-position control also shows **Federation alone**. In that comparison, the right server can inspect each site's individual update while the raw slides still stay local. Switching back must hide individual values from the server view. The change concerns visibility into update content. The server can still know which hospitals participated. [SRC4] [SRC5]

Use a teaching example in the optional detail. For one weight, site updates of +2, +4 and +6 with 1, 2 and 1 units of training data yield a weighted change of +4. Show these individual values only under **Federation alone** or inside their respective hospitals. In the protected server view, use “Combined protected change ≈ +4.1 (illustrative).” Show secure aggregation as the reason individual contributions are hidden from the server. Explain differential privacy separately: bounding each patient's contribution and adding calibrated noise can limit how much released results depend on that patient. A real guarantee requires a defined privacy unit, budget and accounting across rounds. The displayed numbers are scripted illustrations and imply no measured accuracy or privacy guarantee. [SRC5] [SRC6]

**Red copy:** “Central training needs continued access to the pooled images. Learned information can also be sensitive when model information is shared.” [SRC7]

**Green copy:** “Only model contributions leave the hospitals. Secure aggregation hides individual updates from the server. Differential privacy limits what the released result can reveal about one contributor when properly configured.” [SRC4] [SRC5] [SRC6]

Keep one short residual-risk line visible: “Keeping slides local still leaves information in the updates worth protecting.” Optional detail can explain that hospitals need compute and repeated communication, differences in staining and scanners can complicate shared training, and added noise can reduce utility. Do not display an accuracy ranking.

## 4 · Combine tile results into a slide prediction

**Transition.** The finished model marker settles above a fresh slide, A-TEST, from a different, held-out synthetic patient. Give this slide its own recognizable tissue silhouette. Use it in both panels. Display “Held-out slide · illustrative scores” so users know the prediction is separate from the training round.

**Action.** **Reveal slide result** overlays six example tissue tiles. Use the same scripted scores on both sides to isolate the aggregation choice: 0.92, 0.78, 0.64, 0.55, 0.35, 0.24. Left shows one illustrative averaging rule across all six (0.58). Right highlights the top two and averages them (0.85). At an illustrative threshold of 0.50, both show “Flag for tumor review.” Make the two tiles selectable and identify their slide coordinates. On the right, toggling **Show regions for review** highlights the selected evidence on the local slide. Explain that highlighted regions show where the model scored highly and require human interpretation. Scores, thresholds and pooling rules are demo choices, not published measurements or clinical probabilities. [SRC1] [SRC2]

**Red copy:** “A slide-level flag and its heatmap reveal a sensitive finding to anyone who can view that case in the central workspace.”

**Green copy:** “In this proposed deployment, the hospital runs the shared model locally. Its reviewer can inspect the flagged regions while the slide, heatmap and result stay at the hospital.” Local inference and restricted review are deployment decisions. MIL makes ranking tiles possible in this example. It does not control who can open a report.

## Recap and credits

Keep the split screen. Summarize each system in one line: **Images move to one training site; experts label tiles** and **Models travel between sites; hospitals train on slide labels**. Below them, align these rows. A row title can take the visitor back to its stage.

| Concern in the centralized example | Proposed response and remaining consideration |
|---|---|
| A central collection holds images linked to diagnoses. | Retain slides and labels locally. Each hospital still protects its own records. [SRC3] |
| The central team can view fine-grained tissue crops and annotations. | Extract features locally and use bag labels. The label gives weaker feedback about tumor location. [SRC2] [SRC3] |
| Training exposes the pooled collection. Shared learning signals can carry information about training cases. | Exchange model updates, hide individual contributions with secure aggregation and limit individual influence with differential privacy. Noise and additional communication have costs. [SRC4] [SRC5] [SRC6] [SRC7] |
| A case-level result can disclose a sensitive finding. | Keep inference and review inside the hospital in this design. Authorized viewers still handle sensitive information. |

Close with this policy point: “The comparison shows where sensitive information is handled. Assessing HIPAA compliance requires examining how an organization uses, discloses and safeguards that information. Even properly de-identified data retains a small risk of identification.” Do not assign either pipeline a compliance badge. [SRC8] Offer **Replay walkthrough** and **Credits**.

**Credits behavior.** Any online-derived explanation or visual has its source tag immediately beside the relevant caption or callout. Reuse tags on the recap. A tag opens the matching entry on the local credits page. **Return to demo** restores the exact stage and inspection state. External links are optional reading and require internet only when followed. Keep the credit list visible offline. Credit the two EPIC drafts as group-provided materials, with the technical specification first. Credit the tissue artwork, numbers and animations as original synthetic illustrations. If a builder introduces an external asset, add its creator, title, URL, license and any modification under a new tag.

| Tag | Credit and what it supports |
|---|---|
| [SRC1] | Coudray et al. (2018), CNN processing of tiled lung pathology images. [Publication](https://www.nature.com/articles/s41591-018-0177-5) |
| [SRC2] | Campanella et al. (2019), weak supervision from slide diagnoses. [Publication](https://www.nature.com/articles/s41591-019-0508-1) |
| [SRC3] | Lu et al. (2022), federated weakly supervised learning on whole-slide images. [Publication](https://pubmed.ncbi.nlm.nih.gov/34911013/) |
| [SRC4] | McMahan et al. (2017), federated model averaging. [Publication](https://proceedings.mlr.press/v54/mcmahan17a.html) |
| [SRC5] | Bonawitz et al. (2017), secure aggregation of model contributions. [Publication](https://research.google/pubs/practical-secure-aggregation-for-privacy-preserving-machine-learning/) |
| [SRC6] | Abadi et al. (2016), clipping, noise and privacy accounting in training. [Publication](https://arxiv.org/abs/1607.00133) |
| [SRC7] | Zhu, Liu and Han (2019), evidence that shared gradients can reveal training information under some conditions. [Publication](https://papers.nips.cc/paper/9617-deep-leakage-from-gradients) |
| [SRC8] | U.S. HHS, HIPAA Privacy Rule de-identification guidance and residual risk. [Guidance](https://www.hhs.gov/hipaa/for-professionals/special-topics/de-identification/index.html) |

## Implementation and acceptance

Use relative paths, system fonts, bundled illustrations and ordinary deferred scripts compatible with opening index.html directly. Keep stage text, source tags, tile coordinates and scripted scores in one editable local data file loaded as a script. Provide an optional localhost command in the README for instructors who prefer serving the folder: run python -m http.server 8000 --bind 127.0.0.1 from the project directory and open http://127.0.0.1:8000. The double-click route must work without Python. Avoid remote fonts, CDNs, analytics, accounts, persistent visitor data and runtime network requests.

Before handing over the site, verify these outcomes:

1. From a fresh offline open, the first screen shows the slide and both callouts. A presenter can reach credits in 3–4 minutes using the route above. No timer advances a stage.
2. Each main action changes an observable object, location, label or inventory in both panels. The stage remains intelligible with motion disabled. Magnified crops match their grid coordinates.
3. After each stage, the central server inventories agree with the diagram. In particular, the right server never opens a slide, tile label, heatmap or slide result. In protected mode it never displays an individual site's readable update.
4. Both stage 4 results reproduce from their displayed inputs. Labels distinguish the held-out slide, synthetic examples, protected update aggregation and slide-score aggregation.
5. Keyboard-only navigation works through all stages, inspectors and credits. Returning from a credit restores focus to its tag. Back and replay cancel pending animations, and restart restores the first frame.
6. Every online source tag resolves to its own credits entry. No screen implies a measured diagnostic performance, a real privacy budget or a HIPAA compliance determination.
