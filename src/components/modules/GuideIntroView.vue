<script setup lang="ts">
defineProps<{
  accentClass: string
}>()

const guides = [
  {
    id: 'g01',
    name: '李青',
    title: '高级文博讲解员',
    years: 9,
    language: '普通话 / 英语',
    specialties: ['古蜀文明', '青铜器与金器', '亲子导览'],
    slot: '14:30-16:00',
  },
  {
    id: 'g02',
    name: '周宁',
    title: '研究型讲解员',
    years: 6,
    language: '普通话',
    specialties: ['考古发掘史', '展陈叙事', '教育活动'],
    slot: '10:00-11:30',
  },
]
</script>

<template>
  <section class="rounded-2xl border border-[var(--ui-line)] bg-[var(--ui-panel)] p-5 shadow-sm">
    <div class="mb-3 flex items-center justify-between">
      <h2 class="text-base font-semibold">导览简介</h2>
      <span class="rounded-full px-2.5 py-1 text-xs text-white" :class="accentClass">讲解员信息</span>
    </div>
    <p class="mb-4 text-sm text-[var(--ui-muted)]">用于展示文物讲解员基本信息，后续可接入排班与预约接口。</p>

    <div class="grid gap-3 md:grid-cols-2">
      <article v-for="guide in guides" :key="guide.id" class="rounded-xl border border-[var(--ui-line)] bg-white p-4">
        <p class="text-sm font-semibold">{{ guide.name }} · {{ guide.title }}</p>
        <div class="mt-2 space-y-1 text-xs text-[var(--ui-muted)]">
          <p>从业年限: {{ guide.years }} 年</p>
          <p>服务语种: {{ guide.language }}</p>
          <p>最近可约时段: {{ guide.slot }}</p>
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          <span
            v-for="tag in guide.specialties"
            :key="`${guide.id}-${tag}`"
            class="rounded-full border border-[var(--ui-line)] px-2.5 py-1 text-[11px]"
          >
            {{ tag }}
          </span>
        </div>
      </article>
    </div>
  </section>
</template>
