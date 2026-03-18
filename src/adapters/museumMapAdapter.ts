import type { BackendMuseumMapDto, MuseumMapModel } from '../types/museumMap'

export function adaptMuseumMapDto(dto: BackendMuseumMapDto): MuseumMapModel {
  const floors = dto.floors.map((floor) => ({ id: floor.floor_id, name: floor.floor_name }))
  const floorNameById = new Map(floors.map((floor) => [floor.id, floor.name]))

  const zones = dto.floors.flatMap((floor) =>
    floor.zones.map((zone) => ({
      id: zone.zone_id,
      floorId: floor.floor_id,
      floorName: floorNameById.get(floor.floor_id) ?? floor.floor_id,
      name: zone.name,
      kind: zone.kind,
      crowd: zone.crowd,
      stayMinutes: zone.stay_minutes,
      description: zone.description,
      x: zone.rect.x,
      y: zone.rect.y,
      w: zone.rect.w,
      h: zone.rect.h,
    })),
  )

  const recommendedRouteByFloor: Record<string, string[]> = {}
  for (const route of dto.recommended_route) {
    recommendedRouteByFloor[route.floor_id] = route.zone_ids
  }

  return {
    museumId: dto.museum_id,
    museumName: dto.museum_name,
    city: dto.city,
    updatedAt: dto.updated_at,
    floors,
    zones,
    recommendedRouteByFloor,
  }
}
