export interface BackendMuseumMapDto {
  museum_id: string
  museum_name: string
  city: string
  updated_at: string
  floors: Array<{
    floor_id: string
    floor_name: string
    zones: Array<{
      zone_id: string
      name: string
      kind: 'entry' | 'hall' | 'garden' | 'service'
      crowd: number
      stay_minutes: number
      description: string
      rect: { x: number; y: number; w: number; h: number }
    }>
  }>
  recommended_route: Array<{
    floor_id: string
    zone_ids: string[]
  }>
}

export interface MuseumZone {
  id: string
  floorId: string
  floorName: string
  name: string
  kind: 'entry' | 'hall' | 'garden' | 'service'
  crowd: number
  stayMinutes: number
  description: string
  x: number
  y: number
  w: number
  h: number
}

export interface MuseumFloor {
  id: string
  name: string
}

export interface MuseumMapModel {
  museumId: string
  museumName: string
  city: string
  updatedAt: string
  floors: MuseumFloor[]
  zones: MuseumZone[]
  recommendedRouteByFloor: Record<string, string[]>
}
