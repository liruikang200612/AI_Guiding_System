<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useIntervalFn, useTransition } from '@vueuse/core'
import { jinshaMuseumMap } from '../../data/jinshaMuseumMap'

interface HeatPoint {
  id: string
  floorId: string
  zoneId: string
  x: number
  y: number
  intensity: number
}

const props = defineProps<{
  focusZoneId: string
  accentClass: string
  routeByFloor: Record<string, string[]>
}>()

const selectedFloorId = ref(jinshaMuseumMap.floors[0]?.id ?? 'f1')
const selectedZoneId = ref(props.focusZoneId || '')
const heatPoints = ref<HeatPoint[]>([])
const tick = ref(0)

watch(
  () => props.focusZoneId,
  (zoneId) => {
    if (!zoneId) return
    const zone = jinshaMuseumMap.zones.find((item) => item.id === zoneId)
    if (!zone) return
    selectedFloorId.value = zone.floorId
    selectedZoneId.value = zone.id
  },
  { immediate: true },
)

const floorZones = computed(() => jinshaMuseumMap.zones.filter((zone) => zone.floorId === selectedFloorId.value))

const routeForFloor = computed(
  () => props.routeByFloor[selectedFloorId.value] ?? jinshaMuseumMap.recommendedRouteByFloor[selectedFloorId.value] ?? [],
)

watch([selectedFloorId, routeForFloor], () => {
  if (!selectedZoneId.value || !floorZones.value.some((zone) => zone.id === selectedZoneId.value)) {
    selectedZoneId.value = routeForFloor.value[0] ?? floorZones.value[0]?.id ?? ''
  }
})

const selectedZone = computed(() => floorZones.value.find((zone) => zone.id === selectedZoneId.value) ?? floorZones.value[0])

const crowdByZone = computed(() => {
  const countMap: Record<string, number> = {}
  for (const point of heatPoints.value) {
    countMap[point.zoneId] = (countMap[point.zoneId] ?? 0) + 1
  }
  return countMap
})

function zoneCrowd(zoneId: string) {
  const liveCount = crowdByZone.value[zoneId] ?? 0
  if (liveCount <= 0) {
    return jinshaMuseumMap.zones.find((item) => item.id === zoneId)?.crowd ?? 0
  }
  return Math.min(100, Math.round(liveCount * 8 + 12))
}

const selectedZoneCrowd = computed(() => (selectedZone.value ? zoneCrowd(selectedZone.value.id) : 0))
const crowdSmooth = useTransition(selectedZoneCrowd, { duration: 360 })

const floorHeatPoints = computed(() => heatPoints.value.filter((point) => point.floorId === selectedFloorId.value))

const busiestZone = computed(() => {
  if (floorZones.value.length === 0) return undefined
  return [...floorZones.value].sort((a, b) => zoneCrowd(b.id) - zoneCrowd(a.id))[0]
})

const routePoints = computed(() => {
  const points = routeForFloor.value
    .map((zoneId) => floorZones.value.find((zone) => zone.id === zoneId))
    .filter((zone): zone is NonNullable<typeof zone> => Boolean(zone))
    .map((zone) => `${zone.x + zone.w / 2},${zone.y + zone.h / 2}`)
  return points.join(' ')
})

function switchFloor(floorId: string) {
  selectedFloorId.value = floorId
}

function heatClass(crowd: number) {
  if (crowd >= 70) return 'zone-hot'
  if (crowd >= 50) return 'zone-warm'
  return 'zone-cool'
}

function zoneLabelFontSize(zone: { w: number; h: number }) {
  const minDim = Math.min(zone.w, zone.h)
  const px = Math.round(minDim * 0.85 + 6)
  const clamped = Math.max(11, Math.min(16, px))
  return `${clamped}px`
}

function randomInRange(min: number, max: number) {
  return Math.random() * (max - min) + min
}

function generateHeatPoints() {
  const nextTick = tick.value + 1
  tick.value = nextTick
  const points: HeatPoint[] = []

  for (const zone of jinshaMuseumMap.zones) {
    const floorRoute = props.routeByFloor[zone.floorId] ?? jinshaMuseumMap.recommendedRouteByFloor[zone.floorId] ?? []
    const routeIndex = floorRoute.indexOf(zone.id)
    const routeBoost = routeIndex >= 0 ? Math.max(1, 3 - routeIndex) : 0
    const base = Math.max(2, Math.round(zone.crowd / 12))
    const pointCount = base + routeBoost + Math.floor(Math.random() * 4)

    for (let i = 0; i < pointCount; i += 1) {
      points.push({
        id: `${zone.id}-${nextTick}-${i}`,
        floorId: zone.floorId,
        zoneId: zone.id,
        x: randomInRange(zone.x + 1, zone.x + zone.w - 1),
        y: randomInRange(zone.y + 1, zone.y + zone.h - 1),
        intensity: randomInRange(0.45, 1),
      })
    }
  }

  heatPoints.value = points
}

generateHeatPoints()
useIntervalFn(generateHeatPoints, 1800)
</script>

<template>
  <section class="space-shell rounded-2xl border border-[var(--ui-line)] bg-[var(--ui-panel)] p-5 shadow-sm">
    <div class="map-head mb-3 flex items-center justify-between gap-2">
      <div>
        <h2 class="text-base font-semibold">空间地图</h2>
        <p class="text-xs text-[var(--ui-muted)]">{{ jinshaMuseumMap.museumName }} · {{ jinshaMuseumMap.city }}</p>
      </div>
      <span class="rounded-full px-2.5 py-1 text-xs text-white" :class="accentClass">实时热力 + 路线联动</span>
    </div>

    <div class="mb-3 flex flex-wrap gap-2">
      <button
        v-for="floor in jinshaMuseumMap.floors"
        :key="floor.id"
        class="rounded-lg border px-3 py-1.5 text-xs transition"
        :class="selectedFloorId === floor.id ? 'border-slate-900 bg-slate-900 text-white' : 'border-[var(--ui-line)] bg-white'"
        @click="switchFloor(floor.id)"
      >
        {{ floor.name }}
      </button>
    </div>

    <div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
      <div>
        <div class="map-stage-wrapper">
          <div class="map-stage">
            <div class="map-surface"></div>

            <span
              v-for="point in floorHeatPoints"
              :key="point.id"
              class="heat-dot"
              :style="{
                left: `${point.x}%`,
                top: `${point.y}%`,
                width: `${point.intensity * 14}px`,
                height: `${point.intensity * 14}px`,
                opacity: 0.2 + point.intensity * 0.35,
              }"
            />

            <svg class="route-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
              <polyline
                v-if="routeForFloor.length > 1"
                :points="routePoints"
                fill="none"
                stroke="#3d6f92"
                stroke-width="0.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="route-line"
              />
            </svg>

            <button
              v-for="zone in floorZones"
              :key="zone.id"
              class="zone-block"
              :class="[heatClass(zoneCrowd(zone.id)), selectedZoneId === zone.id ? 'is-focus' : '']"
              :style="{
                left: `${zone.x}%`,
                top: `${zone.y}%`,
                width: `${zone.w}%`,
                height: `${zone.h}%`,
              }"
              @click="selectedZoneId = zone.id"
            >
              <span class="zone-label" :style="{ fontSize: zoneLabelFontSize(zone) }">{{ zone.name }}</span>
            </button>
          </div>
        </div>

        <div class="mt-3 grid gap-2 sm:grid-cols-3">
          <div class="rounded-lg border border-[var(--ui-line)] bg-white p-2 text-xs">更新时间: {{ jinshaMuseumMap.updatedAt }}</div>
          <div class="rounded-lg border border-[var(--ui-line)] bg-white p-2 text-xs">当前楼层展区: {{ floorZones.length }}</div>
          <div class="rounded-lg border border-[var(--ui-line)] bg-white p-2 text-xs">最拥挤展区: {{ busiestZone?.name ?? '暂无' }}</div>
        </div>
      </div>

      <aside class="space-y-3">
        <article class="rounded-xl border border-[var(--ui-line)] bg-white p-3">
          <p class="text-sm font-semibold">{{ selectedZone?.name ?? '未选择展区' }}</p>
          <p class="mt-1 text-xs text-[var(--ui-muted)]">{{ selectedZone?.description }}</p>
          <div v-if="selectedZone" class="mt-3 grid gap-1 text-xs">
            <p>所在楼层: {{ selectedZone.floorName }}</p>
            <p>建议停留: {{ selectedZone.stayMinutes }} 分钟</p>
            <p>实时拥挤指数: {{ Math.round(crowdSmooth) }} / 100</p>
          </div>
        </article>

        <article class="rounded-xl border border-[var(--ui-line)] bg-white p-3">
          <p class="mb-2 text-sm font-semibold">当前楼层推荐顺序</p>
          <ol class="space-y-1 text-xs text-[var(--ui-muted)]">
            <li v-for="(id, index) in routeForFloor" :key="`route-${id}`">
              {{ index + 1 }}. {{ floorZones.find((zone) => zone.id === id)?.name ?? id }}
            </li>
          </ol>
        </article>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.map-stage {
  position: relative;
  height: 440px;
  width: 100%;
  overflow: hidden;
  border-radius: 24px;
  border: 1px solid var(--ui-line);
  transition: box-shadow 220ms ease;
  background: linear-gradient(180deg, #f8f2e8 0%, #efe3d2 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

.map-surface {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 20% 15%, rgba(116, 156, 189, 0.2) 0%, transparent 36%),
    radial-gradient(circle at 82% 84%, rgba(196, 159, 108, 0.26) 0%, transparent 40%),
    linear-gradient(135deg, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0));
}

.heat-dot {
  pointer-events: none;
  position: absolute;
  border-radius: 999px;
  transform: translate(-50%, -50%);
  background: radial-gradient(circle, rgba(231, 147, 67, 0.9) 0%, rgba(231, 147, 67, 0) 72%);
  filter: blur(2px);
  transition: all 650ms ease;
}

.route-svg {
  pointer-events: none;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.route-line {
  stroke-dasharray: 4 3;
  animation: route-move 1.4s linear infinite;
}

.zone-block {
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 10px;
  color: #fff;
  box-shadow: 0 6px 12px rgba(31, 35, 43, 0.14);
  transition: transform 180ms ease, box-shadow 180ms ease;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
}

.zone-block:hover {
  transform: translateY(-1px);
}

.zone-block.is-focus {
  box-shadow: 0 0 0 2px rgba(61, 43, 22, 0.4), 0 10px 20px rgba(31, 35, 43, 0.24);
}

.zone-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  text-align: center;
  line-height: 1.25;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 8px;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
  background: rgba(36, 27, 19, 0.22);
  backdrop-filter: blur(1.5px);
  word-break: break-word;
}

.zone-hot {
  background: linear-gradient(160deg, rgba(216, 89, 93, 0.92), rgba(180, 54, 58, 0.9));
}

.zone-warm {
  background: linear-gradient(160deg, rgba(221, 154, 68, 0.9), rgba(180, 116, 39, 0.88));
}

.zone-cool {
  background: linear-gradient(160deg, rgba(72, 155, 129, 0.88), rgba(51, 118, 98, 0.88));
}

@keyframes route-move {
  from {
    stroke-dashoffset: 18;
  }
  to {
    stroke-dashoffset: 0;
  }
}

@media (max-width: 720px) {
  .map-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .zone-label {
    padding: 2px 4px;
  }

  .map-stage {
    height: 370px;
  }
}
</style>
