import { getArchive } from "../lib/github.js";

export default async function handler(req, res) {
  try {
    const data = await getArchive();
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json(data);
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: "GitHub data is unavailable. Try again later." });
  }
}