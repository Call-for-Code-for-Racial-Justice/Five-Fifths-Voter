import type { z } from "zod";
import type { contentSectionItemSchema, contentSectionSchema } from "./candidate";

export type ContentSectionItem = z.infer<typeof contentSectionItemSchema>;
export type ContentSection = z.infer<typeof contentSectionSchema>;
