<template>
  <div
    class="flex flex-col gap-2.5"
    role="region"
    :aria-label="`${sideLabel} operator info and random roll`"
  >
    <!-- Section Header -->
    <div class="flex items-center justify-between gap-2">
      <h3 class="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
        Operator Info
      </h3>

      <span class="text-[11px] text-zinc-500 tabular-nums">
        {{ headerPoolLabel }}
      </span>
    </div>

    <!-- Active Spotlight Stage (Rolling or Selected) -->
    <div
      v-if="operator"
      class="relative min-h-[149px] overflow-hidden rounded-xl border p-3 transition-colors duration-300 sm:min-h-[157px] 2xl:min-h-[165px]"
      :class="containerClasses"
    >
      <!-- Top Row: Icon Stage + Operator Name & Speed -->
      <div class="relative flex items-center gap-3">
        <!-- Tactical framed icon stage -->
        <div
          class="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-zinc-950/90 p-1.5 transition-all duration-200 sm:h-16 sm:w-16 2xl:h-[72px] 2xl:w-[72px]"
          :class="iconFrameClasses"
        >
          <!-- Tactical corner brackets -->
          <span
            class="pointer-events-none absolute left-1 top-1 h-2 w-2 border-l-2 border-t-2 transition-colors duration-200"
            :class="bracketClasses"
            aria-hidden="true"
          />
          <span
            class="pointer-events-none absolute right-1 top-1 h-2 w-2 border-r-2 border-t-2 transition-colors duration-200"
            :class="bracketClasses"
            aria-hidden="true"
          />
          <span
            class="pointer-events-none absolute bottom-1 left-1 h-2 w-2 border-b-2 border-l-2 transition-colors duration-200"
            :class="bracketClasses"
            aria-hidden="true"
          />
          <span
            class="pointer-events-none absolute bottom-1 right-1 h-2 w-2 border-b-2 border-r-2 transition-colors duration-200"
            :class="bracketClasses"
            aria-hidden="true"
          />

          <!-- Operator SVG -->
          <div
            :key="isRolling ? `tick-${tickId}` : 'selected-icon'"
            class="flex h-full w-full items-center justify-center [&>svg]:h-full [&>svg]:w-full"
            :class="isRolling ? 'animate-reel-tick' : ''"
          >
            <div
              v-if="operator.icon && typeof operator.icon === 'string'"
              class="flex h-full w-full items-center justify-center [&>svg]:h-full [&>svg]:w-full"
              v-html="operator.icon"
            />
            <span v-else class="text-sm font-bold text-zinc-400">
              {{ operator.name.slice(0, 2).toUpperCase() }}
            </span>
          </div>
        </div>

        <!-- Name + Speed -->
        <div class="min-w-0 flex-1">
          <div class="overflow-hidden">
            <p
              :key="isRolling ? `name-${tickId}` : `name-lock-${revealId}`"
              class="truncate text-lg font-bold tracking-tight text-white sm:text-xl 2xl:text-2xl"
              :class="isRolling ? 'animate-reel-name-tick' : 'animate-badge-reveal'"
            >
              {{ operator.name }}
            </p>
          </div>

          <div class="mt-1 flex items-center gap-2 text-xs">
            <span
              class="inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-[11px] font-medium"
              :class="isRolling ? 'border-zinc-700/70 bg-zinc-800/70 text-zinc-300' : getSpeedBadgeClasses()"
            >
              <span>Speed {{ operator.speed }}</span>
              <span class="inline-flex items-center gap-0.5" aria-hidden="true">
                <span
                  v-for="pip in 3"
                  :key="pip"
                  class="h-1.5 w-1.5 rounded-full"
                  :class="getSpeedPipClasses(pip, !isRolling && isSpeedMatched)"
                />
              </span>
            </span>
          </div>
        </div>
      </div>

      <!-- Full-Width Loadout Strip (fits cleanly even for 7-gadget operators) -->
      <div class="relative mt-2.5 min-h-[57px] border-t border-zinc-800/70 pt-2">
        <div
          v-if="isRolling"
          class="flex h-[22px] items-center text-[11px] text-zinc-500 tabular-nums"
        >
          {{ operator.features.length }}
          {{ operator.features.length === 1 ? "gadget" : "gadgets" }} in loadout
        </div>

        <div
          v-else
          :key="`meta-${revealId}`"
          class="animate-badge-reveal flex flex-wrap items-start gap-1"
        >
          <span
            v-for="feature in operator.features"
            :key="feature"
            class="rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4"
            :class="getFeatureBadgeClasses(feature)"
          >
            {{ featureLabels[feature] ?? feature }}
          </span>
        </div>
      </div>
    </div>

    <!-- Idle / Empty Stage -->
    <div
      v-else
      class="flex min-h-[149px] items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 p-3 sm:min-h-[157px] 2xl:min-h-[165px]"
    >
      <div v-if="eligibleCount === 0" class="text-center">
        <p class="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
          Pool empty
        </p>
        <p class="mt-0.5 text-sm font-semibold text-zinc-200">
          No eligible operators
        </p>
        <p class="mt-0.5 text-xs text-zinc-500">
          Clear or adjust filters to match operators.
        </p>
      </div>
    </div>

    <!-- Primary Roll Action -->
    <button
      type="button"
      :disabled="isRolling || eligibleCount === 0"
      :aria-busy="isRolling"
      :title="rollButtonTitle"
      class="group inline-flex w-full items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold tracking-wide transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 sm:text-sm 2xl:py-2.5"
      :class="rollButtonClasses"
      @click="$emit('roll')"
    >
      <svg
        class="h-4 w-4 shrink-0 transition-transform duration-200"
        :class="isRolling ? 'animate-dice-tumble' : 'group-hover:-rotate-12 group-hover:scale-110'"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <rect width="18" height="18" x="3" y="3" rx="3" />
        <circle cx="8.5" cy="8.5" r="1" fill="currentColor" stroke="none" />
        <circle cx="15.5" cy="8.5" r="1" fill="currentColor" stroke="none" />
        <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
        <circle cx="8.5" cy="15.5" r="1" fill="currentColor" stroke="none" />
        <circle cx="15.5" cy="15.5" r="1" fill="currentColor" stroke="none" />
      </svg>
      <span>{{ rollButtonLabel }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { Item } from "@/model/Item";
import type { SelectionSource } from "@/model/useOperatorRoller";

const props = withDefaults(
  defineProps<{
    operator: Item | null;
    isRolling: boolean;
    selectionSource?: SelectionSource | null;
    tickId: number;
    revealId: number;
    poolSize: number;
    eligibleCount: number;
    hasActiveFilters: boolean;
    rolledWithFilters: boolean;
    sideLabel: string;
    accent?: "attack" | "defense";
    featureLabels?: Record<string, string>;
    activeFeatures?: string[];
    activeSpeeds?: string[];
  }>(),
  {
    selectionSource: null,
    accent: "attack",
    featureLabels: () => ({}),
    activeFeatures: () => [],
    activeSpeeds: () => [],
  }
);

defineEmits<{
  (e: "roll"): void;
}>();

const isSpeedMatched = computed(() =>
  props.operator ? props.activeSpeeds.includes(props.operator.speed) : false
);

const headerPoolLabel = computed(() => {
  if (props.operator && (props.isRolling || props.selectionSource === "roll")) {
    const scope = props.rolledWithFilters ? "matching" : props.sideLabel.toLowerCase();
    return props.isRolling
      ? `from ${props.poolSize} ${scope}`
      : `1 of ${props.poolSize} ${scope}`;
  }
  const scope = props.hasActiveFilters ? "matching" : props.sideLabel.toLowerCase();
  return `${props.eligibleCount} ${scope}`;
});

const rollButtonLabel = computed(() => {
  if (props.isRolling) {
    return "Rolling...";
  }
  return props.operator && props.selectionSource === "roll"
    ? "Roll again"
    : "Roll random";
});

const rollButtonTitle = computed(() => {
  if (props.eligibleCount === 0) {
    return `No matching ${props.sideLabel.toLowerCase()} to roll from`;
  }
  if (props.hasActiveFilters) {
    return `Roll a random operator from ${props.eligibleCount} matching ${props.sideLabel.toLowerCase()}`;
  }
  return `Roll a random ${props.sideLabel.toLowerCase().slice(0, -1)}`;
});

const containerClasses = computed(() => {
  if (props.accent === "attack") {
    return props.isRolling
      ? "border-attack-500/45 bg-gradient-to-br from-attack-500/[0.16] via-zinc-950/80 to-zinc-950/90"
      : "border-attack-500/70 bg-gradient-to-br from-attack-500/[0.22] via-zinc-950/80 to-zinc-950/90 shadow-lg shadow-attack-500/15";
  }
  return props.isRolling
    ? "border-defense-500/45 bg-gradient-to-br from-defense-500/[0.16] via-zinc-950/80 to-zinc-950/90"
    : "border-defense-500/70 bg-gradient-to-br from-defense-500/[0.22] via-zinc-950/80 to-zinc-950/90 shadow-lg shadow-defense-500/15";
});

const iconFrameClasses = computed(() => {
  if (props.accent === "attack") {
    return props.isRolling
      ? "border-attack-500/55 shadow-md shadow-attack-500/20"
      : "border-attack-400/80 shadow-lg shadow-attack-500/25 ring-1 ring-attack-400/40";
  }
  return props.isRolling
    ? "border-defense-500/55 shadow-md shadow-defense-500/20"
    : "border-defense-400/80 shadow-lg shadow-defense-500/25 ring-1 ring-defense-400/40";
});

const bracketClasses = computed(() => {
  if (props.accent === "attack") {
    return props.isRolling ? "border-attack-500/65" : "border-attack-400";
  }
  return props.isRolling ? "border-defense-500/65" : "border-defense-400";
});

const rollButtonClasses = computed(() => {
  if (props.eligibleCount === 0) {
    return "cursor-not-allowed border-zinc-800 bg-zinc-900/60 text-zinc-600";
  }
  if (props.accent === "attack") {
    return props.isRolling
      ? "cursor-wait border-attack-500/70 bg-attack-500/30 text-attack-100"
      : "cursor-pointer border-attack-500/70 bg-attack-500/25 text-attack-100 shadow-sm shadow-attack-500/15 hover:border-attack-400 hover:bg-attack-500/35 hover:text-white active:scale-[0.98]";
  }
  return props.isRolling
    ? "cursor-wait border-defense-500/70 bg-defense-500/30 text-defense-100"
    : "cursor-pointer border-defense-500/70 bg-defense-500/25 text-defense-100 shadow-sm shadow-defense-500/15 hover:border-defense-400 hover:bg-defense-500/35 hover:text-white active:scale-[0.98]";
});

const getSpeedBadgeClasses = (): string => {
  if (!isSpeedMatched.value) {
    return "border-zinc-700/70 bg-zinc-800/80 text-zinc-200";
  }
  return props.accent === "attack"
    ? "border-attack-500/60 bg-attack-500/20 text-attack-200"
    : "border-defense-500/60 bg-defense-500/20 text-defense-200";
};

const getSpeedPipClasses = (pip: number, highlighted: boolean): string => {
  const speedValue = Number(props.operator?.speed ?? 0);
  if (pip <= speedValue) {
    if (highlighted) {
      return props.accent === "attack" ? "bg-attack-400" : "bg-defense-400";
    }
    return "bg-zinc-200";
  }
  return "bg-zinc-700";
};

const getFeatureBadgeClasses = (feature: string): string => {
  if (!props.activeFeatures.includes(feature)) {
    return "border-zinc-700/70 bg-zinc-800/80 text-zinc-300";
  }
  return props.accent === "attack"
    ? "border-attack-500/60 bg-attack-500/20 text-attack-200"
    : "border-defense-500/60 bg-defense-500/20 text-defense-200";
};
</script>
