<script setup lang="ts">
import {
  FileText,
  Inbox,
  Mail,
  FileQuestion,
  BadgeCheck,
  PackageSearch,
  MapPin,
  Eraser,
  Vote,
} from "@lucide/vue";
import JourneyFAQ from "~/components/Journey/JourneyFAQ.vue";
import type { FAQ } from "~/types/faq";
import type { ContentProcedure } from "~/types/procedure";

// The server cannot see localStorage, so while hydrating wait until mount to read it or the page will not match
const storageOptions = { initOnMounted: useNuxtApp().isHydrating };
const deliveredBallot = useLocalStorage(LOCAL_STORAGE_KEYS.VOTER_DELIVERED_BALLOT, false, storageOptions);
const usaState = useLocalStorage(LOCAL_STORAGE_KEYS.USA_STATE, "", storageOptions);
const { t } = useI18n();

// uncomment this for local dev
// clearNuxtData(`procedures-${usaState.value}`);
const { data: content, status } = await useAsyncData<ContentProcedure>(
  () => `procedures-${usaState.value}`,
  () => {
    // console.log(`fetching procedures for ${usaState.value}`);
    return queryCollection("procedures").where("region_code", "=", usaState.value).first();
  },
);
const requestBallotLink = computed(() => content.value?.mail_in?.request_link ?? "https://www.vote.org/absentee-ballot/");
const trackBallotLink = computed(() => content.value?.mail_in?.track_link ?? "https://www.vote.org/ballot-tracker-tools/");
const idInfoLink = computed(() => content.value?.mail_in?.id_link ?? "https://www.ncsl.org/elections-and-campaigns/voter-id");
const dropoffLink = computed(() => content.value?.mail_in?.dropoff_link);
const infoLink = computed(() => content.value?.mail_in?.more_link ?? "https://www.usa.gov/voter-registration");

function yesNoMaybe(val: string | boolean | undefined, yes: string, no: string, maybe: string | undefined) {
  if (val === true) return yes;
  if (val === false) return no;
  return maybe || "";
}

const infoLinks = computed(() => [
  {
    title: t("absenteeTrack"),
    link: trackBallotLink.value,
    icon: PackageSearch,
  },
  {
    title: "Ballot dropoff locations",
    link: dropoffLink.value,
    icon: MapPin,
  },
  {
    title: "Voter id requirements",
    link: idInfoLink.value,
    icon: BadgeCheck,
  },
  {
    title: t("absenteeRequest"),
    link: requestBallotLink.value,
    icon: Mail,
  },
  {
    title: "Absentee ballot information",
    link: infoLink.value,
    icon: FileText,
  },
].filter(info => info.link));
const faqs: ComputedRef<FAQ[]> = computed(() => [
  {
    question: t("absenteeDropFaq"),
    answer: yesNoMaybe(content.value?.mail_in?.dropoff,
      "Yes, your state allows allows you to deliver your ballot in person.",
      t("no"), "Your state might allow you to drop off your ballot in person. Check the link for more information."),
    link: dropoffLink.value ?? infoLink.value,
    icon: Inbox,
  },
  {
    question: "How can I track my ballot?",
    answer: "You can track you ballot with your state's tracker.",
    link: trackBallotLink.value,
    icon: PackageSearch,
  },

  {
    question: "Was my ballot accepted?",
    answer: "Track your ballot to check the acceptance status?",
    link: trackBallotLink.value,
    icon: FileQuestion,
  },
  {
    question: "What happens if I made a mistake on my ballot?",
    answer: "Contact your local elections office. Your election office may contact you to help you \"cure\" your ballot. Look for an email, regular mail, or phone call from the elections office and respond as soon as possible.",
    link: infoLink.value,
    icon: Eraser,
  },
  {
    question: "Can I still vote in person after submitting my absentee ballot?",
    answer: "Contact your local elections office. Rules are different in every state but you can usually vote a provisional ballot. ",
    link: infoLink.value,
    icon: Vote,
  },
]);

</script>

<template>
  <div class="mt-1">

    <div class="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-3">
      <!-- Sidebar: Info Links -->
      <aside class="rounded-lg bg-base-200 p-4 shadow-md lg:col-span-1">
        <Transition>
          <div v-if="status === 'pending'" class="skeleton h-4 w-full"/>
          <h2 v-else-if="content" class="mb-4 text-xl font-semibold">Information Links</h2>
          <h2 v-else class="mb-4 font-semibold text-error">We don’t have a lot of details for your state or territory just yet, but here’s some general info to help you out.</h2>
        </Transition>
        <Transition>
          <div v-if="status === 'pending'" class="skeleton h-4 w-full"/>
          <ul v-else class="space-y-3">
            <li v-for="info in infoLinks" :key="info.title" class="flex items-center gap-2">
              <component :is="info.icon" class="size-5 text-primary" />
              <a :href="info.link" target="_blank" class="link link-hover">{{ info.title }}</a>
            </li>
          </ul>
        </Transition>
      </aside>

      <!-- Main Content: FAQs -->
      <section class="rounded-lg bg-base-200 p-4 shadow-md lg:col-span-2">
        <div class="mb-6 space-y-4">
          <JourneySelectState/>
          <div class="flex items-center">
            <label class="label">
              <input id="delivered-ballot" v-model="deliveredBallot" type="checkbox" class="checkbox checkbox-primary" >
              I dropped off my ballot or voted early
            </label>
          </div>
        </div>

        <h1 class="mb-6 text-2xl font-semibold">Frequently Asked Questions</h1>

        <Transition>
          <div v-if="status === 'pending'" class="skeleton h-4 w-full"/>
          <div v-else class="space-y-4">
            <JourneyFAQ :faqs="faqs"/>
          </div>
        </Transition>
      </section>
    </div>
  </div>
</template>
<style scoped lang="css">
.v-enter-active,
.v-leave-active {
  transition: opacity 0.5s ease;
}

.v-enter-from,
.v-leave-to {
  opacity: 0;
}
</style>
