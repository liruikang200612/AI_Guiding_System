<script setup lang="ts">
import { computed, ref } from 'vue'
import { useIntervalFn } from '@vueuse/core'

interface IdentityStat {
  id: string
  label: string
  stayMinutes: number
}

interface InterestStat {
  id: string
  label: string
  percent: number
}

const identities = ref<IdentityStat[]>([
  { id: 'family', label: '亲子家庭', stayMinutes: 62 },
  { id: 'student', label: '高校团队', stayMinutes: 48 },
  { id: 'enthusiast', label: '文博爱好者', stayMinutes: 86 },
  { id: 'overseas', label: '海外游客', stayMinutes: 54 },
])

const interests = ref<InterestStat[]>([
  { id: 'bronze', label: '青铜器', percent: 30 },
  { id: 'gold', label: '金器', percent: 22 },
  { id: 'ritual', label: '祭祀文化', percent: 18 },
  { id: 'archaeology', label: '考古发现', percent: 16 },
  { id: 'digital', label: '数字互动', percent: 14 },
])

function randomDelta(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function tickIdentityStats() {
  identities.value = identities.value.map((item) => ({
    ...item,
    stayMinutes: Math.max(35, Math.min(110, item.stayMinutes + randomDelta(-4, 5))),
  }))
}

function tickInterestStats() {
  const seed = interests.value.map((item) => Math.max(6, item.percent + randomDelta(-3, 4)))
  const total = seed.reduce((sum, value) => sum + value, 0)
  let assigned = 0

  const normalized = seed.map((value, index) => {
    if (index === seed.length - 1) return 100 - assigned
    const next = Math.round((value / total) * 100)
    assigned += next
    return next
  })

  interests.value = interests.value.map((item, index) => ({
    ...item,
    percent: normalized[index],
  }))
}

useIntervalFn(() => {
  tickIdentityStats()
  tickInterestStats()
}, 2400)

const maxStay = computed(() => Math.max(...identities.value.map((item) => item.stayMinutes), 1))
</script>

<template>
  <section class="rounded-2xl border border-[var(--ui-line)] bg-[var(--ui-panel)] p-4 shadow-sm">
    <p class="mb-3 text-sm font-semibold">用户画像统计</p>

    <div class="mb-4">
      <p class="mb-2 text-xs text-[var(--ui-muted)]">身份停留时长（分钟）</p>
      <div class="space-y-2">
        <div v-for="item in identities" :key="item.id" class="space-y-1">
          <div class="flex items-center justify-between text-xs">
            <span>{{ item.label }}</span>
            <span>{{ item.stayMinutes }} min</span>
          </div>
          <div class="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              class="h-full rounded-full bg-teal-600 transition-[width] duration-500"
              :style="{ width: `${Math.round((item.stayMinutes / maxStay) * 100)}%` }"
            />
          </div>
        </div>
      </div>
    </div>

    <div>
      <p class="mb-2 text-xs text-[var(--ui-muted)]">兴趣偏好分布</p>
      <div class="space-y-2">
        <div v-for="item in interests" :key="item.id" class="space-y-1">
          <div class="flex items-center justify-between text-xs">
            <span>{{ item.label }}</span>
            <span>{{ item.percent }}%</span>
          </div>
          <div class="h-2 overflow-hidden rounded-full bg-slate-100">
            <div class="h-full rounded-full bg-amber-500 transition-[width] duration-500" :style="{ width: `${item.percent}%` }" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
