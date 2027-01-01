<template>
  <div class="flex flex-col gap-3">
    <div
      v-for="(options, filterType, groupIndex) in filterOptions"
      :key="filterType"
      :class="[
        filterType === 'speed'
          ? 'flex items-center justify-between gap-3'
          : 'flex flex-col gap-1.5',
        groupIndex > 0 ? 'border-t border-zinc-800/70 pt-3' : '',
      ]"
    >
      <span
        class="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-zinc-400"
      >
        {{ filterType }}
      </span>

      <div
        :class="
          filterType === 'speed'
            ? 'grid max-w-[236px] flex-1 grid-cols-3 gap-1.5 2xl:max-w-[280px]'
            : 'flex flex-wrap gap-1.5'
        "
      >
        <button
          v-for="option in options"
          :key="option.value"
          type="button"
          :aria-pressed="isSelected(filterType, option.value)"
          :aria-label="filterType === 'speed' ? `Speed ${option.label}` : undefined"
          class="group relative inline-flex cursor-pointer select-none items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-1 focus-visible:ring-offset-zinc-900 2xl:px-3 2xl:py-1.5 2xl:text-[13px]"
          :class="getChipClasses(filterType, option.value)"
          @click="toggleOption(filterType, option.value)"
        >
          <span>{{ option.label }}</span>
          <span
            v-if="filterType === 'speed'"
            class="inline-flex items-center gap-0.5"
            aria-hidden="true"
          >
            <span
              v-for="pip in 3"
              :key="pip"
              class="h-1.5 w-1.5 rounded-full transition-colors"
              :class="getSpeedPipClasses(filterType, option.value, pip)"
            />
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface FilterOption {
  value: string;
  label: string;
}

type FilterOptionsMap = Record<string, FilterOption[]>;
type ActiveFiltersMap = Record<string, string[]>;

const props = withDefaults(
  defineProps<{
    filters: ActiveFiltersMap;
    filterOptions: FilterOptionsMap;
    accent?: "attack" | "defense";
  }>(),
  {
    accent: "attack",
  }
);

const emit = defineEmits<{
  (e: "filter-changed", value: ActiveFiltersMap): void;
}>();

const isSelected = (filterType: string, value: string): boolean => {
  return props.filters[filterType]?.includes(value) ?? false;
};

const toggleOption = (filterType: string, value: string) => {
  const nextFilters: ActiveFiltersMap = {};
  for (const key of Object.keys(props.filterOptions)) {
    nextFilters[key] = [...(props.filters[key] ?? [])];
  }

  const current = nextFilters[filterType] ?? [];
  nextFilters[filterType] = current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value];

  emit("filter-changed", nextFilters);
};

const getChipClasses = (filterType: string, value: string): string => {
  if (!isSelected(filterType, value)) {
    return "border-zinc-700/80 bg-zinc-800/70 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-100";
  }
  return props.accent === "attack"
    ? "border-attack-500/80 bg-attack-500/25 text-attack-200 shadow-sm shadow-attack-500/15"
    : "border-defense-500/80 bg-defense-500/25 text-defense-200 shadow-sm shadow-defense-500/15";
};

const getSpeedPipClasses = (filterType: string, value: string, pip: number): string => {
  const speedValue = Number(value);
  const active = isSelected(filterType, value);
  if (pip <= speedValue) {
    if (!active) {
      return "bg-zinc-300";
    }
    return props.accent === "attack" ? "bg-attack-400" : "bg-defense-400";
  }
  return active ? "bg-zinc-600" : "bg-zinc-700";
};
</script>
