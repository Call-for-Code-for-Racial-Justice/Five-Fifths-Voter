import { z } from "zod";

export const contentProcedureSchema = z.object({
  region_code: z.string(),
  region: z.string(),
  early_voting: z.object({
    available: z.boolean(),
    id_needed: z.boolean(),
    more_link: z.string(),
  }),
  register: z.object({
    election_day: z.boolean(),
    online: z.boolean(),
    under18: z.boolean(),
    under18key: z.string().optional(), // i18n key or text; pages fall back to "yes"
    formerlyIncarcerated: z.boolean().optional(),
    youth_link: z.url().nullish(),
    felon_link: z.url().nullish(),
    mail_link: z.url().nullish(),
    online_link: z.url().nullish(),
    change_party_link: z.url().nullish(),
    check_link: z.url().nullish(),
    more_link: z.url().nullish(),
  }),
  mail_in: z.object({
    any_reason: z.boolean(),
    without_notary: z.boolean(),
    id_needed: z.boolean(),
    dropoff: z.boolean(),
    dropoff_link: z.url().nullish(),
    id_explainer: z.string().nullish(),
    id_link: z.url().nullish(),
    request_link: z.url().nullish(),
    track_link: z.url().nullish(),
    more_link: z.url().nullish(),
  }),
});

export type ContentProcedure = z.infer<typeof contentProcedureSchema>;
