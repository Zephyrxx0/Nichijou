"use client";

import React, { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";
import "leaflet/dist/leaflet.css";

import { CHICAGO_WARDS, getWardLocation } from "@/db/data/chicago-wards";
import { PlannerAggregate } from "@/db/types";
import { Map as ShadcnMap, MapTileLayer as TileLayer, MapZoomControl } from "@/components/ui/map";

import { domainColors } from "@/lib/domain/tokens";

interface PlannerMapProps {
  aggregates: PlannerAggregate[];
  points: Array<{lat: number; lng: number; wardId: number; type: string; value?: number}>;
  showCrime?: boolean;
  showAQI?: boolean;
  show311?: boolean;
  onWardTap?: (wardId: number, latlng: L.LatLng, map: L.Map) => void;
}

function LiveSignalsLayers({ 
  points, showCrime = true, showAQI = true, show311 = true 
}: { 
  points: PlannerMapProps['points'], showCrime?: boolean, showAQI?: boolean, show311?: boolean 
}) {
  const map = useMap();
  const layersRef = useRef<{
    crimeHeat?: L.Layer;
    aqiHeat?: L.Layer;
    markers?: L.LayerGroup;
  }>({});

  useEffect(() => {
    // Clean up old layers
    if (layersRef.current.crimeHeat) map.removeLayer(layersRef.current.crimeHeat);
    if (layersRef.current.aqiHeat) map.removeLayer(layersRef.current.aqiHeat);
    if (layersRef.current.markers) map.removeLayer(layersRef.current.markers);

    const crimePoints: [number, number, number][] = [];
    const aqiPoints: [number, number, number][] = [];
    const markers = L.layerGroup();

    points.forEach(p => {
      if (p.type === 'crime' && showCrime) {
        crimePoints.push([p.lat, p.lng, 0.8]); // High intensity for crime
      } else if (p.type === 'aqi' && showAQI) {
        // Normalize AQI (e.g. 0-100 to 0-1)
        const intensity = Math.min((p.value || 0) / 100, 1.0);
        aqiPoints.push([p.lat, p.lng, intensity]);
      } else if (p.type === '311' && show311) {
        const marker = L.circleMarker([p.lat, p.lng], {
          radius: 4,
          color: 'var(--state-warning)',
          fillColor: 'var(--state-warning)',
          fillOpacity: 0.6,
          weight: 1
        });
        marker.addTo(markers);
      }
    });

    // Render Crime Heatmap (Red)
    if (crimePoints.length > 0) {
      layersRef.current.crimeHeat = (L as any).heatLayer(crimePoints, {
        radius: 20,
        blur: 15,
        maxZoom: 18,
        minOpacity: 0.3,
        gradient: { 0.4: 'blue', 0.6: 'cyan', 0.7: 'lime', 0.8: 'yellow', 1.0: 'red' }
      }).addTo(map);
    }

    // Render AQI Heatmap (Green/Yellow)
    if (aqiPoints.length > 0) {
      layersRef.current.aqiHeat = (L as any).heatLayer(aqiPoints, {
        radius: 60,
        blur: 40,
        maxZoom: 14,
        minOpacity: 0.2,
        gradient: { 0.2: 'green', 0.5: 'yellow', 0.8: 'orange', 1.0: 'red' }
      }).addTo(map);
    }

    // Render 311 Markers
    layersRef.current.markers = markers.addTo(map);

    return () => {
      if (layersRef.current.crimeHeat) map.removeLayer(layersRef.current.crimeHeat);
      if (layersRef.current.aqiHeat) map.removeLayer(layersRef.current.aqiHeat);
      if (layersRef.current.markers) map.removeLayer(layersRef.current.markers);
    };
  }, [map, points, showCrime, showAQI, show311]);

  return null;
}

function TapHandler({ onWardTap }: { onWardTap?: (wardId: number, latlng: L.LatLng, map: L.Map) => void }) {
  const map = useMap();

  useEffect(() => {
    if (!onWardTap) return;

    const onClick = (e: L.LeafletMouseEvent) => {
      // Find closest ward within 44px
      let closestWardId = -1;
      let minDistance = Infinity;

      CHICAGO_WARDS.forEach(w => {
        const p1 = map.latLngToContainerPoint(e.latlng);
        const p2 = map.latLngToContainerPoint([w.lat, w.lng]);
        const dist = p1.distanceTo(p2);
        
        if (dist < 44 && dist < minDistance) {
          closestWardId = w.ward_id;
          minDistance = dist;
        }
      });

      if (closestWardId !== -1) {
        onWardTap(closestWardId, e.latlng, map);
      }
    };

    map.on('click', onClick);
    return () => {
      map.off('click', onClick);
    };
  }, [map, onWardTap]);

  return null;
}

export function PlannerMap({ aggregates, points, showCrime, showAQI, show311, onWardTap }: PlannerMapProps) {
  return (
    <ShadcnMap center={[41.8781, -87.6298]} zoom={12} className="h-full w-full">
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution="&copy; OpenStreetMap contributors &copy; CARTO"
      />
      <MapZoomControl position="bottom-20 right-4" />
      <LiveSignalsLayers points={points} showCrime={showCrime} showAQI={showAQI} show311={show311} />
      <TapHandler onWardTap={onWardTap} />
    </ShadcnMap>
  );
}
