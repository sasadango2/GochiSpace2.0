import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import type L from 'leaflet'
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet'
import { setWorkerUrl } from 'maplibre-gl'
import type { StyleSpecification, ExpressionSpecification } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

// Vite の事前バンドルで maplibre が Worker の相対パスを解決できなくなるため、明示的に渡す
setWorkerUrl(maplibreWorkerUrl)

const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron'
const ATTRIBUTION =
  '&copy; <a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
const JAPANESE_LABEL: ExpressionSpecification = ['coalesce', ['get', 'name:ja'], ['get', 'name']]

const LABEL_TEXT = { 'text-color': '#6b5d52', 'text-halo-color': '#fffaf4' }
const RAILWAY = { 'line-color': '#e6d6ea' }

// アプリのクリーム色の背景に馴染むパステル配色（キーは Positron のレイヤー ID）
const PASTEL_PAINT: Record<string, Record<string, string>> = {
  background: { 'background-color': '#fbf6ef' },
  landuse_residential: { 'fill-color': '#f7efe5' },
  park: { 'fill-color': '#dcefd6' },
  landcover_wood: { 'fill-color': '#d3ead0' },
  water: { 'fill-color': '#cfe6f3' },
  waterway: { 'line-color': '#bcdcee' },
  building: { 'fill-color': '#f2e7db', 'fill-outline-color': '#e8d9c9' },
  highway_minor: { 'line-color': '#ffffff' },
  highway_major_casing: { 'line-color': '#eedfcf' },
  highway_motorway_casing: { 'line-color': '#f5cfae' },
  highway_motorway_inner: { 'line-color': '#ffe4cc' },
  highway_motorway_bridge_casing: { 'line-color': '#f5cfae' },
  highway_motorway_bridge_inner: { 'line-color': '#ffe4cc' },
  railway: RAILWAY,
  railway_transit: RAILWAY,
  railway_service: RAILWAY,
  water_name_point_label: { 'text-color': '#5d8db0' },
  water_name_line_label: { 'text-color': '#5d8db0' },
  'highway-name-minor': LABEL_TEXT,
  'highway-name-major': LABEL_TEXT,
  label_other: LABEL_TEXT,
  label_village: LABEL_TEXT,
  label_town: LABEL_TEXT,
  label_city: { 'text-color': '#4a3c33', 'text-halo-color': '#fffaf4' },
  label_city_capital: { 'text-color': '#4a3c33', 'text-halo-color': '#fffaf4' },
}

// Positron を日本語ラベル・パステル配色にし、煩雑な道路番号の標識は消す
async function fetchPastelStyle(): Promise<StyleSpecification> {
  const res = await fetch(STYLE_URL)
  const style = await res.json() as StyleSpecification
  style.layers = style.layers.filter((layer) => !layer.id.includes('shield'))
  for (const layer of style.layers) {
    const pastel = PASTEL_PAINT[layer.id]
    if (pastel) {
      layer.paint = { ...layer.paint, ...pastel } as typeof layer.paint
    }
    if (layer.type === 'symbol' && layer.layout && JSON.stringify(layer.layout['text-field'] ?? '').includes('name')) {
      layer.layout['text-field'] = JAPANESE_LABEL
    }
  }
  return style
}

export function BaseMapLayer() {
  const map = useMap()

  useEffect(() => {
    let layer: L.MaplibreGL | null = null
    let cancelled = false

    fetchPastelStyle().then((style) => {
      if (cancelled) return
      layer = maplibreGL({ style, attributionControl: false })
      layer.addTo(map)
    })
    map.attributionControl.addAttribution(ATTRIBUTION)

    return () => {
      cancelled = true
      map.attributionControl.removeAttribution(ATTRIBUTION)
      if (layer) map.removeLayer(layer)
    }
  }, [map])

  return null
}
