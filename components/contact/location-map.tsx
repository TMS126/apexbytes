// components/contact/location-map.tsx
"use client"

import "leaflet/dist/leaflet.css"

import { MapPinLine, Target } from "@phosphor-icons/react"
import { useState } from "react"
import { LayersControl, MapContainer, Marker, TileLayer, useMap } from "react-leaflet"
import L from "leaflet"
import { BIZ } from "@/lib/brand"

const center: [number, number] = [BIZ.lat, BIZ.lng]

const markerIcon = L.divIcon({
  className: "apexbytes-map-marker",
  html: '<span aria-hidden="true"><i></i></span>',
  iconSize: [36, 44],
  iconAnchor: [18, 40],
})

function RecenterButton() {
  const map = useMap()

  return (
    <button
      type="button"
      onClick={() => map.flyTo(center, 15, { duration: 0.65 })}
      className="abh-map-action inline-flex min-h-12 min-w-0 w-full items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold shadow-xl transition-colors active:scale-95"
      aria-label="Show ApexBytesHub on the map"
    >
      <Target size={16} weight="bold" aria-hidden="true" />
      <span className="truncate">ApexBytesHub</span>
    </button>
  )
}

function DirectionsButton() {
  const [message, setMessage] = useState("")

  const openDirections = () => {
    const params = new URLSearchParams({
      api: "1",
      destination: `${BIZ.lat},${BIZ.lng}`,
      travelmode: "driving",
    })
    const directionsUrl = `https://www.google.com/maps/dir/?${params.toString()}`
    // `noopener` makes window.open() return null even when the tab opens, which
    // would wrongly fall back to navigating this tab away as well.
    const opened = window.open(directionsUrl, "_blank")
    if (opened) opened.opener = null
    else window.location.assign(directionsUrl)
    setMessage(`Opening directions to ${BIZ.name} in Google Maps…`)
  }

  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-3 z-[1000] sm:inset-x-4 sm:bottom-4">
      <div className="mb-2 flex justify-end">
        {message && <p role="status" className="pointer-events-auto max-w-[min(100%,28rem)] rounded-lg bg-card/95 px-3 py-2 text-right text-xs font-medium leading-relaxed text-muted-foreground shadow-md">{message}</p>}
      </div>
      <div className="pointer-events-auto grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={openDirections}
          className="abh-map-action inline-flex min-h-12 min-w-0 w-full items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold shadow-xl transition-colors active:scale-95"
          aria-label={`Get directions to ${BIZ.name}`}
        >
          <MapPinLine size={16} weight="bold" aria-hidden="true" />
          <span className="truncate">Get directions</span>
        </button>
        <RecenterButton />
      </div>
    </div>
  )
}

function MapZoomControls() {
  const map = useMap()
  return (
    <div className="abh-map-zoom-control absolute right-3 top-1/2 z-[1000] -translate-y-1/2 overflow-hidden rounded-lg bg-card shadow-lg" role="group" aria-label="Map zoom controls">
      <button type="button" onClick={() => map.zoomIn()} title="Zoom in" aria-label="Zoom in" className="flex size-11 items-center justify-center text-xl font-medium text-foreground transition-colors hover:bg-muted">+</button>
      <button type="button" onClick={() => map.zoomOut()} title="Zoom out" aria-label="Zoom out" className="flex size-11 items-center justify-center text-xl font-medium text-foreground transition-colors hover:bg-muted">−</button>
    </div>
  )
}

export function LocationMap() {
  return (
    <div
            className="abh-contact-map relative h-full min-h-[360px] w-full overflow-hidden bg-muted dark:bg-card"
      role="region"
      aria-label={`Interactive map showing ${BIZ.name} at ${BIZ.address}`}
    >
      <MapContainer
        center={center}
        zoom={15}
        minZoom={4}
        scrollWheelZoom={false}
        zoomControl={false}
        className="absolute inset-0 z-0 h-full w-full"
        aria-label={`Interactive map showing ${BIZ.name} at ${BIZ.address}`}
      >
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="Street">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Satellite">
            <TileLayer
              attribution='Imagery &copy; <a href="https://www.esri.com/" target="_blank" rel="noreferrer">Esri</a>'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </LayersControl.BaseLayer>
        </LayersControl>
        <MapZoomControls />
        <Marker
          position={center}
          icon={markerIcon}
          title={`${BIZ.name} at ${BIZ.address}`}
          alt={`${BIZ.name} at ${BIZ.address}`}
          keyboard
        />
        <DirectionsButton />
      </MapContainer>
      <div className="pointer-events-none absolute inset-0 z-[500] bg-gradient-to-t from-black/15 via-transparent to-transparent" aria-hidden="true" />
    </div>
  )
}
