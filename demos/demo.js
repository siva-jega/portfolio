"use strict";

const byId = id => document.getElementById(id);
const results = byId("results");
const score = byId("value");

function element(tag, text, className) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function group(label, values, variant = "") {
  const block = element("div", "", "group");
  const tags = element("div", "", "tags " + variant);
  for (const item of values) tags.append(element("span", item));
  if (!values.length) tags.textContent = "None";
  block.append(element("h3", label), tags);
  results.append(block);
}

function jobfit(data) {
  const role = byId("role");
  const resume = byId("resume");
  const labels = {
    ai_engineer: "AI engineer", data_engineer: "Data engineer", backend_go: "Go backend engineer",
    ml_vision: "Computer vision engineer", r_ai: "AI application developer", r_backend_ai: "Python backend engineer",
    r_data: "Data engineer", r_go: "Go engineer", r_cv: "Vision researcher", r_frontend: "Frontend engineer",
    r_buzzwords: "General interests", r_classic_ml: "Classical ML engineer"
  };
  for (const key of Object.keys(data.jobs)) role.add(new Option(labels[key], key));
  for (const key of Object.keys(data.resumes)) resume.add(new Option(labels[key], key));
  function render() {
    const row = data.scores[role.value][resume.value];
    byId("job").textContent = data.jobs[role.value];
    byId("experience").textContent = data.resumes[resume.value];
    score.replaceChildren(row.score.toFixed(1), element("span", " / 100"));
    byId("bar").style.width = row.score + "%";
    results.replaceChildren(element("p", "Skill coverage " + Math.round(row.skill_score * 100) +
      "% · Text similarity " + Math.round(row.text_similarity * 100) + "%"));
    if (role.value === "ai_engineer") {
      results.append(element("p", "The matcher scores Pinecone and pgvector separately, even though this job accepts either. The same substitute can earn partial credit for both."));
    }
    group("Matched", row.matched);
    group("Partial credit", row.substituted.map(s => s.has + " for " + s.required), "sub");
    group("Missing requirements", row.missing_must, "missing");
    group("Missing preferences", row.missing_nice, "missing");
  }
  role.addEventListener("change", render);
  resume.addEventListener("change", render);
  render();
}

function parser(data) {
  const match = createSkillMatcher(data);
  const text = byId("text");
  const samples = [
    text.defaultValue,
    "I analyzed data using SQL, Tableau, Microsoft Excel and Python. I trained models with TensorFlow.",
    "I wrote services in Java and C++, built interfaces with JavaScript and processed events with Kafka."
  ];
  let selected = 0;
  function render() {
    const { count, categories, hasTokens } = match(text.value);
    score.textContent = count;
    results.replaceChildren();
    if (!count) {
      results.append(element("p", hasTokens ? "No matches in this index. Try Python, MongoDB or Docker." :
        "Enter a short example to find matches."));
    }
    for (const [category, names] of categories) group(category, names);
  }
  document.querySelector("form").addEventListener("submit", event => {
    event.preventDefault();
    render();
  });
  byId("example").addEventListener("click", () => {
    selected = (selected + 1) % samples.length;
    text.value = samples[selected];
    render();
  });
  byId("clear").addEventListener("click", () => {
    text.value = "";
    render();
    text.focus();
  });
  text.addEventListener("input", () => {
    score.textContent = "–";
    results.replaceChildren(element("p", "Select Find skills to update your results."));
  });
  render();
}

async function start() {
  const isJob = Boolean(byId("role"));
  const status = byId("status");
  try {
    const response = await fetch(isJob ? "matches.json" : "skills.json");
    if (!response.ok) throw new Error("Data unavailable");
    const data = await response.json();
    if (isJob) jobfit(data);
    else parser(data);
    status.hidden = true;
    document.querySelector(".panels").hidden = false;
  } catch {
    status.textContent = "The example data could not load. Reload the page or open the Python implementation below.";
  }
}
start();
