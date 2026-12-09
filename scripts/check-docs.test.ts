import { describe, expect, test } from "bun:test";
import {
  mkdtempSync,
  mkdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  markdownAnchors,
  svgIssues,
  validateRepositoryDocs,
} from "./check-docs";
function fixture(run: (root: string) => void) {
  const root = mkdtempSync(join(tmpdir(), "shiori-docs-test-"));
  try {
    run(root);
  } finally {
    rmSync(root, { recursive: true });
  }
}
describe("living documentation validator", () => {
  test("documentation cannot traverse a symlink or inspect a private environment link", () =>
    fixture((root) => {
      writeFileSync(
        join(root, "README.md"),
        "[Outside](outside.md)\n[Private](.env.local#L1)\n",
      );
      symlinkSync(join(root, ".."), join(root, "outside.md"));
      writeFileSync(join(root, ".env.local"), "FIXTURE_ONLY_NOT_REAL=\n");
      const issues = validateRepositoryDocs(root, false).errors.join("\n");
      expect(issues).toContain("symlink target leaves repository");
      expect(issues).toContain("private environment files");
    }));
  test("generated heading suffixes do not collide with existing suffixed headings", () => {
    expect([...markdownAnchors("# Foo\n# Foo-1\n# Foo\n")]).toEqual([
      "foo",
      "foo-1",
      "foo-2",
    ]);
    expect([...markdownAnchors("# Foo\n# Foo\n# Foo-1\n")]).toEqual([
      "foo",
      "foo-1",
      "foo-1-1",
    ]);
  });
  test("multiple SVG document roots and a non-SVG root are rejected", () => {
    const root = '<svg viewBox="0 0 1 1"><title>T</title><desc>D</desc></svg>';
    expect(svgIssues(`${root}<svg></svg>`)).toContain(
      "SVG requires exactly one document root",
    );
    expect(svgIssues(`<g>${root}</g>`)).toContain(
      "SVG document root must be svg",
    );
  });
  test("GitHub heading slugs support Unicode, punctuation and duplicates", () => {
    expect([
      ...markdownAnchors(
        "# SHIORI 栞\n## Same heading\n## Same heading\n## **Read** [this](file.md)\n```md\n## Hidden\n```\n",
      ),
    ]).toEqual(["shiori-栞", "same-heading", "same-heading-1", "read-this"]);
  });
  test("valid relative image, reference, anchor and encoded-space links pass", () =>
    fixture((root) => {
      mkdirSync(join(root, "docs"));
      writeFileSync(
        join(root, "README.md"),
        "[Guide](docs/My%20Guide.md#start)\n![Art](docs/art.svg)\n[Ref][g]\n[g]: docs/My%20Guide.md\n",
      );
      writeFileSync(
        join(root, "docs/My Guide.md"),
        "# Start\n[Home](../README.md)\n",
      );
      writeFileSync(join(root, "docs/art.svg"), "fixture");
      expect(validateRepositoryDocs(root, false).errors).toEqual([]);
    }));
  test("broken paths/anchors are rejected but fenced examples and external URLs are not fetched", () =>
    fixture((root) => {
      writeFileSync(
        join(root, "README.md"),
        "# Start\n[Missing](gone.md)\n[Anchor](#absent)\n[External](https://example.invalid/)\n```md\n[Example](not-real.md)\n```\n",
      );
      const result = validateRepositoryDocs(root, false);
      expect(result.errors).toHaveLength(2);
      expect(result.errors.join(" ")).toContain("gone.md");
      expect(result.errors.join(" ")).toContain("#absent");
    }));
  test("traversal, executable links and unmatched disclosure elements fail", () =>
    fixture((root) => {
      writeFileSync(
        join(root, "README.md"),
        "[Escape](../outside.md)\n[Bad](javascript:alert)\n<details>\n",
      );
      expect(validateRepositoryDocs(root, false).errors).toHaveLength(3);
    }));
  test("inventory coverage catches newly added unlisted sources", () =>
    fixture((root) => {
      mkdirSync(join(root, "docs"));
      mkdirSync(join(root, "frontend/src"), { recursive: true });
      writeFileSync(
        join(root, "frontend/src/new.ts"),
        "export const value = 1;",
      );
      writeFileSync(join(root, "docs/REPOSITORY-MAP.md"), "# Map\n");
      expect(
        validateRepositoryDocs(root).errors.some((e) =>
          e.includes("undocumented source frontend/src/new.ts"),
        ),
      ).toBe(true);
    }));
  test("self-contained accessible SVG passes; scripts, remote resources and malformed tags fail", () => {
    const valid =
      '<svg viewBox="0 0 10 10"><title>Art</title><desc>Description</desc><defs><linearGradient id="x"/></defs><rect width="10" height="10" fill="url(#x)"/></svg>';
    expect(svgIssues(valid)).toEqual([]);
    expect(
      svgIssues(valid.replace("</svg>", "<script>alert(1)</script></svg>"))
        .length,
    ).toBeGreaterThan(0);
    expect(
      svgIssues(valid.replace("url(#x)", "url(https://example.invalid/art)"))
        .length,
    ).toBeGreaterThan(0);
    expect(svgIssues(valid.replace("</svg>", "</g>")).length).toBeGreaterThan(
      0,
    );
  });
});
