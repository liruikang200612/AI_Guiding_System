<script setup lang="ts">
import { onMounted, watch } from 'vue'
import {
  useAgentUi,
  type RouteProfile,
  type WidgetType,
} from './composables/useAgentUi'
import GuideIntroView from './components/modules/GuideIntroView.vue'
import ItineraryThreadView from './components/modules/ItineraryThreadView.vue'
import SpaceMapView from './components/modules/SpaceMapView.vue'
import ExhibitHighlightsView from './components/modules/ExhibitHighlightsView.vue'
import ArOpsMonitorView from './components/modules/ArOpsMonitorView.vue'
import VisitorProfileStatsView from './components/modules/VisitorProfileStatsView.vue'

const ui = useAgentUi()

const shortcuts: Array<{ type: WidgetType; icon: string; title: string; subtitle: string }> = [
  { type: 'intro', icon: '导', title: '导览简介', subtitle: '讲解员与预约信息' },
  { type: 'timeline', icon: '线', title: '行程脉络', subtitle: '动态路线编排' },
  { type: 'map', icon: '图', title: '空间地图', subtitle: '展区定位与热力' },
  { type: 'insight', icon: '藏', title: '展品介绍', subtitle: '馆藏文物图文' },
  { type: 'ar', icon: 'AR', title: 'AR 空间', subtitle: '实景导览增强' },
]

function parseModuleFromQuery(): WidgetType | null {
  const raw = new URLSearchParams(window.location.search).get('module')
  if (!raw) return null
  const validModules: WidgetType[] = ['intro', 'timeline', 'map', 'insight', 'ar']
  return validModules.includes(raw as WidgetType) ? (raw as WidgetType) : null
}

function syncModuleToQuery(module: WidgetType) {
  const url = new URL(window.location.href)
  url.searchParams.set('module', module)
  window.history.replaceState({}, '', url.toString())
}

onMounted(() => {
  const queryModule = parseModuleFromQuery()
  if (queryModule) ui.selectModule(queryModule)
})

watch(
  () => ui.selectedModule.value,
  (module) => {
    syncModuleToQuery(module)
  },
)

function onRouteChange(event: Event) {
  const target = event.target as HTMLSelectElement | null
  if (!target) return
  ui.selectRoute(target.value as RouteProfile['id'])
}

function openMapZone(zoneId: string) {
  ui.focusZone(zoneId)
  ui.selectModule('map')
}
</script>

<template>
  <div class="details-page" v-scroll-reveal>
    <header class="details-header glass-card">
      <div>
        <p class="details-eyebrow">AI 导览信息页</p>
        <h1 class="details-title">三星堆智慧导览信息中心</h1>
      </div>
      <a class="details-back" href="./">返回主页面</a>
    </header>

    <section class="details-tabs glass-card">
      <button
        v-for="entry in shortcuts"
        :key="entry.type"
        class="details-tab"
        :class="{ 'is-active': ui.selectedModule.value === entry.type }"
        @click="ui.selectModule(entry.type)"
      >
        <span class="details-tab-icon">{{ entry.icon }}</span>
        <strong>{{ entry.title }}</strong>
      </button>
    </section>

    <section class="details-body">
      <main class="details-main">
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

        <ExhibitHighlightsView v-else-if="ui.selectedModule.value === 'insight'" />

        <ArOpsMonitorView v-else />
      </main>

      <aside class="details-aside">
        <section class="glass-card p-4 control-item">
          <span>游览路线</span>
          <select :value="ui.selectedRouteId.value" @change="onRouteChange">
            <option v-for="profile in ui.routeProfiles" :key="profile.id" :value="profile.id">
              {{ profile.name }}
            </option>
          </select>
        </section>

        <section class="glass-card p-4">
          <p class="text-xs text-[var(--ui-muted)]">路线说明</p>
          <h3 class="mt-1 text-base font-semibold">{{ ui.selectedRouteProfile.value.name }}</h3>
          <p class="mt-1 text-sm text-[var(--ui-muted)]">{{ ui.selectedRouteProfile.value.description }}</p>
        </section>

        <VisitorProfileStatsView />
      </aside>
    </section>
  </div>
</template>
