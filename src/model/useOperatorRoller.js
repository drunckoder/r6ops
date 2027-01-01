import { computed, onBeforeUnmount, ref } from "vue";
function getRandomIndex(max) {
    if (max <= 1) {
        return 0;
    }
    if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
        const buffer = new Uint32Array(1);
        const limit = Math.floor(0x100000000 / max) * max;
        let value = 0;
        do {
            crypto.getRandomValues(buffer);
            value = buffer[0] ?? 0;
        } while (value >= limit);
        return value % max;
    }
    return Math.floor(Math.random() * max);
}
function prefersReducedMotion() {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function buildRollSequence(pool, winner, previousName) {
    if (pool.length <= 1) {
        return [winner];
    }
    if (pool.length === 2) {
        const other = pool.find((item) => item.name !== winner.name) ?? pool[0];
        const totalSteps = 8;
        const sequence = [];
        for (let i = 0; i < totalSteps; i++) {
            sequence.push((totalSteps - 1 - i) % 2 === 0 ? winner : other);
        }
        return sequence;
    }
    const totalSteps = pool.length === 3 ? 10 : 12;
    const recentWindow = Math.min(3, Math.max(1, pool.length - 2));
    const sequence = [];
    for (let i = 0; i < totalSteps - 1; i++) {
        const prevName = i === 0 ? previousName : sequence[i - 1]?.name;
        const isPenultimate = i === totalSteps - 2;
        const excluded = new Set();
        if (prevName) {
            excluded.add(prevName);
        }
        if (isPenultimate) {
            excluded.add(winner.name);
        }
        if (pool.length >= 5) {
            const start = Math.max(0, i - recentWindow);
            for (let j = start; j < i; j++) {
                const recent = sequence[j];
                if (recent) {
                    excluded.add(recent.name);
                }
            }
        }
        let candidates = pool.filter((item) => !excluded.has(item.name));
        if (candidates.length === 0) {
            candidates = pool.filter((item) => item.name !== prevName && (!isPenultimate || item.name !== winner.name));
        }
        if (candidates.length === 0) {
            candidates = pool;
        }
        sequence.push(candidates[getRandomIndex(candidates.length)]);
    }
    sequence.push(winner);
    return sequence;
}
export function useOperatorRoller(eligibleItems) {
    const isRolling = ref(false);
    const currentCandidate = ref(null);
    const selectedOperator = ref(null);
    const selectionSource = ref(null);
    const trailingNames = ref([]);
    const tickId = ref(0);
    const revealId = ref(0);
    const rollPoolSize = ref(0);
    let timeoutId = null;
    const clearTimer = () => {
        if (timeoutId !== null) {
            window.clearTimeout(timeoutId);
            timeoutId = null;
        }
    };
    const cancelRoll = () => {
        clearTimer();
        isRolling.value = false;
        currentCandidate.value = null;
        trailingNames.value = [];
        if (!selectedOperator.value) {
            selectionSource.value = null;
        }
    };
    const reset = () => {
        cancelRoll();
        selectedOperator.value = null;
        selectionSource.value = null;
        rollPoolSize.value = 0;
    };
    const select = (operator) => {
        if (operator.filteredOut) {
            return;
        }
        if (!isRolling.value && selectedOperator.value?.name === operator.name) {
            reset();
            return;
        }
        cancelRoll();
        selectedOperator.value = operator;
        selectionSource.value = "manual";
        rollPoolSize.value = 0;
        revealId.value += 1;
    };
    const roll = () => {
        const pool = eligibleItems.value;
        if (pool.length === 0 || isRolling.value) {
            return;
        }
        clearTimer();
        const previousWinnerName = selectedOperator.value?.name;
        const winner = pool[getRandomIndex(pool.length)];
        rollPoolSize.value = pool.length;
        if (prefersReducedMotion()) {
            isRolling.value = false;
            currentCandidate.value = winner;
            selectedOperator.value = winner;
            selectionSource.value = "roll";
            trailingNames.value = [];
            tickId.value += 1;
            revealId.value += 1;
            return;
        }
        if (pool.length === 1) {
            isRolling.value = true;
            selectedOperator.value = null;
            selectionSource.value = "roll";
            currentCandidate.value = winner;
            trailingNames.value = [];
            tickId.value += 1;
            timeoutId = window.setTimeout(() => {
                isRolling.value = false;
                selectedOperator.value = winner;
                selectionSource.value = "roll";
                trailingNames.value = [];
                revealId.value += 1;
                timeoutId = null;
            }, 160);
            return;
        }
        const sequence = buildRollSequence(pool, winner, previousWinnerName);
        isRolling.value = true;
        selectedOperator.value = null;
        selectionSource.value = "roll";
        trailingNames.value = [];
        const runStep = (index) => {
            const item = sequence[index];
            if (!item) {
                cancelRoll();
                return;
            }
            if (index > 0 && currentCandidate.value) {
                const previousName = currentCandidate.value.name;
                trailingNames.value = [
                    previousName,
                    ...trailingNames.value.filter((name) => name !== previousName && name !== item.name),
                ].slice(0, 2);
            }
            currentCandidate.value = item;
            tickId.value += 1;
            const t = sequence.length > 1 ? index / (sequence.length - 1) : 1;
            if (index >= sequence.length - 1) {
                isRolling.value = false;
                selectedOperator.value = winner;
                selectionSource.value = "roll";
                trailingNames.value = [];
                revealId.value += 1;
                timeoutId = null;
                return;
            }
            const delay = pool.length === 2
                ? Math.round(45 + 135 * Math.pow(t, 2.2))
                : Math.round(35 + 165 * Math.pow(t, 2.6));
            timeoutId = window.setTimeout(() => runStep(index + 1), delay);
        };
        runStep(0);
    };
    const displayedOperator = computed(() => isRolling.value ? currentCandidate.value : selectedOperator.value);
    const rollingOperatorName = computed(() => isRolling.value ? (currentCandidate.value?.name ?? null) : null);
    const selectedOperatorName = computed(() => !isRolling.value ? (selectedOperator.value?.name ?? null) : null);
    onBeforeUnmount(() => {
        clearTimer();
    });
    return {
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
        select,
        cancelRoll,
        reset,
    };
}
//# sourceMappingURL=useOperatorRoller.js.map