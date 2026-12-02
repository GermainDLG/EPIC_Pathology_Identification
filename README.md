# EPIC_Pathology_Identification

**Where does the slide go?** shows two ways to train a model to identify tumors in pathology slides. In one approach, a central server collects slides and trains a CNN on annotated tiles. In the other, hospitals keep their slides and train copies of a shared model on slide diagnoses. The demo follows our technical specification and asks who can see the slides, diagnoses and model updates at each stage.

This is an Ethics and Policy Issues in Computing project by Davis Germain, Lilla Halasz, Jack Barton and Ajitesh Srivastava.

## Open the demo

Double-click `index.html` to open the demo in a browser. You can go through the four stages and read the credits offline. You’ll need internet access to open the publications.

To serve the same files locally, run this from the project directory and open [http://127.0.0.1:8000](http://127.0.0.1:8000).

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

## Present in 3–4 minutes

| Time | Action |
| --- | --- |
| 0:00–0:40 | Inspect the central server. Which slides and diagnoses reach it? |
| 0:40–1:15 | Choose a tile. Compare the pathologist’s annotation with the diagnosis for the whole slide. |
| 1:15–2:15 | Run one round. Open **What can the server read?** to see how safeguards change what the server can learn from the updates. |
| 2:15–2:55 | Reveal the slide result. Choose **Show regions for review** to see what a pathologist would look at. |
| 2:55–3:35 | Use **Recap** to review who has access at each stage, then open **Credits**. |

The slide drawings and numbers are examples for the demo. The browser draws the tissue in `tissue.js` and uses the tile coordinates and example values in `demo-data.js`.
