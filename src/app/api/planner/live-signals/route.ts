import { NextResponse } from "next/server";
import { CHICAGO_WARDS } from "@/db/data/chicago-wards";

interface GeoPoint {
  lat: number;
  lng: number;
  wardId: number;
  type: string; // '311', 'crime', 'aqi'
  value?: number; // For AQI
}

// Haversine distance to find nearest ward
function getNearestWard(lat: number, lng: number): number {
  let minDistance = Infinity;
  let closestWard = -1;

  for (const ward of CHICAGO_WARDS) {
    const dLat = (ward.lat - lat) * (Math.PI / 180);
    const dLng = (ward.lng - lng) * (Math.PI / 180);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat * (Math.PI / 180)) * Math.cos(ward.lat * (Math.PI / 180)) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = 6371 * c; // Earth radius in km

    if (distance < minDistance) {
      minDistance = distance;
      closestWard = ward.ward_id;
    }
  }
  return closestWard;
}

export async function GET(): Promise<NextResponse> {
  try {
    const points: GeoPoint[] = [];
    
    // 1. Fetch 311 Service Requests (Last 48 hours approx)
    const ticketsRes = await fetch("https://data.cityofchicago.org/resource/v6vf-nfxy.json?$limit=500&$order=created_date%20DESC", { next: { revalidate: 300 } });
    if (ticketsRes.ok) {
      const tickets = await ticketsRes.json();
      tickets.forEach((t: any) => {
        if (t.latitude && t.longitude) {
          const lat = parseFloat(t.latitude);
          const lng = parseFloat(t.longitude);
          const wardId = t.ward ? parseInt(t.ward) : getNearestWard(lat, lng);
          points.push({ lat, lng, wardId, type: '311' });
        }
      });
    }

    // 2. Fetch Crimes (Last 48 hours approx)
    const crimesRes = await fetch("https://data.cityofchicago.org/resource/ijzp-q8t2.json?$limit=500&$order=date%20DESC", { next: { revalidate: 300 } });
    if (crimesRes.ok) {
      const crimes = await crimesRes.json();
      crimes.forEach((c: any) => {
        if (c.latitude && c.longitude) {
          const lat = parseFloat(c.latitude);
          const lng = parseFloat(c.longitude);
          const wardId = c.ward ? parseInt(c.ward) : getNearestWard(lat, lng);
          points.push({ lat, lng, wardId, type: 'crime' });
        }
      });
    }

    // 3. Fetch AQI Grid (9 points across Chicago)
    const lats = [41.7, 41.85, 42.0];
    const lngs = [-87.8, -87.65, -87.55];
    const fetchPromises = [];
    
    for (const lat of lats) {
      for (const lng of lngs) {
        fetchPromises.push(
          fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=us_aqi`, { next: { revalidate: 3600 } })
            .then(res => res.json())
            .then(data => {
              if (data?.current?.us_aqi) {
                const wardId = getNearestWard(lat, lng);
                points.push({ lat, lng, wardId, type: 'aqi', value: data.current.us_aqi });
              }
            }).catch(() => {}) // Ignore single point failures
        );
      }
    }
    
    await Promise.all(fetchPromises);

    // Calculate Ward aggregates for WardPopup
    const aggregates: Array<{ward_id: number; domain: string; avg_value: number}> = [];
    const wardData: Record<number, Record<string, number>> = {};
    
    // Initialize
    CHICAGO_WARDS.forEach(w => {
      wardData[w.ward_id] = { reports: 0, safety: 0, environment: 0 };
    });

    points.forEach(p => {
      if (p.wardId && wardData[p.wardId]) {
        if (p.type === '311') wardData[p.wardId].reports++;
        if (p.type === 'crime') wardData[p.wardId].safety++;
        if (p.type === 'aqi' && p.value) wardData[p.wardId].environment = p.value; // Store absolute AQI, not count
      }
    });

    Object.keys(wardData).forEach(wId => {
      const id = parseInt(wId);
      if (wardData[id].reports > 0) aggregates.push({ ward_id: id, domain: 'reports', avg_value: wardData[id].reports });
      if (wardData[id].safety > 0) aggregates.push({ ward_id: id, domain: 'safety', avg_value: wardData[id].safety });
      if (wardData[id].environment > 0) aggregates.push({ ward_id: id, domain: 'environment', avg_value: wardData[id].environment });
    });

    return NextResponse.json({ 
      points, 
      aggregates, 
      computedAt: new Date().toISOString() 
    });

  } catch (error) {
    console.error("[GET /api/planner/live-signals] Error:", error);
    return NextResponse.json({ error: "Failed to load live signals" }, { status: 500 });
  }
}
