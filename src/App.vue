<script setup lang="ts">
import { ref, type Ref } from 'vue'
import { useStorage } from '@vueuse/core'
import { useAgentUi, type WidgetType } from './composables/useAgentUi'

const ui = useAgentUi()
const sidebarOpen = ref(true)
const historyItems: Ref<string[]> = useStorage('guide-home-history', [
  '先看讲解员简介',
  '规划 90 分钟低拥挤路线',
  '优先查看青铜器相关展区',
  '切换到亲子路线',
])

const quickActions = ['任务助理', '深度思考', '路线', '地图', '更多']

const shortcuts: Array<{ type: WidgetType; icon: string; title: string }> = [
  { type: 'intro', icon: '导', title: '简介' },
  { type: 'timeline', icon: '线', title: '行程' },
  { type: 'map', icon: '图', title: '地图' },
  { type: 'insight', icon: '藏', title: '展品' },
  { type: 'ar', icon: 'AR', title: 'AR' },
]

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value
}

function fillFromHistory(item: string) {
  ui.commandInput.value = item
}

function startNewChat() {
  ui.commandInput.value = ''
}

function openDetails(module: WidgetType) {
  ui.selectModule(module)
  const detailsUrl = new URL('details.html', window.location.href)
  detailsUrl.searchParams.set('module', module)
  window.open(detailsUrl.toString(), '_blank', 'noopener')
}

function submitIntent() {
  const prompt = ui.commandInput.value.trim()
  if (!prompt) return
  historyItems.value = [prompt, ...historyItems.value.filter((item) => item !== prompt)].slice(0, 12)
  ui.runAgentIntent()
}
</script>

<template>
  <div class="home-shell" v-scroll-reveal>
    <aside class="home-sidebar-panel" :class="{ 'is-open': sidebarOpen }">
      <div class="sidebar-panel-head">
        <p class="sidebar-panel-title">对话历史</p>
        <button type="button" class="sidebar-icon-btn" aria-label="收起侧栏" @click="toggleSidebar">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
      </div>

      <button type="button" class="sidebar-new-chat" @click="startNewChat">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        新对话
      </button>

      <div class="sidebar-history">
        <button v-for="item in historyItems" :key="item" type="button" class="history-item" @click="fillFromHistory(item)">
          {{ item }}
        </button>
      </div>
    </aside>

    <button v-if="!sidebarOpen" type="button" class="home-expand-btn" aria-label="展开侧栏" @click="toggleSidebar">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 5h16v14H4z" />
        <path d="M9 5v14" />
      </svg>
    </button>
    <button
      v-if="sidebarOpen"
      type="button"
      class="home-backdrop"
      aria-label="关闭侧栏遮罩"
      @click="toggleSidebar"
    ></button>

    <div class="home-stage">
      <header class="home-topbar">
        <div class="home-top-left">
          <span class="home-model">Qwen3.5-Plus</span>
        </div>
        <div class="home-top-right">
          <span>API 服务</span>
          <button type="button" class="home-login-btn">登录</button>
        </div>
      </header>

      <main class="home-page">
        <h1 class="home-title">你好，我是导览助手</h1>

        <form class="home-chat" @submit.prevent="submitIntent">
          <input v-model="ui.commandInput.value" type="text" class="home-input" placeholder="向我提问" />

          <div class="home-chat-tools">
            <button v-for="tag in quickActions" :key="tag" type="button" class="home-quick-action">{{ tag }}</button>

            <button type="button" class="home-tool-icon" aria-label="语言">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z" />
                <path d="M3 12h18" />
              </svg>
            </button>

            <button type="button" class="home-tool-icon" aria-label="附件">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16.5 8.5l-5.8 5.8a3 3 0 1 1-4.2-4.2l6.7-6.7a4.5 4.5 0 1 1 6.4 6.4l-7.6 7.6a6 6 0 1 1-8.5-8.5" />
              </svg>
            </button>

            <button type="submit" class="home-send" :class="ui.accentClass.value" aria-label="发送">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 18V6" />
                <path d="M6.5 11.5L12 6l5.5 5.5" />
              </svg>
            </button>
          </div>
        </form>

        <div class="home-shortcuts">
          <button v-for="item in shortcuts" :key="item.type" class="home-shortcut" @click="openDetails(item.type)">
            <span class="home-shortcut-icon">{{ item.icon }}</span>
            <span class="home-shortcut-title">{{ item.title }}</span>
          </button>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
