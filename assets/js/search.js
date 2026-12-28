// The search box on the home page. It runs in the browser and calls no API.
//
// Same idea as the retrieval step in GrowthX, with word counts instead of a
// neural embedding model:
//   1. Turn every fact into a vector of TF-IDF weights (rare words count more).
//   2. Turn the question into a vector the same way.
//   3. Rank facts by cosine similarity and keep the best three.
//
// The last field of each fact names the system drawing to show with it.

export const FACTS = [
  // title, text shown, link, link label, extra words people may search with, drawing
  ["GrowthX assistant", "A RAG app: it answers from your own goals and uploaded files. FastAPI, Postgres, Gemini embeddings and a Groq LLM.", "#growthx", "See GrowthX", "ship build rag retrieval ai llm chatbot documents habit tracker genai generative product deployed support helpdesk questions customers customer manual policy wiki faq knowledge  files repeat answer team", "growthx"],
  ["RAG test: 14 to 20", "I tested retrieval with 20 questions. The right text was in the top three for 14, then for all 20 after I changed how documents are split.", "https://github.com/Harshagnih0tri/growthx-backend/blob/main/evals/README.md", "Read the evaluation", "rag evaluation accuracy measure chunking quality evals proof embeddings", "growthx"],
  ["Live demo", "GrowthX opens with sample data and no sign-up. The free server sleeps, so the first load can take a minute.", "https://harshagnih0tri.github.io/GrowthX/?demo=1", "Open the demo", "live try app demo deployed online production working see ship rag", "growthx"],
  ["GrowthX backend", "FastAPI with JWT login, Alembic migrations and a layered design, on Render and Neon. The tests run on every push.", "https://github.com/Harshagnih0tri/growthx-backend", "See the code", "backend api rest python fastapi postgres postgresql sql database auth jwt sqlalchemy tests architecture", "growthx"],
  ["Fitting in 512 MB", "The local embedding model needed PyTorch, too big for a 512 MB server. I moved embeddings to an API behind the same interface.", "#growthx", "See GrowthX", "hard hardest problem challenge memory deployment debug bug solved difficult render", "growthx"],
  ["Flutter client", "The GrowthX app is Flutter Web with Riverpod: dashboards, habits and a chat screen for the assistant.", "https://github.com/Harshagnih0tri/GrowthX", "See the code", "frontend front end ui mobile web flutter dart full stack fullstack", "growthx"],
  ["Job Finder", "It reads seven job boards every morning, scores new jobs with an LLM and sends me the best ones on Telegram.", "#jobfinder", "See Job Finder", "automation llm ai pipeline scraping telegram bot groq daily jobs agent build ship listings sort sorting hand manual manually repetitive boring leads filter hundreds spreadsheet inbox monitor", "jobfinder"],
  ["Rules before the LLM", "In Job Finder, plain rules reject two out of three jobs before any LLM call, which keeps it inside a free quota.", "#jobfinder", "See the numbers", "cost cheap llm save tokens optimise design decision quota agent pipeline", "jobfinder"],
  ["Scheduled on GitHub Actions", "Job Finder runs at 8:53 every morning with no server. The results are saved in SQLite in the repo.", "https://github.com/Harshagnih0tri/jobfinder", "See the code", "devops cron schedule ci cd github actions automation sqlite serverless", "jobfinder"],
  ["AI Resume Analyzer", "It reads a resume and predicts which of 25 job categories fits. TF-IDF and logistic regression, served with Flask.", "#resume", "See the project", "nlp machine learning ml scikit sklearn classifier text pdf flask model", "resume"],
  ["99% was wrong", "My resume model scored 99% because copies of the same resume were in both training and test data. The honest score is 84.4%.", "#resume", "See what happened", "mistake fail failure learned wrong honest leakage data accuracy bug lesson evaluation trust model good true suspicious score production", "resume"],
  ["Traffic Sign Recognition", "A CNN that reads 43 kinds of road sign, 96.16% accurate on the 12,630 photos of the official test set.", "#signs", "See the project", "computer vision deep learning cnn image tensorflow keras machine learning ml model accuracy opencv neural photo photos camera inspect inspection quality factory defect recognise", "signs"],
  ["URL Shortener", "Short links with expiry, click stats and rate limits. The README explains each trade-off.", "#shortener", "See the project", "backend api system design rest fastapi sqlalchemy pytest docker scale redis links track clicks campaign", "shortener"],
  ["devops-mini", "FastAPI and Redis behind Nginx in Docker Compose. GitHub Actions tests it, builds the image and publishes it.", "https://github.com/Harshagnih0tri/devops-mini", "See the code", "docker devops nginx redis compose container ci cd deployment image linux", "devops"],
  ["E-commerce store", "A Django shop with accounts, cart, checkout and stock checks. The storefront design comes from an open-source template.", "https://github.com/Harshagnih0tri/project-django-website", "See the code", "django web website shop orm admin python full stack fullstack cart sell online orders stock inventory payment store", "shop"],
  ["Solitaire Infosys", "AI and ML intern, February to August 2026. Computer vision work: preparing data, training models and deploying them.", "#experience", "See experience", "experience internship intern work company job computer vision ml machine learning worked", "me"],
  ["Solutions Tree", "Python and Django developer intern in Mohali, July to October 2025. I worked with the team on its Django APIs.", "#experience", "See experience", "experience internship intern work company job backend django api worked", "me"],
  ["Edunet Foundation", "Front-end intern through AICTE, June to July 2023, with HTML, CSS and JavaScript.", "#experience", "See experience", "experience internship intern work frontend front end html css javascript worked", "me"],
  ["B.Tech in AI and ML", "Chandigarh Group of Colleges, Jhanjeri, 2022 to 2026, CGPA 7.5.", "#experience", "See education", "education degree college university study graduate cgpa fresher batch 2026", "me"],
  ["Certificates", "Vanderbilt's Generative AI Software Engineering on Coursera, AWS Academy's Generative AI Foundations, and Google Cloud badges.", "#experience", "See certificates", "certification certificate course aws google cloud genai generative learning", "me"],
  ["Can join immediately", "I live in Bengaluru and have no notice period.", "#contact", "Contact me", "when join start notice period available availability location where live based bangalore bengaluru hire onsite office", "me"],
  ["Looking for", "AI engineer, forward deployed engineer and Python backend roles, at startups or as a fresher hire.", "#contact", "Contact me", "role roles job hire hiring looking want position fresher startup ai engineer backend forward deployed fde", "me"],
  ["Learning now", "LangGraph and AWS, alongside daily problem solving.", "#experience", "See what I use", "learning study next langgraph agents agentic aws dsa leetcode currently cloud", "me"],
  ["Contact", "agnihotri231104@gmail.com is the fastest way to reach me.", "mailto:agnihotri231104@gmail.com", "Write to me", "email mail phone call number linkedin contact reach talk interview resume cv", "me"],
];

const STOP = new Set("a an and any are as at be been by can could did do does for from had has have he him his how i in is it its me my of on or our she so that the their them they this to up us was we were what which who whose why will with would you your harsh sharma tell about ever our same all day someone somebody looks look too people get".split(" "));

const stem = w => w.length > 4 ? w.replace(/(ations?|ings?|ers?|ed|es|s|e)$/, "") : w;
const tokens = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => w.length > 1 && !STOP.has(w)).map(stem);

// Titles and search words count twice, so a match there beats a passing mention.
const bags = FACTS.map(([t, body, , , extra]) => tokens(`${t} ${t} ${extra} ${extra} ${body}`));
const df = {};
for (const b of bags) for (const w of new Set(b)) df[w] = (df[w] || 0) + 1;
const idf = w => Math.log(1 + FACTS.length / df[w]);

function vector(words) {
  const v = {};
  for (const w of words) if (df[w]) v[w] = (v[w] || 0) + 1;
  let len = 0;
  for (const w in v) { v[w] = (1 + Math.log(v[w])) * idf(w); len += v[w] ** 2; }
  len = Math.sqrt(len) || 1;
  for (const w in v) v[w] /= len;
  return v;
}
export const VECTORS = bags.map(vector);
export const cosine = (a, b) => { let s = 0; for (const w in a) if (b[w]) s += a[w] * b[w]; return s; };

export function search(question, k = 3) {
  const q = vector(tokens(question));
  return VECTORS.map((v, i) => ({ i, score: cosine(q, v) }))
    .filter(r => r.score > 0.04)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
