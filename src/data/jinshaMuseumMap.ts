import { adaptMuseumMapDto } from '../adapters/museumMapAdapter'
import type { BackendMuseumMapDto } from '../types/museumMap'

const jinshaBackendDto: BackendMuseumMapDto = {
  museum_id: 'jinsha-site-museum',
  museum_name: '成都金沙遗址博物馆',
  city: '四川成都',
  updated_at: '2026-02-15',
  floors: [
    {
      floor_id: 'f1',
      floor_name: 'L1 地面层',
      zones: [
        {
          zone_id: 'entrance',
          name: '游客中心',
          kind: 'entry',
          crowd: 36,
          stay_minutes: 8,
          description: '票务、寄存、语音导览设备领取。',
          rect: { x: 6, y: 72, w: 20, h: 18 },
        },
        {
          zone_id: 'relic-hall',
          name: '遗迹馆',
          kind: 'hall',
          crowd: 66,
          stay_minutes: 25,
          description: '考古发掘现场与遗迹保护展示。',
          rect: { x: 30, y: 50, w: 25, h: 30 },
        },
        {
          zone_id: 'hall-homeland',
          name: '远古家园',
          kind: 'hall',
          crowd: 42,
          stay_minutes: 15,
          description: '古蜀早期聚落生活场景。',
          rect: { x: 62, y: 12, w: 16, h: 15 },
        },
        {
          zone_id: 'hall-capital',
          name: '王都剪影',
          kind: 'hall',
          crowd: 55,
          stay_minutes: 20,
          description: '王都时期社会结构与礼制。',
          rect: { x: 80, y: 12, w: 16, h: 15 },
        },
      ],
    },
    {
      floor_id: 'f2',
      floor_name: 'L2 陈列层',
      zones: [
        {
          zone_id: 'hall-sacrifice',
          name: '天地不绝',
          kind: 'hall',
          crowd: 67,
          stay_minutes: 22,
          description: '祭祀文化与金器象征系统。',
          rect: { x: 62, y: 26, w: 16, h: 16 },
        },
        {
          zone_id: 'hall-treasure',
          name: '千载遗珍',
          kind: 'hall',
          crowd: 74,
          stay_minutes: 28,
          description: '重点文物集中区，人流较高。',
          rect: { x: 80, y: 26, w: 16, h: 16 },
        },
        {
          zone_id: 'garden',
          name: '园林休憩区',
          kind: 'garden',
          crowd: 33,
          stay_minutes: 18,
          description: '休憩与户外文化标识展示。',
          rect: { x: 38, y: 10, w: 20, h: 32 },
        },
      ],
    },
    {
      floor_id: 'f3',
      floor_name: 'L3 解读层',
      zones: [
        {
          zone_id: 'hall-interpretation',
          name: '解读金沙',
          kind: 'hall',
          crowd: 44,
          stay_minutes: 12,
          description: '多媒体讲解与研究成果。',
          rect: { x: 69, y: 45, w: 26, h: 18 },
        },
      ],
    },
  ],
  recommended_route: [
    { floor_id: 'f1', zone_ids: ['entrance', 'relic-hall', 'hall-homeland', 'hall-capital'] },
    { floor_id: 'f2', zone_ids: ['hall-sacrifice', 'hall-treasure', 'garden'] },
    { floor_id: 'f3', zone_ids: ['hall-interpretation'] },
  ],
}

export const jinshaMuseumMap = adaptMuseumMapDto(jinshaBackendDto)
