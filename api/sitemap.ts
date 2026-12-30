const SITE = "https://www.giveagallon.org";
const CONVEX_SITE =
  process.env.CONVEX_SITE_URL || "https://aware-sandpiper-557.convex.site";

const STATIC_PATHS = [
  "/",
  "/explore",
  "/impact",
  "/leaderboard",
  "/membership",
  "/signup",
  "/login",
  "/support",
  "/fees",
  "/refund",
  "/privacy-policy",
  "/tos",
];

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default async function handler(_req: any, res: any) {
  const urls = STATIC_PATHS.map(
    p => "  <url><loc>" + SITE + p + "</loc></url>",
  );
  try {
    const response = await fetch(
      CONVEX_SITE + "/api/recent-creators?limit=200",
    );
    if (response.ok) {
      const creators = (await response.json()) as Array<{
        slug?: string;
        isActive?: boolean;
      }>;
      for (const creator of creators) {
        if (!creator.slug || creator.isActive === false) continue;
        urls.push(
          "  <url><loc>" +
            SITE +
            "/" +
            escapeXml(creator.slug) +
            "</loc></url>",
        );
      }
    }
  } catch {
    // Keep the static sitemap if the campaign list is unavailable.
  }

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.join("\n") +
    "\n</urlset>\n";
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300");
  res.status(200).send(xml);
}
