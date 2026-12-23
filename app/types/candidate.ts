import { z } from "zod";

export const contentSectionItemSchema = z.object({
  topic: z.string(),
  note: z.string().optional(),
  coverage: z.number(),
  position_tag: z.string().nullable(),
  position_type: z.enum(["pos", "neg", "mixed", "none"]),
  source: z.union([z.int(), z.array(z.int())]).nullable(), // index(es) into issues.links
});

export const contentSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  items: z.array(contentSectionItemSchema),
});

export const contentCandidateSchema = z.object({
  fiveFifthsId: z.string(),
  name: z.string(),
  state: z.string(),
  race: z.string(), // display name
  race_id: z.string(), // slug
  party: z.string(),
  primary: z.string().nullish(),
  office_sought: z.string(),
  district: z.string().nullable(),
  region: z.string(),
  incumbent: z.boolean(),
  debate_participant: z.boolean(),
  avatar_initials: z.string(),
  avatar_url: z.string().nullish(),
  ballot_order: z.number().optional(),
  issues: z.object({
    clarity: z.string(),
    sources_count: z.number(),
    sources_list: z.array(z.string()),
    last_updated: z.iso.date(),
    callout: z.string().optional(),
    data_note: z.string().optional(),
    links: z.array(z.object({
      label: z.string(),
      url: z.url(),
    })),
  }),
  sections: z.array(contentSectionSchema),
});

export type ContentCandidate = z.infer<typeof contentCandidateSchema>;
