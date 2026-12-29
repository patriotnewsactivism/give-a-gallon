import { readFile } from "node:fs/promises";
import path from "node:path";

const SITE = "https://www.giveagallon.org";
const DEFAULT_IMAGE = SITE + "/og-image.png";
const CONVEX_URL =
  process.env.VITE_CONVEX_URL ||
  process.env.CONVEX_URL ||
  "https://aware-sandpiper-557.convex.cloud";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function setMeta(html: string, attr: string, key: string, content: string) {
  const pattern = new RegExp("<meta[^>]*" + attr + '="' + key + '"[^>]*>', "i");
  const tag = "<meta " + attr + '="' + key + '" content="' + content + '" />';
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace("</head>", "    " + tag + "\n  </head>");
}

async function loadIndex(): Promise<string> {
  const candidates = [
    path.join(process.cwd(), "dist", "index.html"),
    path.join(process.cwd(), "index.html"),
  ];
  for (const file of candidates) {
    try {
      return await readFile(file, "utf8");
    } catch {
      // try next
    }
  }
  const res = await fetch(SITE + "/index.html");
  return await res.text();
}

async function loadCreator(slug: string) {
  const res = await fetch(CONVEX_URL + "/api/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      path: "creators:getBySlug",
      args: { slug },
      format: "json",
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { status?: string; value?: any };
  return data.value ?? null;
}

export default async function handler(req: any, res: any) {
  const slug = String(req.query?.slug ?? "")
    .trim()
    .toLowerCase();
  let html = await loadIndex();

  if (slug) {
    try {
      const creator = await loadCreator(slug);
      const inactive = creator && creator.isActive === false;
      if (creator && !inactive) {
        const name = String(creator.displayName || slug);
        const title = escapeHtml(name + " needs fuel on Give-A-Gallon");
        const description = escapeHtml(
          String(
            creator.bio ||
              "Support " +
                name +
                " by giving a gallon of fuel. Every gallon fuels the fight.",
          ).slice(0, 300),
        );
        const url = escapeHtml(SITE + "/" + slug);
        const image = escapeHtml(
          String(
            creator.coverImageUrl ||
              creator.coverUrl ||
              creator.avatarUrl ||
              DEFAULT_IMAGE,
          ),
        );
        html = html.replace(
          /<title>[^<]*<\/title>/i,
          "<title>" + title + "</title>",
        );
        html = setMeta(html, "name", "description", description);
        html = setMeta(html, "property", "og:title", title);
        html = setMeta(html, "property", "og:description", description);
        html = setMeta(html, "property", "og:url", url);
        html = setMeta(html, "property", "og:image", image);
        html = setMeta(html, "name", "twitter:title", title);
        html = setMeta(html, "name", "twitter:description", description);
        html = setMeta(html, "name", "twitter:image", image);
        if (/rel="canonical"/.test(html)) {
          html = html.replace(
            /<link[^>]*rel="canonical"[^>]*>/i,
            '<link rel="canonical" href="' + url + '" />',
          );
        } else {
          html = html.replace(
            "</head>",
            '    <link rel="canonical" href="' + url + '" />\n  </head>',
          );
        }
      }
    } catch {
      // Fall back to the default HTML shell.
    }
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=60");
  res.status(200).send(html);
}
