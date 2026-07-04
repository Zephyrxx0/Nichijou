"use client";

import React, { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";
import "leaflet/dist/leaflet.css";

import { CHICAGO_WARDS, getWardLocation } from "@/db/data/chicago-wards";
import { PlannerAggregate } from "@/db/types";
import { Map as ShadcnMap, MapTileLayer as TileLayer, MapZoomControl } from "@/components/ui/map";

const domainColors: Record<string, string> = {
  transit: "var(--domain-transit)",
  environment: "var(--domain-environment)",
  healthcare: "var(--domain-healthcare)",
  community: "var(--domain-community)",
  reports: "var(--domain-reports)",
};

interface PlannerMapProps {
  aggregates: PlannerAggregate[];
  anomalyCounts: Array<{ward_id: number; domain: string; count: number; max_severity: string}>;
  onWardTap?: (wardId: number, latlng: L.LatLng, map: L.Map) => void;
}

function HeatmapOverlay({ aggregates, anomalyCounts }: {
  aggregates: PlannerAggregate[];
  anomalyCounts: Array<{ward_id: number; domain: string; count: number; max_severity: string}>;
}) {
  const map = useMap();
  const heatLayerRef = useRef<L.Layer | null>(null);

  useEffect(() => {
    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
    }

    const points: [number, number, number][] = [];
    
    // Group aggregates by ward to compute a combined intensity
    const intensityByWard = new Map<number, number>();
    
    aggregates.forEach(agg => {
      let intensity = agg.avg_value / 100; // rough normalization
      intensityByWard.set(agg.ward_id, (intensityByWard.get(agg.ward_id) || 0) + intensity);
    });

    // Boost anomalies
    anomalyCounts.forEach(ac => {
      let current = intensityByWard.get(ac.ward_id) || 0;
      intensityByWard.set(ac.ward_id, current + 0.5); // Boost
    });

    intensityByWard.forEach((intensity: number, ward_id: number) => {
      const loc = getWardLocation(ward_id);
      if (loc) {
        // cap at 1.0
        const finalIntensity = Math.min(1.0, intensity);
        points.push([loc.lat, loc.lng, finalIntensity]);
      }
    });

    if (points.length > 0) {
      heatLayerRef.current = (L as any).heatLayer(points, {
        radius: 25,
        blur: 15,
        maxZoom: 18,
        minOpacity: 0.15,
        max: 1.0
      }).addTo(map);
    }

    return () => {
      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current);
      }
    };
  }, [map, aggregates, anomalyCounts]);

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

export function PlannerMap({ aggregates, anomalyCounts, onWardTap }: PlannerMapProps) {
  return (
    <ShadcnMap center={[41.8781, -87.6298]} zoom={12} className="h-full w-full">
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution="&copy; OpenStreetMap contributors &copy; CARTO"
      />
      <MapZoomControl />
      <HeatmapOverlay aggregates={aggregates} anomalyCounts={anomalyCounts} />
      <TapHandler onWardTap={onWardTap} />
    </ShadcnMap>
  );
}
