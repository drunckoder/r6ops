<template>
  <div
    role="tablist"
    aria-label="Operator side"
    class="inline-grid w-full grid-cols-2 gap-1 rounded-xl border border-zinc-800 bg-zinc-900/90 p-1 sm:w-auto sm:min-w-[340px]"
  >
    <button
      v-for="(tab, index) in tabs"
      :id="`tab-${tab.id}`"
      :key="tab.id"
      :ref="(el) => setTabRef(el, index)"
      type="button"
      role="tab"
      :aria-selected="modelValue === tab.id"
      :aria-controls="`panel-${tab.id}`"
      :tabindex="modelValue === tab.id ? 0 : -1"
      class="flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold tracking-wide transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 lg:py-1.5"
      :class="getTabClasses(tab.id)"
      @click="$emit('update:modelValue', tab.id)"
      @keydown="onKeydown($event, index)"
    >
      <!-- Attackers emblem: crossed swords -->
      <svg
        v-if="tab.id === 'attackers'"
        class="h-4 w-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M14.5 17.5 3 6V3h3l11.5 11.5" />
        <path d="M13 19l6-6" />
        <path d="M16 16l4 4" />
        <path d="M19 21l2-2" />
        <path d="M14.5 6.5 18 3h3v3l-3.5 3.5" />
        <path d="M5 14l4 4" />
        <path d="M7 17l-3 3" />
        <path d="M3 19l2 2" />
      </svg>

      <!-- Defenders emblem: tactical shield -->
      <svg
        v-else
        class="h-4 w-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>

      <span>{{ tab.label }}</span>

      <span
        class="rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums transition-colors"
        :class="getBadgeClasses(tab)"
      >
        {{ tab.activeFilterCount > 0 ? `${tab.matchCount}/${tab.totalCount}` : tab.totalCount }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { ComponentPublicInstance } from "vue";

type SideId = "attackers" | "defenders";

interface SideTab {
  id: SideId;
  label: string;
  matchCount: number;
  totalCount: number;
  activeFilterCount: number;
}

const props = defineProps<{
  modelValue: SideId;
  tabs: SideTab[];
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: SideId): void;
}>();

const tabRefs: Array<HTMLButtonElement | null> = [];

const setTabRef = (el: Element | ComponentPublicInstance | null, index: number) => {
  tabRefs[index] = el instanceof HTMLButtonElement ? el : null;
};

const getTabClasses = (id: SideId): string => {
  const isActive = props.modelValue === id;
  if (!isActive) {
    return "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100";
  }
  return id === "attackers"
    ? "bg-attack-500/25 text-attack-200 ring-1 ring-inset ring-attack-400/55 shadow-sm"
    : "bg-defense-500/25 text-defense-200 ring-1 ring-inset ring-defense-400/55 shadow-sm";
};

const getBadgeClasses = (tab: SideTab): string => {
  const isActive = props.modelValue === tab.id;
  if (tab.activeFilterCount > 0) {
    return tab.id === "attackers"
      ? "bg-attack-500/35 text-attack-100"
      : "bg-defense-500/35 text-defense-100";
  }
  return isActive
    ? "bg-zinc-950/50 text-zinc-200"
    : "bg-zinc-800/80 text-zinc-400";
};

const onKeydown = (event: KeyboardEvent, currentIndex: number) => {
  let nextIndex: number | null = null;
  if (event.key === "ArrowRight") {
    nextIndex = (currentIndex + 1) % props.tabs.length;
  } else if (event.key === "ArrowLeft") {
    nextIndex = (currentIndex - 1 + props.tabs.length) % props.tabs.length;
  } else if (event.key === "Home") {
    nextIndex = 0;
  } else if (event.key === "End") {
    nextIndex = props.tabs.length - 1;
  }

  if (nextIndex !== null) {
    event.preventDefault();
    const nextTab = props.tabs[nextIndex];
    if (nextTab) {
      emit("update:modelValue", nextTab.id);
      tabRefs[nextIndex]?.focus();
    }
  }
};
</script>
