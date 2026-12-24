import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const MIGRATION_PATH = path.resolve(
  process.cwd(),
  "supabase/migrations/20261223000001_initial_schema.sql"
);

const ALL_TABLES = [
  "slippers",
  "slipper_images",
  "colours",
  "slipper_colours",
  "slipper_sizes",
  "store_settings",
  "inquiry_logs",
  "admin_users",
] as const;

const CATALOGUE_AND_SETTINGS_TABLES = [
  "slippers",
  "slipper_images",
  "colours",
  "slipper_colours",
  "slipper_sizes",
  "store_settings",
] as const;

function readMigrationSql(): string {
  return fs.readFileSync(MIGRATION_PATH, "utf8");
}

function normalizeSql(sql: string): string {
  return sql
    .replace(/--.*$/gm, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function extractCreatePolicyStatements(normalizedSql: string): string[] {
  const matches = normalizedSql.match(/create policy\s+[\s\S]*?;/g);
  return matches ?? [];
}

describe("20261223000001_initial_schema.sql security & schema", () => {
  it("exists at supabase/migrations/20261223000001_initial_schema.sql", () => {
    expect(fs.existsSync(MIGRATION_PATH)).toBe(true);
  });

  it("defines all 8 tables in the public schema", () => {
    const sql = normalizeSql(readMigrationSql());

    for (const table of ALL_TABLES) {
      const pattern = new RegExp(
        `create table\\s+(?:if not exists\\s+)?public\\.${table}\\s*\\(`
      );
      expect(sql).toMatch(pattern);
    }
  });

  it("contains zero price, currency, or amount columns anywhere", () => {
    const sql = normalizeSql(readMigrationSql());

    expect(sql).not.toMatch(/\b(price|currency|amount|subtotal|discount)\b/);
  });

  it("enforces section check on slippers and singleton row check on store_settings", () => {
    const sql = normalizeSql(readMigrationSql());

    expect(sql).toMatch(/check\s*\(\s*section\s+in\s*\(\s*'male'\s*,\s*'female'\s*,\s*'unisex'\s*\)\s*\)/);
    expect(sql).toMatch(/id\s+int\s+primary key\s+check\s*\(\s*id\s*=\s*1\s*\)/);
  });

  it("configures updated_at triggers on slippers and store_settings", () => {
    const sql = normalizeSql(readMigrationSql());

    expect(sql).toMatch(/create trigger\s+\w+\s+before update on public\.slippers\b/);
    expect(sql).toMatch(/create trigger\s+\w+\s+before update on public\.store_settings\b/);
  });

  it("enables Row Level Security on all 8 tables", () => {
    const sql = normalizeSql(readMigrationSql());

    for (const table of ALL_TABLES) {
      const pattern = new RegExp(
        `alter table\\s+public\\.${table}\\s+enable row level security\\s*;`
      );
      expect(sql).toMatch(pattern);
    }
  });

  it("never uses auth.role() or user_metadata anywhere in SQL", () => {
    const rawSql = readMigrationSql();

    expect(rawSql).not.toMatch(/auth\.role\s*\(/i);
    expect(rawSql).not.toMatch(/user_metadata/i);
  });

  it("allows public SELECT (anon, authenticated) on catalogue tables and store_settings", () => {
    const sql = normalizeSql(readMigrationSql());
    const policies = extractCreatePolicyStatements(sql);

    for (const table of CATALOGUE_AND_SETTINGS_TABLES) {
      const selectPolicy = policies.find(
        (p) =>
          p.includes(`on public.${table} `) &&
          p.includes(" for select ") &&
          p.includes(" to anon, authenticated ")
      );
      expect(selectPolicy, `Missing public SELECT policy on public.${table}`).toBeDefined();
    }
  });

  it("restricts INSERT, UPDATE, DELETE on catalogue tables and store_settings to admin_users allowlist", () => {
    const sql = normalizeSql(readMigrationSql());
    const policies = extractCreatePolicyStatements(sql);
    const adminCheck =
      /exists\s*\(\s*select\s+1\s+from\s+public\.admin_users\s+where\s+user_id\s*=\s*\(\s*select\s+auth\.uid\(\)\s*\)\s*\)/;

    for (const table of CATALOGUE_AND_SETTINGS_TABLES) {
      for (const action of ["insert", "update", "delete"] as const) {
        const policy = policies.find(
          (p) =>
            p.includes(`on public.${table} `) &&
            p.includes(` for ${action} `) &&
            p.includes(" to authenticated ")
        );
        expect(
          policy,
          `Missing authenticated ${action.toUpperCase()} policy on public.${table}`
        ).toBeDefined();
        expect(policy).toMatch(adminCheck);

        if (action === "update") {
          expect(
            policy,
            `UPDATE policy on public.${table} must include both USING and WITH CHECK`
          ).toMatch(/\busing\s*\(.*\)\s*with check\s*\(/);
        }
      }
    }
  });

  it("allows authenticated users to SELECT only their own row in admin_users", () => {
    const sql = normalizeSql(readMigrationSql());
    const policies = extractCreatePolicyStatements(sql);

    const adminSelect = policies.find(
      (p) =>
        p.includes("on public.admin_users ") &&
        p.includes(" for select ") &&
        p.includes(" to authenticated ")
    );
    expect(adminSelect).toBeDefined();
    expect(adminSelect).toMatch(/\(\s*select\s+auth\.uid\(\)\s*\)\s*=\s*user_id/);
  });

  it("validates public inquiry_logs INSERT and restricts SELECT/DELETE to admin_users", () => {
    const sql = normalizeSql(readMigrationSql());
    const policies = extractCreatePolicyStatements(sql);
    const adminCheck =
      /exists\s*\(\s*select\s+1\s+from\s+public\.admin_users\s+where\s+user_id\s*=\s*\(\s*select\s+auth\.uid\(\)\s*\)\s*\)/;

    const insertPolicy = policies.find(
      (p) =>
        p.includes("on public.inquiry_logs ") &&
        p.includes(" for insert ") &&
        p.includes(" to anon, authenticated ")
    );
    expect(insertPolicy).toBeDefined();
    expect(insertPolicy).toContain("char_length(trim(customer_name)) > 0");
    expect(insertPolicy).toContain("jsonb_typeof(items_json) = 'array'");
    expect(insertPolicy).toContain("jsonb_array_length(items_json) > 0");
    expect(insertPolicy).toContain("char_length(trim(message_text)) > 0");

    for (const action of ["select", "delete"] as const) {
      const adminPolicy = policies.find(
        (p) =>
          p.includes("on public.inquiry_logs ") &&
          p.includes(` for ${action} `) &&
          p.includes(" to authenticated ")
      );
      expect(adminPolicy).toBeDefined();
      expect(adminPolicy).toMatch(adminCheck);
    }
  });

  it("creates public slipper-images storage bucket and all 4 scoped RLS policies", () => {
    const sql = normalizeSql(readMigrationSql());
    const policies = extractCreatePolicyStatements(sql);
    const adminCheck =
      /exists\s*\(\s*select\s+1\s+from\s+public\.admin_users\s+where\s+user_id\s*=\s*\(\s*select\s+auth\.uid\(\)\s*\)\s*\)/;

    expect(sql).toMatch(/insert into\s+storage\.buckets[\s\S]*?'slipper-images'/);

    const storageSelect = policies.find(
      (p) =>
        p.includes("on storage.objects ") &&
        p.includes(" for select ") &&
        p.includes(" to anon, authenticated ") &&
        p.includes("bucket_id = 'slipper-images'")
    );
    expect(storageSelect).toBeDefined();

    for (const action of ["insert", "update", "delete"] as const) {
      const policy = policies.find(
        (p) =>
          p.includes("on storage.objects ") &&
          p.includes(` for ${action} `) &&
          p.includes(" to authenticated ") &&
          p.includes("bucket_id = 'slipper-images'")
      );
      expect(
        policy,
        `Missing storage.objects ${action.toUpperCase()} policy for slipper-images`
      ).toBeDefined();
      expect(policy).toMatch(adminCheck);

      if (action === "update") {
        expect(policy).toMatch(/\busing\s*\(.*\)\s*with check\s*\(/);
      }
    }
  });
});
