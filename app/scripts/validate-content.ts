/**
 * Validate the curated YAML in content/ against the schemas in types/.
 * Run with `npm run validate:content -w app`. Exits non-zero when anything is invalid.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import yaml from "js-yaml";
import type { z } from "zod";
import { contentCandidateSchema } from "../types/candidate.ts";
import { contentElectionSchema } from "../types/election.ts";
import { contentProcedureSchema } from "../types/procedure.ts";

const contentDir = resolve(import.meta.dirname, "../content");
const errors: string[] = [];
const warnings: string[] = [];

function load<T extends z.ZodType>(collection: string, schema: T): { file: string, data: z.infer<T> }[] {
  const files = readdirSync(join(contentDir, collection), { recursive: true, encoding: "utf8" })
    .filter(name => /\.ya?ml$/.test(name))
    .sort()
    .map(name => join(collection, name));
  if (!files.length) errors.push(`${collection}: no YAML files found`);

  return files.flatMap((file) => {
    let raw: unknown;
    try {
      raw = yaml.load(readFileSync(join(contentDir, file), "utf8"));
    }
    catch (e) {
      errors.push(`${file}: ${(e as Error).message}`);
      return [];
    }
    const result = schema.safeParse(raw);
    if (result.success) return [{ file, data: result.data }];
    for (const issue of result.error.issues) {
      errors.push(`${file}: ${issue.path.join(".")}: ${issue.message}`);
    }
    return [];
  });
}

function checkUnique(entries: { file: string, key: string }[]) {
  const seen = new Map<string, string>();
  for (const { file, key } of entries) {
    const first = seen.get(key);
    if (first) errors.push(`${file}: duplicate of ${first} (${key})`);
    else seen.set(key, file);
  }
}

const procedures = load("procedures", contentProcedureSchema);
const elections = load("elections", contentElectionSchema);
const candidates = load("candidates", contentCandidateSchema);

checkUnique(procedures.map(({ file, data }) => ({ file, key: data.region_code.toLowerCase() })));
checkUnique(elections.map(({ file, data }) => ({ file, key: data.fiveFifthsId })));
checkUnique(candidates.map(({ file, data }) => ({ file, key: `${data.fiveFifthsId} in ${data.race_id}` })));

const raceIds = new Set(elections.flatMap(({ data }) => (data.races ?? []).map(race => race.id)));
for (const { file, data } of candidates) {
  if (!raceIds.has(data.race_id)) warnings.push(`${file}: race_id "${data.race_id}" is not listed in any election`);

  const { sources_count, sources_list, links } = data.issues;
  const linkCount = links.length;
  if (sources_count !== linkCount || sources_list.length !== linkCount) {
    errors.push(`${file}: issues: sources_count (${sources_count}), sources_list (${sources_list.length}) and links (${linkCount}) must all match`);
  }
  for (const section of data.sections) {
    for (const item of section.items) {
      for (const index of [item.source ?? []].flat()) {
        if (index < 0 || index >= linkCount) {
          errors.push(`${file}: ${section.id} / ${item.topic}: source ${index} is outside issues.links (0-${linkCount - 1})`);
        }
      }
    }
  }
}

for (const warning of warnings) console.warn(`warning: ${warning}`);
for (const error of errors) console.error(`error: ${error}`);
process.stdout.write(`Checked ${procedures.length} procedures, ${elections.length} elections, ${candidates.length} candidates: ${errors.length} errors, ${warnings.length} warnings\n`);
if (errors.length) process.exitCode = 1;
