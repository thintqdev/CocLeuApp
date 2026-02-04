'use client';

import React from 'react';
import styles from './FloorMap.module.css';

interface Zone {
  id: number;
  name: string;
  color: string;
  width: number;
  length: number;
  x: number;
  y: number;
  type: string;
  area?: number;
}

interface FloorMapProps {
  floorWidth: number;
  floorLength: number;
  zones: Zone[];
  startZoneId?: number | null;
  endZoneId?: number | null;
  path?: { x: number; y: number }[];
  startPoint?: { x: number; y: number } | null;
  endPoint?: { x: number; y: number } | null;
  onZoneClick?: (zone: Zone) => void;
}

export default function FloorMap({ 
  floorWidth, 
  floorLength, 
  zones,
  startZoneId,
  endZoneId,
  path,
  startPoint,
  endPoint,
  onZoneClick
}: FloorMapProps) {
  // Scale factor to fit the map in the container
  const scale = 20; // 1 meter = 20 pixels
  const padding = 2; // meters of padding for rulers

  return (
    <div className={styles.mapContainer}>
      <header className={styles.mapHeader}>
        <h3 className={styles.mapTitle}>Sơ đồ mặt bằng chi tiết</h3>
        <div className={styles.scaleReference}>
          <div className={styles.scaleBar} style={{ width: scale }}></div>
          <span>1 mét ({scale}px)</span>
        </div>
      </header>
      <div className={styles.svgWrapper} style={{ width: (floorWidth + padding) * scale + 40 }}>
        <svg
          viewBox={`-${padding} -${padding} ${floorWidth + padding} ${floorLength + padding}`}
          className={styles.mapSvg}
          width={(floorWidth + padding) * scale}
          height={(floorLength + padding) * scale}
        >
          <defs>
            <pattern id="grid" width="1" height="1" patternUnits="userSpaceOnUse">
              <path d="M 1 0 L 0 0 0 1" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.05"/>
            </pattern>
            <pattern id="majorGrid" width="5" height="5" patternUnits="userSpaceOnUse">
              <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.1"/>
            </pattern>
            <pattern id="stairsPattern" width="0.5" height="0.5" patternUnits="userSpaceOnUse">
               <line x1="0" y1="0" x2="0.5" y2="0" stroke="rgba(255,255,255,0.3)" strokeWidth="0.05" />
               <line x1="0" y1="0" x2="0" y2="0.5" stroke="rgba(255,255,255,0.3)" strokeWidth="0.05" />
            </pattern>
          </defs>

          {/* Rulers background */}
          <rect x={-padding} y={-padding} width={floorWidth + padding} height={padding} fill="#1a1a1a" />
          <rect x={-padding} y={-padding} width={padding} height={floorLength + padding} fill="#1a1a1a" />

          {/* X Ruler Labels */}
          {Array.from({ length: Math.floor(floorWidth / 5) + 1 }).map((_, i) => (
            <text key={`x-${i}`} x={i * 5} y={-0.7} fontSize="0.7" fill="#888" textAnchor="middle">{i * 5}m</text>
          ))}

          {/* Y Ruler Labels */}
          {Array.from({ length: Math.floor(floorLength / 5) + 1 }).map((_, i) => (
            <text key={`y-${i}`} x={-0.7} y={i * 5} fontSize="0.7" fill="#888" textAnchor="end" dominantBaseline="middle">{i * 5}m</text>
          ))}

          {/* Main Floor Area */}
          <rect x="0" y="0" width={floorWidth} height={floorLength} fill="#050505" />
          <rect width={floorWidth} height={floorLength} fill="url(#grid)" />
          <rect width={floorWidth} height={floorLength} fill="url(#majorGrid)" />

          {/* Floor Boundary */}
          <rect
            x="0"
            y="0"
            width={floorWidth}
            height={floorLength}
            className={styles.floorBoundary}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="0.15"
          />

          {/* Zones */}
          {zones.map((zone) => {
            const isStart = zone.id === startZoneId;
            const isEnd = zone.id === endZoneId;
            const zoneClass = `${styles.zoneGroup} ${isStart ? styles.startZone : ''} ${isEnd ? styles.endZone : ''}`;
            
            return (
              <g 
                key={zone.id} 
                className={zoneClass}
                onClick={() => onZoneClick?.(zone)}
              >
                <rect
                  x={zone.x}
                  y={zone.y}
                  width={zone.width}
                  height={zone.length}
                  fill={zone.color + (['SALES', 'STAIRS', 'KIOSK'].includes(zone.type || 'SALES') ? '44' : '22')} 
                  stroke={zone.color}
                  strokeWidth="0.15"
                  className={`${styles.zoneRect} ${styles[(zone.type || 'SALES').toLowerCase()] || ''}`}
                />
                
                {zone.type === 'STAIRS' && (
                  <rect
                    x={zone.x}
                    y={zone.y}
                    width={zone.width}
                    height={zone.length}
                    fill="url(#stairsPattern)"
                    pointerEvents="none"
                  />
                )}

                <text
                  x={zone.x + zone.width / 2}
                  y={zone.y + zone.length / 2 - (['SALES', 'STAIRS', 'KIOSK'].includes(zone.type || 'SALES') ? 0.3 : 0)}
                  fontSize={['SALES', 'STAIRS', 'KIOSK'].includes(zone.type || 'SALES') ? '0.6' : '0.4'}
                  fill={['SALES', 'STAIRS', 'KIOSK'].includes(zone.type || 'SALES') ? 'white' : 'rgba(255,255,255,0.6)'}
                  textAnchor="middle"
                  className={styles.zoneLabel}
                >
                  {zone.name}
                </text>
                
                {['SALES', 'KIOSK'].includes(zone.type || 'SALES') && (
                  <text
                    x={zone.x + zone.width / 2}
                    y={zone.y + zone.length / 2 + 0.5}
                    fontSize="0.4"
                    fill="rgba(255,255,255,0.7)"
                    textAnchor="middle"
                    className={styles.zoneDimLabel}
                  >
                    {zone.width}m x {zone.length}m
                  </text>
                )}
              </g>
            );
          })}

          {/* Navigation Path */}
          {path && path.length > 1 && (
            <polyline
              points={path.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#ec4899"
              strokeWidth="0.3" 
              strokeDasharray="0.3 0.3"
              className={styles.pathLine}
            />
          )}

          {/* Start Point Marker (Only show if specified) */}
          {startPoint && (
            <g>
              <circle cx={startPoint.x} cy={startPoint.y} r="0.4" fill="#22c55e" opacity="0.4" className={styles.markerPulse} />
              <circle cx={startPoint.x} cy={startPoint.y} r="0.2" fill="#22c55e" stroke="white" strokeWidth="0.05" />
            </g>
          )}

          {/* End Point Marker (Only show if specified) */}
          {endPoint && (
            <g>
              <circle cx={endPoint.x} cy={endPoint.y} r="0.4" fill="#ec4899" opacity="0.4" className={styles.markerPulse} />
              <circle cx={endPoint.x} cy={endPoint.y} r="0.2" fill="#ec4899" stroke="white" strokeWidth="0.05" />
            </g>
          )}

        </svg>
      </div>
      <div className={styles.legend}>
        <p>* Chọn 2 địa điểm để tìm đường đi ngắn nhất. Các ô caro nhỏ tương ứng 1m x 1m.</p>
      </div>
    </div>
  );
}
