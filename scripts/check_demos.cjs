"use strict";

const assert = require("node:assert/strict");
const { createSkillMatcher } = require("../demos/matcher.js");
const match = createSkillMatcher(require("../demos/skills.json"));
const samples = require("../demos/matches.json");

function expectSkills(text, expected) {
  const { count, categories } = match(text);
  assert.equal(count, expected.length, text);
  assert.deepEqual([...categories.values()].flat().sort(), expected.slice().sort(), text);
}

expectSkills("JavaScript", ["JavaScript"]);
expectSkills("Java, java, Java Programming", ["Java Programming"]);
expectSkills("Javanese", []);
expectSkills("react and excel at teamwork", []);
expectSkills("React and Excel", ["React.js", "Microsoft Excel"]);
expectSkills("R and r", ["R"]);
expectSkills("r", []);
expectSkills("C++, C#, Node.js.", ["C++", "C#", "Node.js"]);
expectSkills("Python, MongoDB or Docker", ["Python", "MongoDB", "Docker"]);
expectSkills("Java, C++, JavaScript and Kafka", ["Java Programming", "C++", "JavaScript", "Apache Kafka"]);
assert.equal(match("   ").hasTokens, false);

// Recompute the score from the evidence shown to visitors.
let pairs = 0;
for (const [role, rows] of Object.entries(samples.scores)) {
  for (const [resume, row] of Object.entries(rows)) {
    const label = role + " / " + resume;
    const requirements = [...row.job_must, ...row.job_nice];
    const explained = [...row.matched, ...row.substituted.map(s => s.required),
      ...row.missing_must, ...row.missing_nice];
    assert.deepEqual(explained.sort(), requirements.sort(), label);
    const weight = skill => row.job_must.includes(skill) ? 2 : 1;
    const earned = row.matched.reduce((sum, skill) => sum + weight(skill), 0)
      + row.substituted.reduce((sum, s) => sum + weight(s.required) / 2, 0);
    const coverage = earned / (2 * row.job_must.length + row.job_nice.length);
    // The export rounds coverage and similarity to 3 decimals, overall score to 1.
    assert.ok(Math.abs(row.skill_score - coverage) <= 0.000501, label);
    assert.ok(Math.abs(row.score - (85 * coverage + 15 * row.text_similarity)) <= 0.057501, label);
    pairs++;
  }
}
assert.equal(pairs, 32);
console.log("Skill matching and all 32 JobFit score breakdowns passed.");
