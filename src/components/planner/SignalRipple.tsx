"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useMap } from "react-leaflet";
import { getWardLocation } from "@/db/data/chicago-wards";

interface SignalRippleProps {
  affectedWardIds: number[];
  onComplete?: () => void;
}

export function SignalRipple({ affectedWardIds, onComplete }: SignalRippleProps) {
  const map = useMap();
  const [positions, setPositions] = useState<Array<{id: number, x: number, y: number}>>([]);
  const [shouldAnimate, setShouldAnimate] = useState(true);

  useEffect(() => {
    // Respect prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      setShouldAnimate(false);
      onComplete?.();
      return;
    }

    const updatePositions = () => {
      const newPositions = affectedWardIds.map(wardId => {
        const loc = getWardLocation(wardId);
        if (!loc) return null;
        const point = map.latLngToContainerPoint([loc.lat, loc.lng]);
        return { id: wardId, x: point.x, y: point.y };
      }).filter(Boolean) as Array<{id: number, x: number, y: number}>;
      setPositions(newPositions);
    };

    updatePositions();
    map.on('move', updatePositions);
    map.on('zoom', updatePositions);

    return () => {
      map.off('move', updatePositions);
      map.off('zoom', updatePositions);
    };
  }, [map, affectedWardIds, onComplete]);

  if (!shouldAnimate || positions.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
      <AnimatePresence onExitComplete={onComplete}>
        {positions.map((pos, index) => (
          <motion.div
            key={pos.id}
            initial={{ scale: 0, opacity: 0.6 }}
            animate={{ scale: 4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 3,
              type: "spring",
              stiffness: 100,
              damping: 12,
              delay: index * 0.05
            }}
            className="absolute rounded-full"
            style={{
              left: pos.x - 30, // 60px base
              top: pos.y - 30,
              width: 60,
              height: 60,
              backgroundColor: "var(--domain-transit)",
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
