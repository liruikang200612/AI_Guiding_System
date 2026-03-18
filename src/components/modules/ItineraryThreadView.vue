<script setup lang="ts">
import { computed } from 'vue'
import { jinshaMuseumMap } from '../../data/jinshaMuseumMap'

interface TimelineNode {
  id: string
  time: string
  title: string
  zoneId: string
  duration: number
}

const props = defineProps<{
  accentClass: string
  routeByFloor: Record<string, string[]>
}>()

const emit = defineEmits<{
  (event: 'open-map-zone', zoneId: string): void
}>()

function toTimeText(totalMinutes: number) {
  const hour = Math.floor(totalMinutes / 60)
  const minute = totalMinutes % 60
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

const zoneById = computed(() => new Map(jinshaMuseumMap.zones.map((zone) => [zone.id, zone])))

const routeZoneIds = computed(() =>
  jinshaMuseumMap.floors.flatMap((floor) => props.routeByFloor[floor.id] ?? jinshaMuseumMap.recommendedRouteByFloor[floor.id] ?? []),
)

const nodes = computed<TimelineNode[]>(() => {
  let cursorMinutes = 9 * 60 + 30

  return routeZoneIds.value.map((zoneId, index) => {
    const zone = zoneById.value.get(zoneId)
    const duration = Math.max(8, Math.round((zone?.stayMinutes ?? 12) * 0.8))
    const node: TimelineNode = {
      id: `n-${zoneId}-${index}`,
      time: toTimeText(cursorMinutes),
      title: `${index + 1}. ${zone?.name ?? zoneId}`,
      zoneId,
      duration,
    }
    cursorMinutes += duration + 2
    return node
  })
})
</script>

<template>
  <section class="rounded-2xl border border-[var(--ui-line)] bg-[var(--ui-panel)] p-5 shadow-sm">
    <div class="mb-3 flex items-center justify-between">
      <h2 class="text-base font-semibold">行程脉络</h2>
      <span class="rounded-full px-2.5 py-1 text-xs text-white" :class="accentClass">动态路线</span>
    </div>
    <p class="mb-4 text-sm text-[var(--ui-muted)]">时间线已按当前路线自动重排，点击任意节点可联动地图定位。</p>

    <div class="space-y-3">
      <article
        v-for="node in nodes"
        :key="node.id"
        class="rounded-xl border border-[var(--ui-line)] bg-white p-3 transition hover:border-slate-900"
      >
        <div class="mb-1 flex items-start justify-between gap-3">
          <div>
            <p class="text-xs font-medium text-[var(--ui-muted)]">{{ node.time }}</p>
            <p class="text-sm font-semibold">{{ node.title }}</p>
          </div>
          <button
            class="rounded-lg border border-[var(--ui-line)] px-2.5 py-1 text-xs hover:bg-slate-50"
            @click="emit('open-map-zone', node.zoneId)"
          >
            地图定位
          </button>
        </div>
        <p class="text-xs text-[var(--ui-muted)]">停留 {{ node.duration }} 分钟</p>
      </article>
    </div>
  </section>
</template>
