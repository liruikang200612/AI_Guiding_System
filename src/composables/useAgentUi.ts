import { computed, ref } from 'vue'
import { useNow, useStorage } from '@vueuse/core'

export type WidgetType = 'intro' | 'timeline' | 'map' | 'insight' | 'ar'

export interface UiWidget {
  id: string
  type: WidgetType
  title: string
  summary: string
  priority: number
}

export interface RouteProfile {
  id: 'classic' | 'family' | 'research'
  name: string
  description: string
  routeByFloor: Record<string, string[]>
}

const baseWidgets: UiWidget[] = [
  {
    id: 'intro',
    type: 'intro',
    title: '导览简介',
    summary: '讲解员信息、预约入口与讲解风格推荐。',
    priority: 78,
  },
  {
    id: 'timeline',
    type: 'timeline',
    title: '行程脉络',
    summary: '按拥挤度和停留时长动态编排行进顺序。',
    priority: 74,
  },
  {
    id: 'map',
    type: 'map',
    title: '空间地图',
    summary: '展区定位、跨楼层切换与实时热力联动。',
    priority: 72,
  },
  {
    id: 'insight',
    type: 'insight',
    title: '展品介绍',
    summary: '展示金沙代表文物的图文信息，便于快速了解馆藏亮点。',
    priority: 58,
  },
  {
    id: 'ar',
    type: 'ar',
    title: 'AR 空间计算',
    summary: '空间锚点识别、动线叠加与现场增强。',
    priority: 54,
  },
]

const widgetById: Record<string, WidgetType> = {
  intro: 'intro',
  timeline: 'timeline',
  map: 'map',
  insight: 'insight',
  ar: 'ar',
}

const routeProfiles: RouteProfile[] = [
  {
    id: 'classic',
    name: '经典总览',
    description: '覆盖核心展区，节奏均衡，适合首次参观。',
    routeByFloor: {
      f1: ['entrance', 'relic-hall', 'hall-homeland', 'hall-capital'],
      f2: ['hall-sacrifice', 'hall-treasure', 'garden'],
      f3: ['hall-interpretation'],
    },
  },
  {
    id: 'family',
    name: '亲子轻松',
    description: '降低高拥挤停留，优先互动与故事化内容。',
    routeByFloor: {
      f1: ['entrance', 'hall-homeland', 'relic-hall'],
      f2: ['garden', 'hall-treasure', 'hall-sacrifice'],
      f3: ['hall-interpretation'],
    },
  },
  {
    id: 'research',
    name: '深度研究',
    description: '优先高信息密度展区，适合文博爱好者。',
    routeByFloor: {
      f1: ['entrance', 'relic-hall', 'hall-capital', 'hall-homeland'],
      f2: ['hall-sacrifice', 'hall-treasure', 'garden'],
      f3: ['hall-interpretation'],
    },
  },
]

export function useAgentUi() {
  const now = useNow({ interval: 1000 })
  const density = useStorage<'compact' | 'comfortable'>('guide-density', 'comfortable')
  const accent = useStorage<'teal' | 'blue' | 'amber'>('guide-accent', 'teal')
  const selectedRouteId = useStorage<RouteProfile['id']>('guide-route', 'classic')
  const hiddenIds = useStorage<string[]>('guide-hidden', [])
  const selectedModule = useStorage<WidgetType>('guide-module', 'intro')
  const focusedZoneId = ref('entrance')
  const commandInput = ref('')
  const briefing = ref('输入自然语言指令，例如：先看讲解员简介，再规划 90 分钟低拥挤路线。')

  const activeWidgets = computed(() =>
    [...baseWidgets]
      .filter((widget) => !hiddenIds.value.includes(widget.id))
      .sort((a, b) => b.priority - a.priority),
  )

  const selectedWidget = computed(
    () => activeWidgets.value.find((widget) => widget.type === selectedModule.value) ?? activeWidgets.value[0],
  )

  const accentClass = computed(() => {
    if (accent.value === 'blue') return 'bg-sky-600'
    if (accent.value === 'amber') return 'bg-amber-500'
    return 'bg-teal-600'
  })

  const panelPadding = computed(() => (density.value === 'compact' ? 'p-3' : 'p-5'))
  const selectedRouteProfile = computed(
    () => routeProfiles.find((profile) => profile.id === selectedRouteId.value) ?? routeProfiles[0],
  )

  function selectModule(module: WidgetType) {
    selectedModule.value = module
  }

  function focusZone(zoneId: string) {
    focusedZoneId.value = zoneId
  }

  function toggleWidget(id: string) {
    const type = widgetById[id]
    if (hiddenIds.value.includes(id)) {
      hiddenIds.value = hiddenIds.value.filter((item) => item !== id)
      if (!selectedWidget.value && type) selectedModule.value = type
      return
    }

    hiddenIds.value = [...hiddenIds.value, id]
    if (selectedWidget.value?.id === id) {
      const fallback = activeWidgets.value.find((item) => item.id !== id)
      if (fallback) selectedModule.value = fallback.type
    }
  }

  function selectRoute(routeId: RouteProfile['id']) {
    selectedRouteId.value = routeId
    briefing.value = `已切换路线：${selectedRouteProfile.value.name}`
  }

  function runAgentIntent() {
    const prompt = commandInput.value.trim().toLowerCase()
    if (!prompt) return

    const patches: Partial<Record<WidgetType, number>> = {}
    if (prompt.includes('讲解') || prompt.includes('介绍') || prompt.includes('导览')) patches.intro = 96
    if (prompt.includes('路线') || prompt.includes('行程') || prompt.includes('拥挤')) patches.timeline = 96
    if (prompt.includes('地图') || prompt.includes('导航') || prompt.includes('展区')) patches.map = 95
    if (prompt.includes('洞察') || prompt.includes('推荐') || prompt.includes('为什么')) patches.insight = 92
    if (prompt.includes('ar') || prompt.includes('空间') || prompt.includes('实景')) patches.ar = 94

    baseWidgets.forEach((widget) => {
      widget.priority = patches[widget.type] ?? Math.max(widget.priority - 6, 45)
    })

    const topWidget = [...baseWidgets].sort((a, b) => b.priority - a.priority)[0]
    if (topWidget) selectedModule.value = topWidget.type

    briefing.value = `已执行指令：${commandInput.value}`
    commandInput.value = ''
  }

  return {
    accent,
    accentClass,
    activeWidgets,
    briefing,
    commandInput,
    density,
    focusedZoneId,
    hiddenIds,
    now,
    panelPadding,
    routeProfiles,
    runAgentIntent,
    selectRoute,
    selectModule,
    selectedRouteId,
    selectedRouteProfile,
    selectedModule,
    selectedWidget,
    toggleWidget,
    focusZone,
  }
}
