<template>
  <div class="grid grid-cols-7 auto-rows-fr gap-1 sm:gap-2 lg:h-full lg:min-h-0 lg:gap-2 xl:gap-2.5 2xl:gap-3">
    <button
      v-for="item in items"
      :key="item.name"
      type="button"
      :disabled="item.filteredOut"
      :aria-pressed="isSelected(item)"
      :title="formatTooltip(item)"
      class="group relative flex min-h-0 w-full min-w-0 select-none flex-col items-center justify-center rounded-md border p-0.5 text-center focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-1 focus-visible:ring-offset-zinc-950 sm:rounded-lg sm:p-1.5 lg:h-full xl:p-2 2xl:p-2.5"
      :class="[getTransitionClasses(item), getCardClasses(item)]"
      @click="onSelect(item)"
    >
      <!-- Selected indicator pip -->
      <span
        v-if="isSelected(item)"
        class="pointer-events-none absolute right-1 top-1 h-1.5 w-1.5 rounded-full shadow-sm sm:right-1.5 sm:top-1.5 sm:h-2 sm:w-2"
        :class="
          accent === 'attack'
            ? 'bg-attack-400 shadow-attack-400/80'
            : 'bg-defense-400 shadow-defense-400/80'
        "
        aria-hidden="true"
      />

      <div class="flex aspect-square w-full items-center justify-center lg:aspect-auto lg:min-h-0 lg:flex-1">
        <div
          v-if="item.icon && typeof item.icon === 'string'"
          class="flex h-full w-full items-center justify-center [&>svg]:h-full [&>svg]:w-full"
          v-html="item.icon"
        />
        <div
          v-else
          class="flex aspect-square max-h-full max-w-full items-center justify-center rounded bg-zinc-800 text-[10px] font-bold text-zinc-500 sm:text-xs"
        >
          {{ item.name.slice(0, 2).toUpperCase() }}
        </div>
      </div>

      <span
        class="mt-0.5 w-full shrink-0 truncate text-center text-[9px] font-medium leading-tight tracking-tight transition-colors sm:mt-1 sm:text-[11px] xl:text-xs 2xl:text-[13px]"
        :class="getLabelClasses(item)"
      >
        {{ item.name }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { Item } from "@/model/Item";

const props = withDefaults(
  defineProps<{
    items: Item[];
    accent?: "attack" | "defense";
    hasActiveFilters?: boolean;
    featureLabels?: Record<string, string>;
    isRolling?: boolean;
    rollingOperatorName?: string | null;
    trailingOperatorNames?: string[];
    selectedOperatorName?: string | null;
  }>(),
  {
    accent: "attack",
    hasActiveFilters: false,
    featureLabels: () => ({}),
    isRolling: false,
    rollingOperatorName: null,
    trailingOperatorNames: () => [],
    selectedOperatorName: null,
  }
);

const emit = defineEmits<{
  (e: "select", item: Item): void;
}>();

const onSelect = (item: Item) => {
  if (item.filteredOut) {
    return;
  }
  emit("select", item);
};

const isSelected = (item: Item): boolean => {
  return !props.isRolling && !item.filteredOut && props.selectedOperatorName === item.name;
};

const getTransitionClasses = (item: Item): string => {
  if (props.isRolling) {
    return props.rollingOperatorName === item.name
      ? "transition-none"
      : "transition-all duration-150";
  }
  return "transition-all duration-200";
};

const getCardClasses = (item: Item): string => {
  if (item.filteredOut) {
    return "cursor-default scale-[0.97] border-zinc-800/60 bg-zinc-900/40 opacity-15 grayscale";
  }

  if (props.isRolling) {
    if (props.rollingOperatorName === item.name) {
      return props.accent === "attack"
        ? "cursor-pointer z-10 scale-[1.06] border-attack-400 bg-attack-500/25 shadow-lg shadow-attack-500/35 ring-2 ring-attack-400/70"
        : "cursor-pointer z-10 scale-[1.06] border-defense-400 bg-defense-500/25 shadow-lg shadow-defense-500/35 ring-2 ring-defense-400/70";
    }
    if (props.trailingOperatorNames[0] === item.name) {
      return props.accent === "attack"
        ? "cursor-pointer border-attack-500/55 bg-attack-500/15 opacity-90"
        : "cursor-pointer border-defense-500/55 bg-defense-500/15 opacity-90";
    }
    if (props.trailingOperatorNames[1] === item.name) {
      return props.accent === "attack"
        ? "cursor-pointer border-attack-500/30 bg-zinc-900/80 opacity-70"
        : "cursor-pointer border-defense-500/30 bg-zinc-900/80 opacity-70";
    }
    return "cursor-pointer border-zinc-800/70 bg-zinc-900/50 opacity-45";
  }

  if (isSelected(item)) {
    return props.accent === "attack"
      ? "cursor-pointer z-10 border-attack-400 bg-gradient-to-b from-attack-500/30 to-zinc-900 shadow-lg shadow-attack-500/25 ring-2 ring-attack-400/80"
      : "cursor-pointer z-10 border-defense-400 bg-gradient-to-b from-defense-500/30 to-zinc-900 shadow-lg shadow-defense-500/25 ring-2 ring-defense-400/80";
  }

  if (props.selectedOperatorName) {
    if (props.hasActiveFilters) {
      return props.accent === "attack"
        ? "cursor-pointer border-attack-500/40 bg-zinc-900/70 opacity-50 hover:border-attack-400 hover:bg-zinc-800/90 hover:opacity-100"
        : "cursor-pointer border-defense-500/40 bg-zinc-900/70 opacity-50 hover:border-defense-400 hover:bg-zinc-800/90 hover:opacity-100";
    }
    return "cursor-pointer border-zinc-800 bg-zinc-900/70 opacity-50 hover:border-zinc-600 hover:bg-zinc-800/80 hover:opacity-100";
  }

  if (props.hasActiveFilters) {
    return props.accent === "attack"
      ? "cursor-pointer border-attack-500/70 bg-zinc-900 shadow-md shadow-attack-500/15 hover:border-attack-400 hover:bg-zinc-800/90"
      : "cursor-pointer border-defense-500/70 bg-zinc-900 shadow-md shadow-defense-500/15 hover:border-defense-400 hover:bg-zinc-800/90";
  }
  return "cursor-pointer border-zinc-800 bg-zinc-900/80 hover:border-zinc-600 hover:bg-zinc-800/80";
};

const getLabelClasses = (item: Item): string => {
  if (item.filteredOut) {
    return "text-zinc-500";
  }
  if (props.isRolling && props.rollingOperatorName === item.name) {
    return "font-semibold text-white";
  }
  if (isSelected(item)) {
    return props.accent === "attack"
      ? "font-semibold text-attack-200"
      : "font-semibold text-defense-200";
  }
  return "text-zinc-300 group-hover:text-white";
};

const formatTooltip = (item: Item): string => {
  const details = [`Speed ${item.speed}`];
  if (item.features.length > 0) {
    const labels = item.features.map(
      (feature) => props.featureLabels[feature] ?? feature
    );
    details.push(labels.join(", "));
  }
  return `${item.name} — ${details.join(" · ")}`;
};
</script>
