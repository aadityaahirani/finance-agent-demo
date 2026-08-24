import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync } from "fs";
import { join, resolve } from "path";

const ROOT = resolve(__dirname, "..");
const SRC = join(ROOT, "src");

/** Recursively get all files in a directory */
function getAllFiles(dir: string, ext?: string): string[] {
  const files: string[] = [];
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...getAllFiles(fullPath, ext));
    } else if (!ext || entry.name.endsWith(ext)) {
      files.push(fullPath);
    }
  }
  return files;
}

describe("Security: No credentials in source code", () => {
  const CREDENTIAL_PATTERNS = [
    /sk-ant-[a-zA-Z0-9]+/,
    /AIzaSy[a-zA-Z0-9_-]+/,
    /eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9/,
    /supabase_service_role_key/i,
    /finnhub_api_key/i,
    /smtp_app_password/i,
  ];

  const sourceFiles = getAllFiles(SRC);

  it("should not contain API key patterns in source files", () => {
    const violations: string[] = [];
    for (const file of sourceFiles) {
      if (file.includes("node_modules")) continue;
      const content = readFileSync(file, "utf-8");
      for (const pattern of CREDENTIAL_PATTERNS) {
        if (pattern.test(content)) {
          violations.push(`${file}: matches ${pattern}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });
});

describe("Security: Demo client makes no network requests", () => {
  it("demoClient.ts should not use fetch()", () => {
    const demoClientPath = join(SRC, "api", "demoClient.ts");
    const content = readFileSync(demoClientPath, "utf-8");

    // Should not contain fetch() calls
    // Allow the word "fetch" in comments or variable names, but not actual fetch() calls
    const fetchCalls = content.match(/\bfetch\s*\(/g);
    expect(fetchCalls).toBeNull();
  });

  it("demoClient.ts should not reference VITE_API_BASE_URL", () => {
    const demoClientPath = join(SRC, "api", "demoClient.ts");
    const content = readFileSync(demoClientPath, "utf-8");
    expect(content).not.toContain("VITE_API_BASE_URL");
  });

  it("demoClient.ts should only import from local fixtures", () => {
    const demoClientPath = join(SRC, "api", "demoClient.ts");
    const content = readFileSync(demoClientPath, "utf-8");

    const imports = content.match(/from\s+["']([^"']+)["']/g) ?? [];
    for (const imp of imports) {
      const path = imp.match(/from\s+["']([^"']+)["']/)?.[1];
      if (!path) continue;
      // All imports should be relative (./fixtures/...) — no external URLs or packages
      expect(path.startsWith("./") || path.startsWith("../")).toBe(true);
    }
  });
});

describe("Security: Production env contains no backend URLs", () => {
  it(".env.production should only set VITE_DEMO_MODE", () => {
    const envPath = join(ROOT, ".env.production");
    const content = readFileSync(envPath, "utf-8");

    // Should contain demo mode flag
    expect(content).toContain("VITE_DEMO_MODE=true");

    // Should not contain API URLs
    expect(content).not.toContain("VITE_API_BASE_URL");
    expect(content).not.toContain("localhost");
    expect(content).not.toContain("supabase");
  });
});

describe("Security: Build output scan (if build exists)", () => {
  const DIST = join(ROOT, "dist");

  it("build output should not contain credential patterns", () => {
    if (!existsSync(DIST)) {
      // Skip if no build exists
      return;
    }

    const jsFiles = getAllFiles(DIST, ".js");
    const violations: string[] = [];

    const BANNED_PATTERNS = [
      /supabase_anon_key/i,
      /supabase_service_role_key/i,
      /finnhub_api_key/i,
      /anthropic_api_key/i,
      /gemini_api_key/i,
      /smtp_app_password/i,
      /sk-ant-[a-zA-Z0-9]+/,
      /AIzaSy[a-zA-Z0-9_-]+/,
      /localhost:8000/,
    ];

    for (const file of jsFiles) {
      const content = readFileSync(file, "utf-8");
      for (const pattern of BANNED_PATTERNS) {
        if (pattern.test(content)) {
          violations.push(`${file}: matches ${pattern}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
