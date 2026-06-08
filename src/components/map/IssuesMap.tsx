import { useEffect, useRef } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import type {
  Issue,
  IssueCategory,
  IssueStatus,
  IssueUrgency,
} from '@/types'
import {
  CATEGORIES,
  STATUS_LABELS,
  URGENCY_LABELS,
} from '@/types'
import { Link } from 'react-router-dom'
import { Copy, Navigation } from 'lucide-react'
import { copyToClipboard } from '@/lib/utils'

const categoryIcons: Record<IssueCategory, string> = {
  roads: '🛣️',
  water: '💧',
  sanitation: '🗑️',
  electricity: '⚡',
  public_safety: '🛡️',
  environment: '🌿',
  other: '📋',
}

function createIcon(
  category: IssueCategory,
  urgency: IssueUrgency
) {
  const colors: Record<IssueUrgency, string> = {
    low: '#10b981',
    medium: '#f59e0b',
    high: '#f97316',
    critical: '#ef4444',
  }

  return L.divIcon({
    html: `
      <div style="
        background:${colors[urgency]};
        width:32px;
        height:32px;
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        display:flex;
        align-items:center;
        justify-content:center;
        border:2px solid white;
        box-shadow:0 2px 8px rgba(0,0,0,0.3)
      ">
        <span style="
          transform:rotate(45deg);
          font-size:14px
        ">
          ${categoryIcons[category]}
        </span>
      </div>
    `,
    className: '',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
  })
}

function MapController({
  center,
}: {
  center: [number, number]
}) {
  const map = useMap()

  useEffect(() => {
    map.setView(center, map.getZoom())
  }, [center, map])

  return null
}

function LocationSelector({
  onLocationSelect,
}: {
  onLocationSelect: (lat: number, lng: number) => void
}) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng)
    },
  })

  return null
}

interface IssuesMapProps {
  issues: Issue[]
  center?: [number, number]
  zoom?: number
  height?: string
  onLocationSelect?: (lat: number, lng: number) => void
  selectedLocation?: { lat: number; lng: number } | null
  filters?: {
    category?: IssueCategory | 'all'
    status?: IssueStatus | 'all'
    urgency?: IssueUrgency | 'all'
  }
}

export function IssuesMap({
  issues,
  center = [19.076, 72.8777],
  zoom = 12,
  height = '500px',
  onLocationSelect,
  selectedLocation,
  filters,
}: IssuesMapProps) {
  const mapRef = useRef<L.Map | null>(null)

  const filtered = issues.filter((i) => {
    if (
      filters?.category &&
      filters.category !== 'all' &&
      i.category !== filters.category
    )
      return false

    if (
      filters?.status &&
      filters.status !== 'all' &&
      i.status !== filters.status
    )
      return false

    if (
      filters?.urgency &&
      filters.urgency !== 'all' &&
      i.urgency !== filters.urgency
    )
      return false

    return true
  })

  return (
    <div
      style={{ height }}
      className="overflow-hidden rounded-2xl border border-white/40 shadow-lg"
    >
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController center={center} />

        {onLocationSelect && (
          <LocationSelector
            onLocationSelect={onLocationSelect}
          />
        )}

        {filtered.map((issue) => (
          <Marker
            key={issue.id}
            position={[
              issue.location.lat,
              issue.location.lng,
            ]}
            icon={createIcon(
              issue.category,
              issue.urgency
            )}
          >
            <Popup>
              <div className="min-w-[200px]">
                <p className="font-semibold text-sm">
                  {issue.title}
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  {issue.region} ·{' '}
                  {URGENCY_LABELS[issue.urgency]}
                </p>

                <Link
                  to={`/issues/${issue.id}`}
                  className="text-teal-600 text-xs font-medium mt-2 inline-block"
                >
                  View Details →
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}

        {selectedLocation && (
          <>
            <Marker
              position={[
                selectedLocation.lat,
                selectedLocation.lng,
              ]}
              icon={createIcon('other', 'medium')}
            />

            <Circle
              center={[
                selectedLocation.lat,
                selectedLocation.lng,
              ]}
              radius={500}
              pathOptions={{
                color: '#14b8a6',
                fillColor: '#14b8a6',
                fillOpacity: 0.1,
                weight: 1,
              }}
            />
          </>
        )}
      </MapContainer>
    </div>
  )
}

interface MiniMapProps {
  location: { lat: number; lng: number }
  status: IssueStatus
  region: string
}

export function MiniIssueMap({
  location,
  status,
  region,
}: MiniMapProps) {
  const coords = `${location.lat.toFixed(
    6
  )}, ${location.lng.toFixed(6)}`

  return (
    <div className="relative">
      <div
        style={{ height: '250px' }}
        className="overflow-hidden rounded-2xl border border-white/40 shadow-lg"
      >
        <MapContainer
          center={[location.lat, location.lng]}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Marker
            position={[location.lat, location.lng]}
            icon={createIcon('other', 'medium')}
          />

          <Circle
            center={[location.lat, location.lng]}
            radius={200}
            pathOptions={{
              color: '#14b8a6',
              fillColor: '#14b8a6',
              fillOpacity: 0.15,
              weight: 2,
            }}
          />
        </MapContainer>
      </div>

      <div className="absolute top-3 right-3 z-[1000]">
        <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold shadow-lg backdrop-blur-sm">
          {STATUS_LABELS[status]}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={() => copyToClipboard(coords)}
          className="flex items-center gap-1.5 rounded-lg bg-civic-50 px-3 py-1.5 text-xs font-medium text-civic-700 hover:bg-civic-100"
        >
          <Copy className="h-3 w-3" />
          {coords}
        </button>

        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-100"
        >
          <Navigation className="h-3 w-3" />
          Directions
        </a>
      </div>

      <p className="mt-1 text-xs text-civic-500">
        {region}
      </p>
    </div>
  )
}

export function CategoryFilter({
  value,
  onChange,
}: {
  value: IssueCategory | 'all'
  onChange: (v: IssueCategory | 'all') => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onChange('all')}
        className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
          value === 'all'
            ? 'bg-teal-600 text-white'
            : 'bg-civic-100 text-civic-700 hover:bg-civic-200'
        }`}
      >
        All
      </button>

      {CATEGORIES.map((cat) => (
        <button
          key={cat.value}
          onClick={() => onChange(cat.value)}
          className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
            value === cat.value
              ? 'bg-teal-600 text-white'
              : 'bg-civic-100 text-civic-700 hover:bg-civic-200'
          }`}
        >
          {cat.icon} {cat.label}
        </button>
      ))}
    </div>
  )
}