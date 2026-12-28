# Portfolio

**Live:** https://harshagnih0tri.github.io/-harshportfolio/

![Harsh Sharma, AI engineer](assets/img/share.png)

A one-page portfolio you can ask questions. Type one, and the page finds the three closest facts about me and lights them up on a map.

## How the search works

It is the retrieval step of a RAG app, small enough to read in one sitting ([`assets/js/search.js`](assets/js/search.js)):

1. Each fact becomes a TF-IDF vector, so rare words count more than common ones.
2. The question becomes a vector the same way.
3. Facts are ranked by cosine similarity, and the best three come back.

I used word counts and not a neural embedding model because the page has only 24 facts. This runs instantly in the browser with no API key and no download. The cost is that it only matches words, not meaning: "kubernetes" finds nothing, although devops-mini is close to it. GrowthX uses real embeddings for that reason.

The position of each dot was worked out once from the similarity between facts, so related facts sit near each other.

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
