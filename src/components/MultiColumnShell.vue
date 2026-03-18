<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useAgentUi, type RouteProfile, type WidgetType } from '../composables/useAgentUi'
import GuideIntroView from './modules/GuideIntroView.vue'
import ItineraryThreadView from './modules/ItineraryThreadView.vue'
import SpaceMapView from './modules/SpaceMapView.vue'
import VisitorProfileStatsView from './modules/VisitorProfileStatsView.vue'

const ui = useAgentUi()
const detailRef = ref<HTMLElement | null>(null)

const shortcutMeta: Record<WidgetType, { icon: string; title: string; subtitle: string }> = {
  intro: { icon: '导', title: '导览简介', subtitle: '讲解员与预约信息' },
  timeline: { icon: '线', title: '行程脉络', subtitle: '动态路线编排' },
  map: { icon: '图', title: '空间地图', subtitle: '展区定位与热力' },
  insight: { icon: '析', title: 'Agent 洞察', subtitle: '推荐原因解析' },
  ar: { icon: 'AR', title: 'AR 空间', subtitle: '实景导览增强' },
}

const moduleShortcuts = computed(() =>
  ui.activeWidgets.value.map((widget) => ({
    ...shortcutMeta[widget.type],
    id: widget.id,
    type: widget.type,
    priority: widget.priority,
  })),
)

async function openModule(module: WidgetType) {
  ui.selectModule(module)
  await nextTick()
  detailRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

async function openMapZone(zoneId: string) {
  ui.focusZone(zoneId)
  await openModule('map')
}

function onRouteChange(event: Event) {
  const target = event.target as HTMLSelectElement | null
  if (!target) return
  ui.selectRoute(target.value as RouteProfile['id'])
}
</script>

<template>
  <div class="shell-container mx-auto max-w-[1480px]">
    <header class="top-nav glass-card">
      <div>
        <p class="brand-en">SANXINGDUI AI GUIDE</p>
        <h1 class="brand-cn">三星堆智慧导览助手</h1>
      </div>
      <div class="time-chip">
        {{ new Date(ui.now.value).toLocaleTimeString('zh-CN', { hour12: false }) }}
      </div>
    </header>

    <section class="chat-hero glass-card">
      <p class="hero-badge">MuseTech Conversation</p>
      <h2 class="hero-title">你好，今天想怎样逛三星堆？</h2>
      <p class="hero-description">{{ ui.briefing.value }}</p>

      <div class="chat-box">
        <input
          v-model="ui.commandInput.value"
          type="text"
          placeholder="例如：先看讲解员简介，再规划90分钟低拥挤路线。"
          class="hero-input"
          @keydown.enter="ui.runAgentIntent"
        />
        <button class="hero-send" :class="ui.accentClass.value" @click="ui.runAgentIntent">执行导览指令</button>
      </div>

      <div class="shortcut-grid">
        <button
          v-for="entry in moduleShortcuts"
          :key="entry.id"
          class="shortcut-button"
          :class="{ 'is-active': ui.selectedModule.value === entry.type }"
          @click="openModule(entry.type)"
        >
          <span class="shortcut-icon">{{ entry.icon }}</span>
          <span class="shortcut-text">
            <span class="shortcut-title">{{ entry.title }}</span>
            <span class="shortcut-sub">{{ entry.subtitle }}</span>
          </span>
        </button>
      </div>
    </section>

    <section class="control-row">
      <label class="control-item glass-card">
        <span>游览路线</span>
        <select :value="ui.selectedRouteId.value" @change="onRouteChange">
          <option v-for="profile in ui.routeProfiles" :key="profile.id" :value="profile.id">
            {{ profile.name }}
          </option>
        </select>
      </label>

      <label class="control-item glass-card">
        <span>布局密度</span>
        <select v-model="ui.density.value">
          <option value="comfortable">舒适</option>
          <option value="compact">紧凑</option>
        </select>
      </label>

      <label class="control-item glass-card">
        <span>强调色</span>
        <select v-model="ui.accent.value">
          <option value="teal">Teal</option>
          <option value="blue">Blue</option>
          <option value="amber">Amber</option>
        </select>
      </label>
    </section>

    <section ref="detailRef" class="detail-layout">
      <main>
        <GuideIntroView v-if="ui.selectedModule.value === 'intro'" :accent-class="ui.accentClass.value" />
        <ItineraryThreadView
          v-else-if="ui.selectedModule.value === 'timeline'"
          :accent-class="ui.accentClass.value"
          :route-by-floor="ui.selectedRouteProfile.value.routeByFloor"
          @open-map-zone="openMapZone"
        />
        <SpaceMapView
          v-else-if="ui.selectedModule.value === 'map'"
          :accent-class="ui.accentClass.value"
          :focus-zone-id="ui.focusedZoneId.value"
          :route-by-floor="ui.selectedRouteProfile.value.routeByFloor"
        />
        <article v-else class="glass-card" :class="ui.panelPadding.value">
          <div class="mb-2 flex items-center justify-between">
            <h2 class="text-base font-semibold">{{ ui.selectedWidget.value?.title ?? '模块' }}</h2>
            <button
              v-if="ui.selectedWidget.value"
              class="text-xs text-[var(--ui-muted)] transition hover:text-[var(--ui-text)]"
              @click="ui.toggleWidget(ui.selectedWidget.value.id)"
            >
              隐藏
            </button>
          </div>
          <p class="text-sm text-[var(--ui-muted)]">{{ ui.selectedWidget.value?.summary }}</p>

          <div v-if="ui.selectedModule.value === 'ar'" class="mt-3 grid gap-2 sm:grid-cols-3">
            <div class="stat-pill">空间锚点: 12</div>
            <div class="stat-pill">定位延迟: 18ms</div>
            <div class="stat-pill">遮挡计算: 已启用</div>
          </div>
        </article>
      </main>

      <aside class="detail-side">
        <section class="glass-card p-4">
          <p class="text-xs text-[var(--ui-muted)]">当前模块</p>
          <h3 class="mt-1 text-base font-semibold">{{ ui.selectedWidget.value?.title }}</h3>
          <p class="mt-1 text-sm text-[var(--ui-muted)]">{{ ui.selectedWidget.value?.summary }}</p>
        </section>

        <section class="glass-card p-4">
          <p class="text-xs text-[var(--ui-muted)]">路线说明</p>
          <h3 class="mt-1 text-base font-semibold">{{ ui.selectedRouteProfile.value.name }}</h3>
          <p class="mt-1 text-sm text-[var(--ui-muted)]">{{ ui.selectedRouteProfile.value.description }}</p>
        </section>

        <VisitorProfileStatsView />

        <section v-if="ui.hiddenIds.value.length > 0" class="glass-card p-4">
          <p class="mb-2 text-sm font-semibold">已隐藏模块</p>
          <button
            v-for="id in ui.hiddenIds.value"
            :key="`hidden-${id}`"
            class="mr-2 mb-2 rounded-full border border-[var(--ui-line)] bg-white px-3 py-1 text-xs transition hover:bg-slate-100"
            @click="ui.toggleWidget(id)"
          >
            恢复 {{ id }}
          </button>
        </section>
      </aside>
    </section>
  </div>
</template>
