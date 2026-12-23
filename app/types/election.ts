import { z } from "zod";

export const contentElectionRace = z.object({
  id: z.string(),
  name: z.string(),
});

export const contentElectionSchema = z.object({
  region_code: z.string(),
  ocdId: z.string(),
  date: z.iso.date(),
  description: z.string(),
  type: z.string(),
  website: z.string(),
  guidancePhase: z.string(),
  fiveFifthsId: z.string(),
  voting: z.object({
    inPersonVotingAvailable: z.boolean(),
    mailBallotsSentAutomatically: z.boolean(),
    idUrl: z.url().nullish(),
    ballotpediaUrl: z.url().optional(),
    early: z.object({
      url: z.url(),
      startDate: z.iso.date().nullable(),
      endDate: z.iso.date().nullable(),
      varies: z.boolean(),
    }),
    byMail: z.object({
      idInstructions: z.string().optional(),
      explainerUrl: z.url(),
      deadline: z.object({
        postmarkedOrReceived: z.string().nullable(),
        date: z.iso.date(),
        ballotRequest: z.object({
          postmarkedOrReceived: z.string().nullable(),
          date: z.iso.date().nullable(),
          description: z.string().nullable(),
        }),
      }),
    }),
    inPerson: z.object({
      idRequiredAllVoters: z.boolean(),
      idInstructions: z.string().nullish(),
      electionDay: z.object({
        opening: z.string().nullable(),
        closing: z.string().nullable(),
      }),
    }),
  }),
  races: z.array(contentElectionRace).optional(),
});

export type ContentElection = z.infer<typeof contentElectionSchema>;
export type ContentElectionRace = z.infer<typeof contentElectionRace>;
