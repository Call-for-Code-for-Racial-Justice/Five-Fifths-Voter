import yaml from "js-yaml";
import { DateTime } from "luxon";
import type { ContentCandidate } from "~/types/candidate";
import type { ContentElection } from "~/types/election";
import type { ContentProcedure } from "~/types/procedure";

/**
 * Read access to the curated content. The YAML in content/ is bundled as Nitro server assets (see nuxt.config.ts) and
 * kept in memory. It is validated by scripts/validate-content.ts in CI and before builds, not here.
 *
 * Only this file knows where the data lives, so a hosted database can replace it without changing the API routes.
 */
interface Collections {
  procedures: ContentProcedure
  elections: ContentElection
  candidates: ContentCandidate
}

/** Elections stay "upcoming" for this long after election day */
const UPCOMING_GRACE_DAYS = 7;

const cache = new Map<keyof Collections, Promise<unknown[]>>();

async function readCollection(name: keyof Collections) {
  const storage = useStorage("assets:content");
  const keys = (await storage.getKeys(name)).filter(key => /\.ya?ml$/.test(key)).sort();
  return Promise.all(keys.map(async (key) => {
    const raw = await storage.getItemRaw(key);
    return yaml.load(typeof raw === "string" ? raw : new TextDecoder().decode(raw));
  }));
}

function getCollection<K extends keyof Collections>(name: K): Promise<Collections[K][]> {
  let items = cache.get(name);
  if (!items) {
    items = readCollection(name);
    // Always re-read in dev so YAML edits show up without a restart
    if (!import.meta.dev) {
      cache.set(name, items);
      items.catch(() => cache.delete(name));
    }
  }
  return items as Promise<Collections[K][]>;
}

const sameState = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export async function getProcedure(state: string) {
  return (await getCollection("procedures")).find(p => sameState(p.region_code, state));
}

export async function listElections({ state, upcoming = false }: { state: string, upcoming?: boolean }) {
  const cutoff = upcoming ? DateTime.now().minus({ days: UPCOMING_GRACE_DAYS }).toISODate() : "";
  return (await getCollection("elections"))
    .filter(e => sameState(e.region_code, state) && e.date >= cutoff)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getElection(id: string) {
  return (await getCollection("elections")).find(e => e.fiveFifthsId === id);
}

export async function listCandidates(raceId: string) {
  return (await getCollection("candidates"))
    .filter(c => c.race_id === raceId)
    .sort((a, b) => (a.ballot_order ?? Number.MAX_SAFE_INTEGER) - (b.ballot_order ?? Number.MAX_SAFE_INTEGER));
}

/** The same person can be in several races (primary, runoff, general), so pass the race when it is known */
export async function getCandidate(id: string, raceId?: string) {
  return (await getCollection("candidates")).find(c => c.fiveFifthsId === id && (!raceId || c.race_id === raceId));
}
