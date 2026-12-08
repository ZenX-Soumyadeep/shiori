import {
  existsSync,
  readFileSync,
  readdirSync,
  realpathSync,
  statSync,
} from "node:fs";
import { dirname, extname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const excluded = new Set([
  ".git",
  "node_modules",
  "dist",
  "build",
  "target",
  "coverage",
  ".idea",
  ".vscode",
]);
function filesUnder(root: string, folder = root): string[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (
      entry.isSymbolicLink() ||
      excluded.has(entry.name) ||
      entry.name.startsWith(".env")
    )
      return [];
    if (entry.name.startsWith(".") && entry.name !== ".github") return [];
    const path = resolve(folder, entry.name);
    return entry.isDirectory() ? filesUnder(root, path) : [path];
  });
}
export function markdownAnchors(markdown: string) {
  const ids = new Set<string>(),
    occurrences = new Map<string, number>();
  for (const match of withoutFences(markdown).matchAll(
    /^ {0,3}#{1,6}\s+(.+?)\s*#*\s*$/gm,
  )) {
    const base = match[1]!
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}_\-\s]/gu, "")
      .replace(/\s/g, "-");
    let count = occurrences.get(base) ?? 0;
    let id = count ? `${base}-${count}` : base;
    while (ids.has(id)) {
      count++;
      id = `${base}-${count}`;
    }
    occurrences.set(base, count);
    ids.add(id);
  }
  return ids;
}
function withoutFences(markdown: string) {
  return markdown.replace(
    /^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}(?:`{3,}|~{3,})\s*$/gm,
    "",
  );
}
function destinations(markdown: string) {
  const text = withoutFences(markdown),
    result: string[] = [];
  for (const match of text.matchAll(
    /!?\[[^\]\n]*\]\((<[^>]+>|[^)\s]+)(?:\s+["'][^"']*["'])?\)/g,
  ))
    result.push(match[1]!.replace(/^<|>$/g, ""));
  for (const match of text.matchAll(/^ {0,3}\[[^\]]+\]:\s*(<[^>]+>|\S+)/gm))
    result.push(match[1]!.replace(/^<|>$/g, ""));
  return result;
}
export function svgIssues(source: string): string[] {
  const errors: string[] = [];
  if (!/<svg\b[^>]*\bviewBox=["'][^"']+["']/.test(source))
    errors.push("SVG requires a viewBox");
  if (
    !/<title(?:\s[^>]*)?>[\s\S]+?<\/title>/.test(source) ||
    !/<desc(?:\s[^>]*)?>[\s\S]+?<\/desc>/.test(source)
  )
    errors.push("SVG requires accessible title and description");
  if (
    /<script\b|<foreignObject\b|<!DOCTYPE|<!ENTITY|\bon[a-z]+\s*=/i.test(source)
  )
    errors.push("SVG contains executable or external-entity markup");
  if (
    /(?:href|src)\s*=\s*["'](?!#)[^"']+/i.test(source) ||
    /url\(\s*["']?(?!#)[^)]/i.test(source) ||
    /@import|@font-face/i.test(source)
  )
    errors.push("SVG must not load external resources or fonts");
  const stack: string[] = [];
  let roots = 0;
  for (const tag of source.matchAll(
    /<\/?[A-Za-z][\w:-]*(?:\s+(?:[^<>"']|"[^"]*"|'[^']*')*)?\s*\/?>/g,
  )) {
    const value = tag[0],
      name = /^<\/?([\w:-]+)/.exec(value)?.[1];
    if (!name) continue;
    if (value.startsWith("</")) {
      if (stack.pop() !== name) errors.push(`SVG tag mismatch at ${name}`);
    } else {
      if (!stack.length) {
        roots++;
        if (name !== "svg") errors.push("SVG document root must be svg");
      }
      if (!value.endsWith("/>")) stack.push(name);
    }
  }
  if (stack.length) errors.push("SVG has unclosed tags");
  if (roots !== 1) errors.push("SVG requires exactly one document root");
  return errors;
}
export interface DocumentationResult {
  documents: number;
  links: number;
  svgAssets: number;
  inventoryFiles: number;
  errors: string[];
}
/** Local, deterministic and read-only. It neither contacts GitHub nor writes Git state. */
export function validateRepositoryDocs(
  root: string,
  checkInventory = true,
): DocumentationResult {
  root = resolve(root);
  const all = filesUnder(root),
    documents = all.filter((p) => extname(p) === ".md"),
    errors: string[] = [],
    linked = new Set<string>();
  let links = 0;
  for (const file of documents) {
    const source = readFileSync(file, "utf8"),
      label = relative(root, file);
    const opens = source.match(/<details(?:\s[^>]*)?>/g)?.length ?? 0,
      closes = source.match(/<\/details>/g)?.length ?? 0;
    if (opens !== closes) errors.push(`${label}: unbalanced details elements`);
    for (const target of destinations(source)) {
      if (/^(?:https?:|mailto:|tel:)/i.test(target)) continue;
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) {
        errors.push(`${label}: unsupported link scheme`);
        continue;
      }
      links++;
      const [path = "", fragment] = target.split("#", 2);
      let decoded: string, anchor: string | undefined;
      try {
        decoded = decodeURIComponent(path);
        anchor = fragment ? decodeURIComponent(fragment) : undefined;
      } catch {
        errors.push(`${label}: malformed encoded link`);
        continue;
      }
      const destination = decoded
        ? resolve(
            decoded.startsWith("/") ? root : dirname(file),
            decoded.replace(/^\//, ""),
          )
        : file;
      if (destination !== root && !destination.startsWith(root + sep)) {
        errors.push(`${label}: link leaves repository`);
        continue;
      }
      if (!existsSync(destination)) {
        errors.push(`${label}: missing path ${relative(root, destination)}`);
        continue;
      }
      const actual = realpathSync(destination),
        actualRoot = realpathSync(root);
      if (actual !== actualRoot && !actual.startsWith(actualRoot + sep)) {
        errors.push(`${label}: symlink target leaves repository`);
        continue;
      }
      if (
        /(?:^|\/)\.env(?:\.|$)/.test(relative(root, destination)) &&
        !destination.endsWith(".env.example")
      ) {
        errors.push(
          `${label}: private environment files must not be documentation links`,
        );
        continue;
      }
      linked.add(destination);
      if (
        anchor &&
        extname(destination) === ".md" &&
        !markdownAnchors(readFileSync(destination, "utf8")).has(anchor)
      )
        errors.push(
          `${label}: missing anchor ${relative(root, destination)}#${anchor}`,
        );
      if (
        anchor &&
        /^L\d+(?:-L\d+)?$/.test(anchor) &&
        statSync(destination).isFile() &&
        extname(destination) !== ".md"
      ) {
        const last = Number(anchor.match(/\d+/g)?.at(-1));
        if (last > readFileSync(destination, "utf8").split("\n").length)
          errors.push(`${label}: source line anchor out of bounds`);
      }
    }
  }
  const svg = all.filter(
    (p) =>
      relative(root, p).startsWith(`docs${sep}assets${sep}`) &&
      p.endsWith(".svg"),
  );
  for (const file of svg)
    for (const issue of svgIssues(readFileSync(file, "utf8")))
      errors.push(`${relative(root, file)}: ${issue}`);
  let inventoryFiles = 0;
  if (checkInventory) {
    const map = resolve(root, "docs/REPOSITORY-MAP.md");
    if (!existsSync(map))
      errors.push("docs/REPOSITORY-MAP.md: required inventory missing");
    else {
      const mapLinks = new Set(
        destinations(readFileSync(map, "utf8"))
          .filter((p) => !/^[a-z]+:/i.test(p))
          .map((p) =>
            resolve(dirname(map), decodeURIComponent(p.split("#")[0]!)),
          ),
      );
      const important = all.filter((p) => {
        const local = relative(root, p).split(sep).join("/");
        return /^(?:frontend\/(?:src|dev|tests)\/.*\.(?:ts|tsx|css)|backend\/src\/.*\.(?:java|properties)|scripts\/.*\.ts|[^/]+\.ts)$/.test(
          local,
        );
      });
      inventoryFiles = important.length;
      for (const file of important)
        if (!mapLinks.has(file))
          errors.push(
            `docs/REPOSITORY-MAP.md: undocumented source ${relative(root, file)}`,
          );
    }
    for (const file of [
      "README.md",
      "AGENTS.md",
      "CONTRIBUTING.md",
      "CHANGELOG.md",
      "docs/README.md",
      "docs/SETUP.md",
      "frontend/README.md",
      "backend/README.md",
    ])
      if (!existsSync(resolve(root, file)))
        errors.push(`Required documentation missing: ${file}`);
  }
  return {
    documents: documents.length,
    links,
    svgAssets: svg.length,
    inventoryFiles,
    errors,
  };
}
if (import.meta.main) {
  const result = validateRepositoryDocs(
    fileURLToPath(new URL("../", import.meta.url)),
  );
  if (result.errors.length) {
    for (const error of result.errors) console.error(error);
    process.exitCode = 1;
  }
  console.log(
    `${result.errors.length ? "FAIL" : "PASS"}: ${result.documents} documents, ${result.links} local links, ${result.inventoryFiles} inventoried sources, ${result.svgAssets} SVG assets`,
  );
}
