<template>
  <div class="flex min-h-screen flex-col bg-zinc-950 p-2 text-zinc-100 sm:p-3 lg:h-dvh lg:min-h-[600px] lg:p-3">
    <!-- Unified Greedy Main UI Frame -->
    <div
      class="flex w-full flex-1 flex-col rounded-xl border border-zinc-800/90 bg-zinc-900/55 shadow-2xl lg:min-h-0 lg:overflow-hidden"
    >
      <!-- Attached Workspace Top Bar with Side Switcher -->
      <header
        class="sticky top-0 z-20 flex shrink-0 flex-col items-center gap-2 rounded-t-xl border-b border-zinc-800/80 bg-zinc-900/90 px-3 py-2 backdrop-blur-md sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:px-4 lg:static"
      >
        <div class="flex items-center gap-2 sm:justify-self-start">
          <span
            class="inline-block h-2.5 w-2.5 rounded-sm transition-colors duration-200"
            :class="activeTab === 'attackers' ? 'bg-attack-500' : 'bg-defense-500'"
            aria-hidden="true"
          />
          <h1 class="text-sm font-bold uppercase tracking-widest text-zinc-100 sm:text-base">
            R6 <span class="font-medium text-zinc-400">Ops</span>
          </h1>
        </div>

        <SideSwitcher
          v-model="activeTab"
          :tabs="tabs"
          class="sm:justify-self-center"
        />

        <p class="hidden text-xs text-zinc-400 sm:block sm:justify-self-end">
          <template v-if="activeStats.activeFilterCount > 0">
            Showing
            <span class="font-semibold text-zinc-100 tabular-nums">{{ activeStats.matchCount }}</span>
            of
            <span class="tabular-nums">{{ activeStats.totalCount }}</span>
            {{ activeTab }}
          </template>
          <template v-else>
            <span class="font-semibold text-zinc-200 tabular-nums">{{ activeStats.totalCount }}</span>
            {{ activeTab }}
          </template>
        </p>
      </header>

      <!-- Main Tab Panels -->
      <main class="flex flex-1 flex-col lg:min-h-0">
        <div
          v-show="activeTab === 'attackers'"
          id="panel-attackers"
          role="tabpanel"
          aria-labelledby="tab-attackers"
          class="flex flex-1 flex-col lg:min-h-0"
        >
          <CategorySection
            title="Attackers"
            accent="attack"
            :items="attackersData.items"
            :filterOptions="attackersData.filterOptions"
            @stats-changed="updateStats('attackers', $event)"
          />
        </div>

        <div
          v-show="activeTab === 'defenders'"
          id="panel-defenders"
          role="tabpanel"
          aria-labelledby="tab-defenders"
          class="flex flex-1 flex-col lg:min-h-0"
        >
          <CategorySection
            title="Defenders"
            accent="defense"
            :items="defendersData.items"
            :filterOptions="defendersData.filterOptions"
            @stats-changed="updateStats('defenders', $event)"
          />
        </div>
      </main>
    </div>

    <!-- Compact Footer -->
    <footer class="shrink-0 px-2 pt-2 text-center text-[11px] text-zinc-500">
      <div class="space-y-0.5">
        <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-0.5 text-zinc-400">
          <p>
            <strong class="font-medium text-zinc-300">Icons:</strong>
            <a
              href="https://github.com/zerobertoo/r6operators"
              target="_blank"
              rel="noopener noreferrer"
              class="ml-1 text-zinc-300 underline decoration-zinc-600 underline-offset-2 transition-colors hover:text-white hover:decoration-zinc-400"
            >@zerobertoo/r6operators</a>
          </p>
          <p>
            <strong class="font-medium text-zinc-300">Source code:</strong>
            <a
              href="https://github.com/drunckoder/r6ops"
              target="_blank"
              rel="noopener noreferrer"
              class="ml-1 text-zinc-300 underline decoration-zinc-600 underline-offset-2 transition-colors hover:text-white hover:decoration-zinc-400"
            >@drunckoder/r6ops</a>
          </p>
          <p>
            <strong class="font-medium text-zinc-300">Data Collection:</strong> None
          </p>
        </div>
        <p class="leading-snug text-zinc-500">
          <strong class="font-medium text-zinc-400">Copyright Notice:</strong>
          This project is not affiliated with Ubisoft. All trademarks and registered trademarks are the property of their respective owners. All artwork and character designs are the property of their respective owners.
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import CategorySection from "./components/CategorySection.vue";
import SideSwitcher from "./components/SideSwitcher.vue";
import { attackersData, defendersData } from "@/data/data";

type SideId = "attackers" | "defenders";

interface CategoryStats {
  matchCount: number;
  totalCount: number;
  activeFilterCount: number;
}

interface SideTab extends CategoryStats {
  id: SideId;
  label: string;
}

const activeTab = ref<SideId>("attackers");

const statsBySide = reactive<Record<SideId, CategoryStats>>({
  attackers: {
    matchCount: attackersData.items.length,
    totalCount: attackersData.items.length,
    activeFilterCount: 0,
  },
  defenders: {
    matchCount: defendersData.items.length,
    totalCount: defendersData.items.length,
    activeFilterCount: 0,
  },
});

const updateStats = (side: SideId, stats: CategoryStats) => {
  statsBySide[side] = stats;
};

const activeStats = computed<CategoryStats>(() => statsBySide[activeTab.value]);

const tabs = computed<SideTab[]>(() => [
  {
    id: "attackers",
    label: "Attackers",
    ...statsBySide.attackers,
  },
  {
    id: "defenders",
    label: "Defenders",
    ...statsBySide.defenders,
  },
]);
</script>
