<script setup lang="ts">
import { CheckCircle, Circle, CircleDot } from "@lucide/vue";

defineProps<{
  mobile?: boolean
}>();

const route = useRoute();

const { t } = useI18n();
const subPages = computed(() => [
  {
    page: "register",
    label: t("journeyPageRegisteredLabel"),
  },
  {
    page: "mailInBallot",
    label: t("journeyPageBallotLabel"),
  },
  {
    page: "getInformed",
    label: t("journeyPageGetInformedLabel"),
  },
  {
    page: "voteInPerson",
    label: t("journeyPageVoteNowLabel"),
  },
  {
    page: "ballotReturn",
    label: t("journeyPageDeliverLabel"),
  },
]);
const currentSub = computed(() => {
  return route.path.split("/").slice(-1)[0];
});

const isCurrentStep = (step: { page: string }) => step.page === currentSub.value;

// The server cannot see localStorage; reading it before mount causes hydration mismatches in the step icons
const afterMount = { initOnMounted: true };
const deliveredBallot = useLocalStorage(LOCAL_STORAGE_KEYS.VOTER_DELIVERED_BALLOT, false, afterMount);
const isInformed = useLocalStorage(LOCAL_STORAGE_KEYS.VOTER_INFORMED, false, afterMount);
const requestedBallot = useLocalStorage(LOCAL_STORAGE_KEYS.VOTER_REQUESTED_BALLOT, false, afterMount);
const isRegistered = useLocalStorage(LOCAL_STORAGE_KEYS.VOTER_REGISTERED, false, afterMount);
const iVoted = useLocalStorage(LOCAL_STORAGE_KEYS.VOTER_VOTED, false, afterMount);

function isCompleted(step: { page: string }) {
  switch (step.page) {
    case "register":
      return isRegistered.value;
    case "ballotReturn":
      return deliveredBallot.value;
    case "mailInBallot":
      return requestedBallot.value;
    case "getInformed":
      return isInformed.value;
    case "voteInPerson":
      return iVoted.value;
    default:
      return false;
  }
}
</script>

<template>
  <nav v-if="mobile">
    <ul>
      <li v-for="(step) in subPages" :key="step.page">
        <NuxtLink
            :to="`/journey/${step.page}`"
            class="text-xs"
            :class="{'menu-active': isCurrentStep(step)}"
        >
          <CheckCircle v-if="isCompleted(step)" class="size-4 p-0.5 rounded-full bg-success text-success-content" />
          <CircleDot v-else-if="isCurrentStep(step)" class="size-4" />
          <Circle v-else class="size-4" />
          <span>{{ step.label }}</span>
        </NuxtLink>
      </li>
    </ul>
  </nav>
  <nav v-else>
    <!-- Sits on the dark header bar: daisyUI's default menu colors (neutral / base-content) are nearly invisible there -->
    <ul
        class="menu menu-horizontal [--menu-active-bg:var(--color-secondary)] [--menu-active-fg:var(--color-secondary-content)] [--color-base-content:var(--color-neutral-content)]"
    >
    <li v-for="(step) in subPages" :key="step.page">
      <NuxtLink
          :to="`/journey/${step.page}`"
          class="transition-colors duration-100"
          :class="{
          'menu-active': isCurrentStep(step),
        }"
      >
        <CheckCircle v-if="isCompleted(step)" class="size-4 p-0.5 rounded-full bg-success text-success-content" />
        <CircleDot v-else-if="isCurrentStep(step)" class="size-4" />
        <Circle v-else class="size-4" />
        <span>{{ step.label }}</span>
      </NuxtLink>
    </li>
    </ul>
  </nav>
</template>
