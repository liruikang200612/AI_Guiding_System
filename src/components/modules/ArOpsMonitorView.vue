<script setup lang="ts">
import { computed, ref } from 'vue'
import { useIntervalFn } from '@vueuse/core'

type DeviceStatus = 'online' | 'idle' | 'offline' | 'alert'

interface VrDevice {
  id: string
  name: string
  zone: string
  status: DeviceStatus
  battery: number
  temp: number
  fps: number
  latency: number
  sessionMin: number
}

const devices = ref<VrDevice[]>([
  { id: 'vr-01', name: '头显 01', zone: '青铜馆', status: 'online', battery: 87, temp: 42, fps: 88, latency: 24, sessionMin: 16 },
  { id: 'vr-02', name: '头显 02', zone: '青铜馆', status: 'online', battery: 64, temp: 45, fps: 84, latency: 29, sessionMin: 32 },
  { id: 'vr-03', name: '头显 03', zone: '古蜀文明厅', status: 'idle', battery: 92, temp: 39, fps: 90, latency: 21, sessionMin: 0 },
  { id: 'vr-04', name: '头显 04', zone: '古蜀文明厅', status: 'alert', battery: 29, temp: 54, fps: 71, latency: 63, sessionMin: 48 },
  { id: 'vr-05', name: '头显 05', zone: '文物修复区', status: 'online', battery: 76, temp: 43, fps: 86, latency: 26, sessionMin: 12 },
  { id: 'vr-06', name: '头显 06', zone: '文物修复区', status: 'offline', battery: 0, temp: 0, fps: 0, latency: 0, sessionMin: 0 },
  { id: 'vr-07', name: '头显 07', zone: '互动教学区', status: 'online', battery: 58, temp: 46, fps: 82, latency: 34, sessionMin: 21 },
  { id: 'vr-08', name: '头显 08', zone: '互动教学区', status: 'idle', battery: 81, temp: 40, fps: 89, latency: 22, sessionMin: 0 },
])

const nowLabel = ref(new Date().toLocaleTimeString('zh-CN', { hour12: false }))

const onlineCount = computed(() => devices.value.filter((d) => d.status === 'online').length)
const idleCount = computed(() => devices.value.filter((d) => d.status === 'idle').length)
const offlineCount = computed(() => devices.value.filter((d) => d.status === 'offline').length)
const alertDevices = computed(() =>
  devices.value.filter((d) => d.status === 'alert' || d.battery <= 25 || d.latency >= 60 || d.temp >= 52),
)

const activeSessions = computed(() => devices.value.filter((d) => d.sessionMin > 0).length)
const avgBattery = computed(() => {
  const onlineOrIdle = devices.value.filter((d) => d.status !== 'offline')
  if (onlineOrIdle.length === 0) return 0
  const total = onlineOrIdle.reduce((sum, d) => sum + d.battery, 0)
  return Math.round(total / onlineOrIdle.length)
})

const zoneLoad = computed(() => {
  const map = new Map<string, { total: number; active: number }>()
  for (const d of devices.value) {
    const item = map.get(d.zone) ?? { total: 0, active: 0 }
    item.total += 1
    if (d.status === 'online') item.active += 1
    map.set(d.zone, item)
  }
  return [...map.entries()].map(([zone, load]) => ({
    zone,
    total: load.total,
    active: load.active,
    ratio: Math.round((load.active / load.total) * 100),
  }))
})

function statusLabel(status: DeviceStatus) {
  if (status === 'online') return '使用中'
  if (status === 'idle') return '空闲'
  if (status === 'offline') return '离线'
  return '告警'
}

function statusClass(status: DeviceStatus) {
  if (status === 'online') return 'chip-online'
  if (status === 'idle') return 'chip-idle'
  if (status === 'offline') return 'chip-offline'
  return 'chip-alert'
}

function nudge(current: number, min: number, max: number, range: number) {
  const next = current + (Math.random() * 2 - 1) * range
  return Math.max(min, Math.min(max, Math.round(next)))
}

function tick() {
  nowLabel.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })

  devices.value = devices.value.map((d) => {
    if (d.status === 'offline') {
      if (Math.random() < 0.08) {
        return { ...d, status: 'idle', battery: 55, temp: 37, fps: 86, latency: 22 }
      }
      return d
    }

    let status: DeviceStatus = d.status
    const battery = nudge(d.battery - 1, 8, 100, 2)
    const temp = nudge(d.temp, 36, 58, 2)
    const fps = nudge(d.fps, 62, 92, 3)
    const latency = nudge(d.latency, 18, 72, 5)
    const sessionMin = status === 'online' ? d.sessionMin + 1 : Math.max(0, d.sessionMin - 1)

    if (battery <= 18 || temp >= 53 || latency >= 62 || fps <= 68) {
      status = 'alert'
    } else if (Math.random() < 0.12) {
      status = status === 'online' ? 'idle' : 'online'
    }

    if (status === 'alert' && Math.random() < 0.28 && battery > 22 && temp < 51 && latency < 58) {
      status = 'online'
    }

    if (Math.random() < 0.04) {
      status = 'offline'
      return { ...d, status, battery: 0, temp: 0, fps: 0, latency: 0, sessionMin: 0 }
    }

    return { ...d, status, battery, temp, fps, latency, sessionMin }
  })
}

useIntervalFn(tick, 1800)
</script>

<template>
  <section class="details-generic glass-card vr-monitor">
    <div class="vr-head">
      <div>
        <h2>AR 空间设备观测</h2>
        <p>监测各 VR 设备状态、性能与分区负载，数据每 1.8 秒刷新。</p>
      </div>
      <span class="vr-time">{{ nowLabel }}</span>
    </div>

    <div class="vr-kpi-grid">
      <article class="stat-chip">
        <p>在线设备</p>
        <strong>{{ onlineCount }} 台</strong>
      </article>
      <article class="stat-chip">
        <p>活跃会话</p>
        <strong>{{ activeSessions }} 台</strong>
      </article>
      <article class="stat-chip">
        <p>平均电量</p>
        <strong>{{ avgBattery }}%</strong>
      </article>
      <article class="stat-chip">
        <p>告警设备</p>
        <strong>{{ alertDevices.length }} 台</strong>
      </article>
    </div>

    <div class="vr-main-grid">
      <section class="vr-table-card">
        <header>
          <h3>设备实时状态</h3>
          <p>在线 {{ onlineCount }} / 空闲 {{ idleCount }} / 离线 {{ offlineCount }}</p>
        </header>
        <div class="vr-table-wrap">
          <table>
            <thead>
              <tr>
                <th>设备</th>
                <th>区域</th>
                <th>状态</th>
                <th>电量</th>
                <th>温度</th>
                <th>FPS</th>
                <th>延迟</th>
                <th>会话</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in devices" :key="d.id">
                <td>{{ d.name }}</td>
                <td>{{ d.zone }}</td>
                <td><span class="status-chip" :class="statusClass(d.status)">{{ statusLabel(d.status) }}</span></td>
                <td>{{ d.battery }}%</td>
                <td>{{ d.temp }}°C</td>
                <td>{{ d.fps }}</td>
                <td>{{ d.latency }}ms</td>
                <td>{{ d.sessionMin }} 分钟</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <aside class="vr-side">
        <section class="vr-alert-card">
          <h3>即时告警</h3>
          <p v-if="alertDevices.length === 0" class="muted">当前无异常设备</p>
          <ul v-else>
            <li v-for="d in alertDevices" :key="`alert-${d.id}`">
              {{ d.name }} · {{ d.zone }} · 电量 {{ d.battery }}% / 延迟 {{ d.latency }}ms / 温度 {{ d.temp }}°C
            </li>
          </ul>
        </section>

        <section class="vr-load-card">
          <h3>分区负载</h3>
          <div v-for="z in zoneLoad" :key="z.zone" class="load-row">
            <div class="load-meta">
              <span>{{ z.zone }}</span>
              <span>{{ z.active }}/{{ z.total }}</span>
            </div>
            <div class="load-bar">
              <i :style="{ width: `${z.ratio}%` }"></i>
            </div>
          </div>
        </section>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.vr-monitor {
  padding: 18px;
}

.vr-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.vr-head h2 {
  margin: 0;
  font-size: 21px;
}

.vr-head p {
  margin: 7px 0 0;
  color: var(--ui-muted);
  font-size: 13px;
}

.vr-time {
  border: 1px solid var(--ui-line);
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 12px;
  color: #6d5336;
  background: #fff;
}

.vr-kpi-grid {
  margin-top: 12px;
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.vr-kpi-grid .stat-chip {
  border-radius: 12px;
  border: 1px solid var(--ui-line);
  background: #fff9f1;
  padding: 10px;
}

.vr-kpi-grid .stat-chip p {
  margin: 0;
  font-size: 12px;
  color: var(--ui-muted);
}

.vr-kpi-grid .stat-chip strong {
  margin-top: 2px;
  display: block;
  font-size: 18px;
}

.vr-main-grid {
  margin-top: 12px;
  display: grid;
  gap: 10px;
  grid-template-columns: minmax(0, 1fr) 320px;
}

.vr-table-card,
.vr-alert-card,
.vr-load-card {
  border: 1px solid var(--ui-line);
  border-radius: 14px;
  background: #fffdf8;
  padding: 10px;
}

.vr-table-card header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.vr-table-card header h3,
.vr-alert-card h3,
.vr-load-card h3 {
  margin: 0;
  font-size: 14px;
}

.vr-table-card header p {
  margin: 0;
  font-size: 12px;
  color: var(--ui-muted);
}

.vr-table-wrap {
  margin-top: 8px;
  overflow: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

th,
td {
  border-bottom: 1px solid #ebdfcf;
  padding: 7px 6px;
  text-align: left;
  white-space: nowrap;
}

th {
  color: var(--ui-muted);
  font-weight: 600;
}

.status-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  font-size: 11px;
  padding: 2px 8px;
}

.chip-online {
  background: #d9f3e7;
  color: #176a48;
}

.chip-idle {
  background: #e9edf4;
  color: #3f4d61;
}

.chip-offline {
  background: #f0e8dd;
  color: #7b6751;
}

.chip-alert {
  background: #ffe2df;
  color: #9f3e3e;
}

.vr-side {
  display: grid;
  gap: 10px;
}

.vr-alert-card ul {
  margin: 8px 0 0;
  padding-left: 16px;
  display: grid;
  gap: 6px;
  font-size: 12px;
  color: #5b4731;
}

.muted {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--ui-muted);
}

.load-row + .load-row {
  margin-top: 8px;
}

.load-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
}

.load-bar {
  margin-top: 4px;
  height: 8px;
  border-radius: 999px;
  background: #efe6d8;
  overflow: hidden;
}

.load-bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #8e6a45, #b78a56);
}

@media (max-width: 1200px) {
  .vr-main-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 860px) {
  .vr-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
