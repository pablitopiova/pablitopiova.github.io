import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dataFile = path.join(root, "data/contributions.json");
const data = JSON.parse(fs.readFileSync(dataFile, "utf8"));

const seriesRepo = "https://github.com/ppiova/foundry-agents-dotnet";
const part2 = "https://www.linkedin.com/pulse/one-toolbox-rule-them-all-foundry-toolboxes-mcp-net-pablo-piovano-o2lzc/";
const course = "https://github.com/ppiova/docker-ai-for-beginners";
const courseArticle = "https://www.linkedin.com/pulse/4-questions-ask-before-you-trust-coding-agent-pablo-piovano-jfjde/";

const entries = [
  {
    id: "m-dec-foundry-agents-net-part2",
    title: "One toolbox to rule them all: Foundry Toolboxes and MCP with .NET (Foundry Agents in .NET, part 2)",
    type: "article",
    portal_type: "Article",
    area: "Microsoft Foundry",
    pillar_draft: "Microsoft Foundry y modelos",
    role: "Author",
    date: "2026-12-16",
    url: part2,
    url_kind: "linkedin_article",
    links: [{ label: "Code on GitHub", url: seriesRepo }, { label: "LinkedIn post", url: "https://www.linkedin.com/feed/update/urn:li:activity:7539007612617416705/" }],
    description_portal: "Part 2 of \"Foundry Agents in .NET\": the C# agent from Part 1 gets governed tools through a Microsoft Foundry Toolbox. An inventory MCP server written in C#, an orders REST API exposed through OpenAPI and product knowledge with File Search sit behind one versioned MCP endpoint, connected with one line of C#: no hardcoded URLs and no API keys in the agent code. Includes the lessons learned and unexpected behaviors from building, testing and deploying it. Featured on day 17 of the community #CalendarioAdvientoIA26.",
  },
  {
    id: "m-dec-docker-ai-for-beginners",
    title: "Docker AI for Beginners: a free course on running coding agents safely in Docker Sandboxes",
    type: "code",
    portal_type: "Open Source/Project/Sample code/Tools",
    area: "Developer Tools",
    pillar_draft: ".NET y herramientas de desarrollo",
    role: "Author",
    date: "2026-12-18",
    url: course,
    url_kind: "github",
    date_source: "linkedin_launch_post",
    links: [{ label: "Launch article", url: courseArticle }],
    description_portal: "A free, open course in English and Spanish on giving coding agents real autonomy inside Docker Sandboxes (sbx), then checking for yourself what they can and cannot do. Twelve lessons (about 7 hours) plus an extra one, from a first microVM and its network policy to agents with keys they cannot read, clone mode, editors, cloud sandboxes, models in Microsoft Foundry without API keys, local models and MCP tools. Every lesson answers four questions, each with a command to check it: what am I trusting, what can the agent see, where can it connect, and what does this not protect. Labs were run for real, with a record of what was not run.",
  },
  {
    id: "m-dec-docker-trust-coding-agent-article",
    title: "4 questions to ask before you trust a coding agent",
    type: "article",
    portal_type: "Article",
    area: "Developer Tools",
    pillar_draft: ".NET y herramientas de desarrollo",
    role: "Author",
    date: "2026-12-18",
    url: courseArticle,
    url_kind: "linkedin_article",
    links: [{ label: "The course on GitHub", url: course }, { label: "LinkedIn post", url: "https://www.linkedin.com/feed/update/urn:li:activity:7539719362094587904/" }],
    description_portal: "Launch article for Docker AI for Beginners. A file written into a shared folder becomes a Git hook that runs on your machine; a local model answers \"Done\" after 25 minutes on a machine with no GPU and no file has changed. What I found running the labs, with real numbers, why a sandbox is a boundary you should verify yourself, and a five-minute demo that needs no API key.",
  },
  {
    id: "m-dec-aventura-ia-contrib",
    title: "aventura-ia: startup, resilience and AI response hardening (open source contribution)",
    type: "code",
    portal_type: "Open Source/Project/Sample code/Tools",
    area: ".NET",
    pillar_draft: ".NET y herramientas de desarrollo",
    role: "Contributor",
    date: "2026-12-17",
    url: "https://github.com/sebaleoperez/aventura-ia",
    url_kind: "github",
    date_source: "github_pr_merged",
    links: [
      { label: "PR #1: robust startup", url: "https://github.com/sebaleoperez/aventura-ia/pull/1" },
      { label: "PR #2: Azure service resilience", url: "https://github.com/sebaleoperez/aventura-ia/pull/2" },
      { label: "PR #3: AI response JSON contracts", url: "https://github.com/sebaleoperez/aventura-ia/pull/3" },
    ],
    description_portal: "Three merged pull requests to aventura-ia, a .NET graphic-adventure game built on Azure OpenAI services. They make configuration and startup independent of the working directory with actionable errors, improve cancellation and timeout handling for Azure AI calls, and harden the parsing and validation of AI-generated JSON responses, each with focused tests.",
  },
];

// Updates to entries already on the site.
const updates = {
  "m-dec-foundry-agents-dotnet-repo": {
    title: "foundry-agents-dotnet: build one AI agent in C# with Microsoft Agent Framework, hosted in Microsoft Foundry",
    description_portal: "Companion code for the four-part \"Foundry Agents in .NET\" series: one C# sales analyst agent for a fictional Gulf Coast retailer, built with Microsoft Agent Framework and hosted in Microsoft Foundry, with one folder and one git tag per part. Part 1 covers typed tools, local debugging with Agent Inspector and deployment with azd; Part 2 adds a Foundry Toolbox with an MCP server in C#, an OpenAPI orders API and File Search. Coming next: multi-agent workflows and publishing to Teams and Microsoft 365 Copilot.",
  },
  "m-dec-foundry-agents-net-part1": {
    description_append: " Featured in the community #DiciembreDeAgentes initiative.",
  },
};

let added = 0;
for (const entry of entries) {
  if (data.contributions.some((item) => item.id === entry.id)) continue;
  const { date, ...item } = entry;
  data.contributions.push({
    audience: ["Developer"],
    date_loaded: "2026-12-18",
    date_real: date,
    date_source: "linkedin_datePublished",
    date_best: date,
    url_original: entry.url,
    links: [],
    high_impact_portal: false,
    featured: false,
    visibility: "public",
    source: "manual_2026-12",
    flags: [],
    ...item,
  });
  added++;
}

let updated = 0;
for (const [id, { description_append, ...fields }] of Object.entries(updates)) {
  const item = data.contributions.find((c) => c.id === id);
  if (!item) continue;
  Object.assign(item, fields);
  if (description_append && !item.description_portal.endsWith(description_append)) item.description_portal += description_append;
  updated++;
}

fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
console.log(`Added ${added}, updated ${updated} mid-December contributions`);
