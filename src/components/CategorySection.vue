<template>
  <section
    class="flex flex-1 flex-col lg:grid lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_clamp(340px,calc(100vw_-_1.22_*_max(100dvh,600px)_+_128px),45vw)]"
  >
    <h2 class="sr-only">{{ title }}</h2>

    <!-- Left Panel: Operators Roster -->
    <div
      class="order-2 flex flex-1 flex-col p-2.5 sm:p-3 lg:order-1 lg:min-h-0 lg:p-3.5 2xl:p-4"
    >
      <!-- Operator Grid + Zero-Shift Empty State Overlay -->
      <div class="relative flex flex-1 flex-col lg:min-h-0">
        <ItemList
          class="lg:min-h-0 lg:flex-1"
          :items="filteredItems"
          :accent="accent"
          :hasActiveFilters="activeFilterCount > 0"
          :featureLabels="featureLabels"
          :isRolling="isRolling"
          :rollingOperatorName="rollingOperatorName"
          :trailingOperatorNames="trailingNames"
          :selectedOperatorName="selectedOperatorName"
          @select="handleSelect"
        />

        <!-- Empty Match Overlay -->
        <div
          v-if="activeFilterCount > 0 && matchCount === 0"
          class="absolute inset-0 z-10 flex items-center justify-center p-4"
        >
          <div
            class="flex flex-col items-center gap-2.5 rounded-xl border border-zinc-700/80 bg-zinc-950/90 px-5 py-4 text-center shadow-2xl backdrop-blur-sm"
          >
            <p class="text-sm font-medium text-zinc-200">
              No {{ title.toLowerCase() }} match the selected filters.
            </p>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
              :class="
                accent === 'attack'
                  ? 'border-attack-500/60 bg-attack-500/20 text-attack-200 hover:border-attack-400 hover:bg-attack-500/30 hover:text-white'
                  : 'border-defense-500/60 bg-defense-500/20 text-defense-200 hover:border-defense-400 hover:bg-defense-500/30 hover:text-white'
              "
              @click="clearFilters"
            >
              Reset filters
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Panel: Filters, Operator Info, and Random Operator Roll -->
    <aside
      class="order-1 flex flex-col border-b border-zinc-800/80 bg-zinc-900/50 md:grid md:grid-cols-2 lg:order-2 lg:flex lg:min-h-0 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-l"
      :aria-label="`${title} controls and tools`"
    >
      <!-- Filter Controls Section -->
      <div class="p-3 sm:p-3.5 2xl:p-4">
        <div class="mb-2.5 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <h3 class="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
              Filters
            </h3>
            <span
              v-if="activeFilterCount > 0"
              class="rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums"
              :class="
                accent === 'attack'
                  ? 'bg-attack-500/25 text-attack-300'
                  : 'bg-defense-500/25 text-defense-300'
              "
            >
              {{ activeFilterCount }} active
            </span>
          </div>

          <button
            v-if="activeFilterCount > 0"
            type="button"
            class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-zinc-700/80 bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-zinc-300 transition-all duration-150 hover:border-zinc-600 hover:bg-zinc-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
            @click="clearFilters"
          >
            <svg
              class="h-3 w-3"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
            Clear
          </button>
        </div>

        <FilterToggles
          :filters="filters"
          :filterOptions="filterOptions"
          :accent="accent"
          @filter-changed="onFilterChanged"
        />
      </div>

      <!-- Operator Info & Random Operator Roll Section -->
      <div class="border-t border-zinc-800/80 p-3 sm:p-3.5 md:border-l md:border-t-0 lg:border-l-0 lg:border-t 2xl:p-4">
        <!-- Screen-reader announcement for selected or rolled operator -->
        <p class="sr-only" role="status" aria-live="polite">
          <template v-if="!isRolling && selectedOperator">
            {{ selectionSource === "roll" ? "Selected random operator" : "Selected operator" }}:
            {{ selectedOperator.name }}, Speed {{ selectedOperator.speed }}.
          </template>
        </p>

        <RollSpotlight
          :operator="displayedOperator"
          :isRolling="isRolling"
          :selectionSource="selectionSource"
          :tickId="tickId"
          :revealId="revealId"
          :poolSize="rollPoolSize"
          :eligibleCount="matchCount"
          :hasActiveFilters="activeFilterCount > 0"
          :rolledWithFilters="rolledWithFilters"
          :sideLabel="title"
          :accent="accent"
          :featureLabels="featureLabels"
          :activeFeatures="filters.features"
          :activeSpeeds="filters.speed"
          @roll="handleRoll"
        />
      </div>

      <!-- Reserved slot for upcoming Operator Info Panel -->
      <slot name="operator-info" />
    </aside>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import FilterToggles from "./FilterToggles.vue";
import ItemList from "./ItemList.vue";
import RollSpotlight from "./RollSpotlight.vue";
import { useFilters } from "@/model/useFilters";
import { useOperatorRoller } from "@/model/useOperatorRoller";
import type { Item } from "@/model/Item";
import type { FilterOptions } from "@/model/FilterOptions";

interface CategoryStats {
  matchCount: number;
  totalCount: number;
  activeFilterCount: number;
}

const props = withDefaults(
  defineProps<{
    title: string;
    items: Item[];
    filterOptions: FilterOptions;
    accent?: "attack" | "defense";
  }>(),
  {
    accent: "attack",
  }
);

const emit = defineEmits<{
  (e: "stats-changed", stats: CategoryStats): void;
}>();

const itemsRef = computed(() => props.items);
const filterOptionsRef = computed(() => props.filterOptions);
const { filters, updateFilters, filteredItems } = useFilters(itemsRef, filterOptionsRef);

const eligibleItems = computed(() =>
  filteredItems.value.filter((item) => !item.filteredOut)
);

const totalCount = computed(() => filteredItems.value.length);
const matchCount = computed(() => eligibleItems.value.length);
const activeFilterCount = computed(
  () => filters.value.features.length + filters.value.speed.length
);

const {
  isRolling,
  displayedOperator,
  selectedOperator,
  selectionSource,
  rollingOperatorName,
  selectedOperatorName,
  trailingNames,
  tickId,
  revealId,
  rollPoolSize,
  roll,
  select: selectOperator,
  cancelRoll,
  reset: resetRoll,
} = useOperatorRoller(eligibleItems);

const rolledWithFilters = ref(false);

const handleRoll = () => {
  if (matchCount.value === 0 || isRolling.value) {
    return;
  }
  rolledWithFilters.value = activeFilterCount.value > 0;
  roll();
};

const handleSelect = (item: Item) => {
  rolledWithFilters.value = false;
  selectOperator(item);
};

const featureLabels = computed<Record<string, string>>(() => {
  return props.filterOptions.features.reduce(
    (acc, option) => {
      acc[option.value] = option.label;
      return acc;
    },
    {} as Record<string, string>
  );
});

const onFilterChanged = (nextFilters: Record<string, string[]>) => {
  updateFilters({
    features: nextFilters.features ?? [],
    speed: nextFilters.speed ?? [],
  });
};

const clearFilters = () => {
  updateFilters({ features: [], speed: [] });
};

watch(eligibleItems, (nextEligible) => {
  if (isRolling.value) {
    cancelRoll();
  }
  if (
    selectedOperator.value &&
    !nextEligible.some((item) => item.name === selectedOperator.value?.name)
  ) {
    resetRoll();
  }
});

watch(
  [matchCount, totalCount, activeFilterCount],
  ([matches, total, active]) => {
    emit("stats-changed", {
      matchCount: matches,
      totalCount: total,
      activeFilterCount: active,
    });
  },
  { immediate: true }
);
</script>
