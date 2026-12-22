import tailwindcss from "@tailwindcss/vite";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  telemetry: { enabled: true },
  devtools: { enabled: true },
  css: ["~/assets/css/main.css"],
  devServer: {
    port: 4007,
  },
  vite: {
    cacheDir: ".nuxt/.vite",
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: [
        "@vue/devtools-core",
        "@vue/devtools-kit",
        "lucide-vue-next",
        "luxon",
        "vue3-simple-icons",
      ],
    },
  },

  modules: [
    "@nuxtjs/i18n",
    "@pinia/nuxt",
    "@nuxt/eslint",
    "@nuxt/content",
    "@vueuse/nuxt",
    "nuxt-eslint-globals",
  ],
  vueuse: {
    ssrWidth: 390,
  },
  runtimeConfig: {
    public: {
      civicDebug: process.env.NUXT_PUBLIC_CIVIC_DEBUG,
    },
  },
  routeRules: {
    "/api/**": { cors: false },
  },

  i18n: {
    locales: [
      {
        code: "en",
        file: "en.json",
      },
      {
        code: "ar",
        file: "ar.json",
      },
      {
        code: "es",
        file: "es.json",
      },
      {
        code: "hi",
        file: "hi.json",
      },
      {
        code: "ko",
        file: "ko.json",
      },
      {
        code: "tl",
        file: "tl.json",
      },
      {
        code: "fa",
        file: "fa.json",
      },
      {
        code: "ja",
        file: "ja.json",
      },
      {
        code: "ru",
        file: "ru.json",
      },
      {
        code: "vi",
        file: "vi.json",
      },
      {
        code: "zh",
        file: "zh_Hans_CN.json",
      },
      {
        code: "zh-TW",
        file: "zh_Hans_TW.json",
      },
    ],
    defaultLocale: "en",
    strategy: "no_prefix",
  },

  content: {
    preview: {
      api: "https://api.nuxt.studio",
    },
  },

  compatibilityDate: "2025-04-23",
});
