import { archive } from "../data/archive.js";

const SINCE = "2026-01-01T00:00:00+06:00";
const UNTIL = "2026-11-30T23:59:59+06:00";
const banned = /demo[\s_-]?qa/i;
let cache;

async function gh(path) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "dev-museum" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const r = await fetch(`https://api.github.com${path}`, { headers });
  if (r.status === 409) return []; // empty repository
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
  return r.json();
}

async function pages(path) {
  const all = [];
  for (let p = 1; p <= 10; p++) {
    const batch = await gh(`${path}&per_page=100&page=${p}`);
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

export async function getArchive() {
  if (cache && Date.now() - cache.at < 3600000) return cache.data;
  const user = archive.username;
  const repos = (await pages(`/users/${user}/repos?type=owner`)).filter(
    (r) => !r.fork && !r.private && r.pushed_at >= "2025-12-31" &&
      !banned.test(`${r.name} ${r.description || ""}`)
  );

  const projects = (await Promise.all(repos.map(async (r) => {
    const commits = await pages(
      `/repos/${user}/${r.name}/commits?author=${user}&since=${encodeURIComponent(SINCE)}&until=${encodeURIComponent(UNTIL)}`
    );
    const months = Array(11).fill(0);
    const notes = Array.from({ length: 11 }, () => []);
    for (const c of commits) {
      const m = new Date(Date.parse(c.commit.author.date) + 6 * 3600000).getUTCMonth();
      if (m > 10) continue;
      months[m]++;
      const msg = c.commit.message.split("\n")[0].slice(0, 90);
      if (notes[m].length < 3 && !banned.test(msg)) notes[m].push(msg);
    }
    return {
      name: r.name, description: r.description, language: r.language,
      url: r.html_url, live: r.homepage, commits: commits.length, months, notes,
    };
  }))).filter((p) => p.commits).sort((a, b) => b.commits - a.commits);

  const data = { ...archive, projects };
  cache = { at: Date.now(), data };
  return data;
}