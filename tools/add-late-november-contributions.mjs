import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dataFile = path.join(root, "data/contributions.json");
const data = JSON.parse(fs.readFileSync(dataFile, "utf8"));

const entries = [
  {
    id: "m-nov-agentmemory-wedding-test",
    title: "AgentMemory for .NET: the go-live test behind releases 2.2.0 to 2.3.1",
    type: "code",
    portal_type: "Open Source/Project/Sample code/Tools",
    area: ".NET",
    pillar_draft: ".NET y herramientas de desarrollo",
    role: "Contributor",
    date: "2026-11-16",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7528214929514938368/",
    links: [{ label: "José Luis Latorre's write-up", url: "https://www.linkedin.com/pulse/my-agent-memory-forgot-wedding-easy-bug-jose-luis-latorre-j2j9e/" }],
    description_portal: "I tested José Luis Latorre's open source AgentMemory library for .NET with a realistic scenario: a tech lead asking her agent to plan go-live week, with her sister's wedding in the middle of it. The memory held the trip but never looked for it. The test surfaced five silent failures, none of which raised an error, that he fixed across releases 2.2.0, 2.3.0 and 2.3.1, crediting my test.",
  },
  {
    id: "m-nov-ignite-takeaways-video",
    title: "Microsoft Ignite 2026: where a lasting AI advantage comes from",
    type: "video",
    portal_type: "Video",
    area: "Microsoft Foundry",
    pillar_draft: "Comunidad y liderazgo",
    role: "Author",
    date: "2026-11-23",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7530711482003705856/",
    description_portal: "A short video with my takeaway from Microsoft Ignite 2026, after the keynote, the hands-on labs I supported as a proctor and conversations at the booths: with everyone using the same frontier models, the lasting advantage is the system you build around them.",
  },
  {
    id: "m-nov-netbaires-conf-2026",
    title: ".NET-Baires Conf 2026",
    type: "blog",
    portal_type: "LinkedIn post",
    area: ".NET",
    pillar_draft: "Comunidad y liderazgo",
    role: "Organizer",
    date: "2026-11-24",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7531021690806534144/",
    description_portal: "I invited the community to .NET-Baires Conf 2026, a free online event with sessions on AI in .NET, Aspire 17, .NET 11 and .NET MAUI.",
  },
  {
    id: "m-dec-ai-agents-day-2026",
    title: "AI Agents Day 2026: organizing team",
    type: "community",
    portal_type: "Co-organizer for Event",
    area: "Community",
    pillar_draft: "Comunidad y liderazgo",
    role: "Organizer",
    date: "2026-12-04",
    url: "https://aiagents.day/",
    url_kind: "other",
    date_source: "event_site",
    links: [{ label: "Organizing team", url: "https://aiagents.day/organizers/" }],
    description_portal: "Co-organizer of the first AI Agents Day, a free online technical event for Latin American tech communities on engineering AI agents: MCP, AGENTS.md, Agent2Agent (A2A), agentgateway and Agent Router, Docker Sandboxes (MicroVMs), ADK, multi-agent architectures and AI governance for agents in production. Organized together with Docker Captains and community leaders from across the region.",
  },
];

let added = 0;
for (const entry of entries) {
  if (data.contributions.some((item) => item.id === entry.id)) continue;
  const { date, ...item } = entry;
  data.contributions.push({
    audience: ["Developer"],
    date_loaded: "2026-12-02",
    date_real: date,
    date_source: "linkedin_datePublished",
    date_best: date,
    url_original: entry.url,
    url_kind: "linkedin_post",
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
console.log(`Added ${added} late-November contributions`);
