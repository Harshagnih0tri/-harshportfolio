# Portfolio

**Live:** https://harshagnih0tri.github.io/-harshportfolio/

![Bring me the messy problem](assets/img/share.png)

Describe a problem, and the page draws the closest system I have built.

## How it works

1. [`search.js`](assets/js/search.js) turns 24 facts about my work into TF-IDF vectors, so rare words count more than common ones.
2. Your problem becomes a vector the same way, and facts are ranked by cosine similarity. This is the retrieval step of a RAG app, small enough to read in one sitting.
3. Each fact names a system. [`drawings.js`](assets/js/drawings.js) holds every system as a list of boxes and wires, and draws the one that matched.

I used word counts and not a neural embedding model because there are only 24 facts. It runs instantly in the browser with no API key and no LLM. The cost is that it matches words, not meaning: "kubernetes" finds nothing, although devops-mini is close to it. When nothing matches, the page says so. GrowthX uses real embeddings for that reason.

## Where the numbers come from

| Number | Source |
|---|---|
| 14 and 20 of 20 | [GrowthX retrieval test](https://github.com/Harshagnih0tri/growthx-backend/blob/main/evals/README.md) |
| 1,260 / 422 / 132 jobs | `jobs.db` in [jobfinder](https://github.com/Harshagnih0tri/jobfinder), 18 to 27 December 2026 |
| 84.4% | [AI Resume Analyzer README](https://github.com/Harshagnih0tri/AI-BASED-RESUME-SCREENING-AND-CANDIDATE-CLASSIFICATION) |
| 96.16% and the F1 scores | `outputs/` and `models/` in [traffic-sign-recognition](https://github.com/Harshagnih0tri/traffic-sign-recognition) |

## Run it

```bash
python -m http.server 8000
```

Then open http://localhost:8000. It needs a server because the scripts are JavaScript modules.

Plain HTML, CSS and JavaScript, no build step. The font is Bricolage Grotesque (SIL Open Font License).
