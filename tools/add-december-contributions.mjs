import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dataFile = path.join(root, "data/contributions.json");
const data = JSON.parse(fs.readFileSync(dataFile, "utf8"));

const article = "https://www.linkedin.com/pulse/from-idea-production-agent-microsoft-foundry-toolkit-net-piovano-gquce/";
const repo = "https://github.com/ppiova/foundry-agents-dotnet";
const post = "https://www.linkedin.com/feed/update/urn:li:activity:7536145859697147905/";

const entries = [
  {
    id: "m-dec-foundry-agents-net-part1",
    title: "From idea to production agent: Microsoft Foundry Toolkit with .NET (Foundry Agents in .NET, part 1)",
    type: "article",
    portal_type: "Article",
    area: "Microsoft Foundry",
    pillar_draft: "Microsoft Foundry y modelos",
    role: "Author",
    audience: ["Developer"],
    date: "2026-12-08",
    url: article,
    url_kind: "linkedin_article",
    links: [{ label: "Code on GitHub", url: repo }, { label: "LinkedIn post", url: post }],
    description_portal: "Part 1 of the four-part series \"Foundry Agents in .NET\": the whole path from idea to production agent in C#. Prototype a prompt agent with no code, move to C# with typed tools so the math lives in code, host it in Microsoft Foundry with a few lines of Microsoft Agent Framework, debug it locally with Agent Inspector and ship it with azd. The sales analyst agent for a fictional retailer finds that the top store by sales has the lowest margin, with numbers that match the data to the dollar.",
  },
  {
    id: "m-dec-foundry-agents-dotnet-repo",
    title: "foundry-agents-dotnet: a C# agent with Microsoft Agent Framework, hosted in Microsoft Foundry",
    type: "code",
    portal_type: "Open Source/Project/Sample code/Tools",
    area: ".NET",
    pillar_draft: "Microsoft Foundry y modelos",
    role: "Author",
    audience: ["Developer"],
    date: "2026-12-08",
    url: repo,
    url_kind: "github",
    date_source: "github_created_at",
    links: [{ label: "Part 1 article", url: article }],
    description_portal: "Companion code for the \"Foundry Agents in .NET\" series: a C# sales analyst agent for a fictional Gulf Coast retailer, built with Microsoft Agent Framework and hosted in Microsoft Foundry. Each part has a git tag, so the code can be checked out exactly as shown. Part 1 covers typed tools, local debugging with Agent Inspector and deployment with azd; next parts add a Foundry Toolbox with MCP, multi-agent workflows and publishing to Teams and Microsoft 365 Copilot.",
  },
];

let added = 0;
for (const entry of entries) {
  if (data.contributions.some((item) => item.id === entry.id)) continue;
  const { date, ...item } = entry;
  data.contributions.push({
    audience: ["Developer"],
    date_loaded: "2026-12-08",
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

fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
console.log(`Added ${added} December contributions`);
