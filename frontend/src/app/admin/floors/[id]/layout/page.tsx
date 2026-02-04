'use client';

import { useState, useEffect, use, useRef } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import Button from '@/components/common/Button';
import { API_BASE_URL } from '@/constants';

interface Zone {
  id: number | string; // string for temporary IDs
  name: string;
  color: string;
  width: number;
  length: number;
  x: number;
  y: number;
  type: string;
}

interface Floor {
  id: number;
  name: string;
  width: number;
  length: number;
  zones: Zone[];
}

export default function LayoutEditor({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const floorId = resolvedParams.id;
  const router = useRouter();
  
  const [floor, setFloor] = useState<Floor | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeZoneId, setActiveZoneId] = useState<number | string | null>(null);
  const [dragMode, setDragMode] = useState<'move' | 'resize' | null>(null);
  const [resizeHandle, setResizeHandle] = useState<'br' | null>(null); // bottom-right for now
  
  const scale = 25; // Zoomed in a bit more for better designing
  const snap = 0.5; // Drag snap to 0.5m
  const svgRef = useRef<SVGSVGElement>(null);

  const elementTypes = [
    { type: 'SALES', label: 'Sạp hàng', color: '#3b82f6', icon: '🏪' },
    { type: 'KIOSK', label: 'Sạp trống', color: '#475569', icon: '🏚️' },
    { type: 'PATH', label: 'Đường đi', color: '#1e293b', icon: '🚶' },
    { type: 'STAIRS', label: 'Cầu thang', color: '#ea580c', icon: '🪜' },
    { type: 'LOBBY', label: 'Sảnh', color: '#64748b', icon: '🔳' },
    { type: 'TOILET', label: 'Vệ sinh', color: '#0ea5e9', icon: '🚻' },
    { type: 'SERVICE', label: 'Kỹ thuật', color: '#64748b', icon: '⚙️' },
  ];

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/floors/${floorId}`)
      .then(res => res.json())
      .then(data => {
        setFloor(data);
        setLoading(false);
      });
  }, [floorId]);

  const handleZoneDrag = (e: React.MouseEvent, zoneId: number | string, mode: 'move' | 'resize' = 'move') => {
    e.stopPropagation();
    setActiveZoneId(zoneId);
    setDragMode(mode);
  };

  const addNewElement = (typeInfo: typeof elementTypes[0]) => {
    if (!floor) return;
    const newId = `new-${Date.now()}`;
    
    // Default dimensions
    let width = 4;
    let length = 4;
    if (typeInfo.type === 'PATH') { width = 2; length = 4; }
    else if (typeInfo.type === 'STAIRS') { width = 2; length = 4; }
    else if (typeInfo.type === 'KIOSK') { width = 2.5; length = 3; }

    const newZone: Zone = {
      id: newId,
      name: typeInfo.type === 'SALES' ? 'Khu vực mới' : typeInfo.label,
      color: typeInfo.color,
      width,
      length,
      x: 0,
      y: 0,
      type: typeInfo.type
    };
    setFloor({
      ...floor,
      zones: [...floor.zones, newZone]
    });
    setActiveZoneId(newId);
  };

  const deleteElement = (e: React.MouseEvent, id: number | string) => {
    e.stopPropagation();
    if (!floor) return;
    setFloor({
      ...floor,
      zones: floor.zones.filter(z => z.id !== id)
    });
    setActiveZoneId(null);
  };

  const updateZoneType = (id: number | string, type: string) => {
    if (!floor) return;
    const typeInfo = elementTypes.find(t => t.type === type);
    setFloor({
      ...floor,
      zones: floor.zones.map(z => z.id === id ? { 
        ...z, 
        type, 
        color: typeInfo?.color || z.color,
        name: z.name === 'Khu vực mới' || elementTypes.some(et => et.label === z.name) ? typeInfo?.label || z.name : z.name
      } : z)
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (activeZoneId === null || !floor || !svgRef.current || !dragMode) return;

    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svg.getScreenCTM()?.inverse());

    let x = Math.round(svgP.x / snap) * snap;
    let y = Math.round(svgP.y / snap) * snap;

    setFloor({
      ...floor,
      zones: floor.zones.map(z => {
        if (z.id === activeZoneId) {
          if (dragMode === 'move') {
            const newX = Math.max(0, Math.min(x - z.width / 2, floor.width - z.width));
            const newY = Math.max(0, Math.min(y - z.length / 2, floor.length - z.length));
            return { ...z, x: Math.round(newX / snap) * snap, y: Math.round(newY / snap) * snap };
          } else if (dragMode === 'resize') {
            const newWidth = Math.max(0.5, Math.min(x - z.x, floor.width - z.x));
            const newLength = Math.max(0.5, Math.min(y - z.y, floor.length - z.y));
            return { ...z, width: Math.round(newWidth / snap) * snap, length: Math.round(newLength / snap) * snap };
          }
        }
        return z;
      })
    });
  };

  const handleMouseUp = () => {
    setActiveZoneId(null);
    setDragMode(null);
  };

  const saveLayout = async () => {
    if (!floor) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/zones/batch`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          zones: floor.zones,
          floorId: floor.id 
        }),
      });
      if (res.ok) {
        alert('Đã lưu sơ đồ thiết kế thành công!');
        router.push(`/admin/floors/${floorId}`);
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi khi lưu sơ đồ');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !floor) return <div className={styles.loading}>Đang tải...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1>Thiết kế mặt bằng: {floor.name}</h1>
          <p>Kéo các thành phần từ thư viện và sắp xếp để tạo sơ đồ hoàn chỉnh.</p>
        </div>
        <div className={styles.actions}>
          <div className={styles.scaleInfo}>Tỉ lệ: 1m = {scale}px | Bước lưới: {snap}m</div>
          <Button variant="ghost" onClick={() => router.back()}>Hủy bỏ</Button>
          <Button variant="primary" onClick={saveLayout} isLoading={saving}>Lưu thiết kế</Button>
        </div>
      </header>

      <div className={styles.designerLayout}>
        <aside className={`${styles.sidebar} glass`}>
          {activeZoneId ? (
            <section className={styles.editSection}>
              <h3>Cài đặt khu vực</h3>
              {floor.zones.filter(z => z.id === activeZoneId).map(zone => (
                <div key={zone.id} className={styles.editorForm}>
                  <div className={styles.formGroup}>
                    <label>Tên gọi</label>
                    <input 
                      value={zone.name} 
                      onChange={(e) => setFloor({
                        ...floor,
                        zones: floor.zones.map(z => z.id === activeZoneId ? { ...z, name: e.target.value } : z)
                      })}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Loại không gian</label>
                    <select 
                      value={zone.type} 
                      onChange={(e) => updateZoneType(zone.id, e.target.value)}
                    >
                      {elementTypes.map(et => (
                        <option key={et.type} value={et.type}>{et.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                      <label>Rộng (m)</label>
                      <input 
                        type="number" 
                        step={snap}
                        value={zone.width}
                        onChange={(e) => setFloor({
                          ...floor,
                          zones: floor.zones.map(z => z.id === activeZoneId ? { ...z, width: parseFloat(e.target.value) } : z)
                        })}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Dài (m)</label>
                      <input 
                        type="number"
                        step={snap}
                        value={zone.length}
                        onChange={(e) => setFloor({
                          ...floor,
                          zones: floor.zones.map(z => z.id === activeZoneId ? { ...z, length: parseFloat(e.target.value) } : z)
                        })}
                      />
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    className={styles.deleteBtn}
                    onClick={(e) => deleteElement(e, zone.id)}
                  >
                    🗑️ Xóa thành phần
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={() => setActiveZoneId(null)}
                    style={{ marginTop: '0.5rem', width: '100%', fontSize: '0.8rem' }}
                  >
                    Đóng cài đặt
                  </Button>
                </div>
              ))}
            </section>
          ) : (
            <div style={{ padding: '1rem', textAlign: 'center', color: '#888', border: '1px dashed #333', borderRadius: '8px' }}>
              <p style={{ fontSize: '0.8rem' }}>Chọn một khu vực trên bản đồ để xem và chỉnh sửa thông số.</p>
            </div>
          )}

          <section className={styles.toolSection}>
            <h3>Thư viện thành phần</h3>
            <div className={styles.toolGrid}>
              {elementTypes.map(et => (
                <button 
                  key={et.type} 
                  className={styles.toolBtn}
                  onClick={() => addNewElement(et)}
                >
                  <span className={styles.toolIcon}>{et.icon}</span>
                  <span className={styles.toolLabel}>{et.label}</span>
                </button>
              ))}
            </div>
          </section>
        </aside>

        <main 
          className={`${styles.editorArea} glass`}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <div className={styles.svgContainer}>
            <svg
              ref={svgRef}
              viewBox={`-2 -2 ${floor.width + 2} ${floor.length + 2}`}
              width={(floor.width + 2) * scale}
              height={(floor.length + 2) * scale}
              className={styles.svgMap}
              onClick={() => setActiveZoneId(null)}
            >
              <defs>
                <pattern id="grid" width="1" height="1" patternUnits="userSpaceOnUse">
                  <path d="M 1 0 L 0 0 0 1" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.05"/>
                </pattern>
                <pattern id="majorGrid" width="5" height="5" patternUnits="userSpaceOnUse">
                  <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.1"/>
                </pattern>
                <pattern id="stairsPattern" width="0.5" height="0.5" patternUnits="userSpaceOnUse">
                   <line x1="0" y1="0" x2="0.5" y2="0" stroke="rgba(255,255,255,0.3)" strokeWidth="0.05" />
                   <line x1="0" y1="0" x2="0" y2="0.5" stroke="rgba(255,255,255,0.3)" strokeWidth="0.05" />
                </pattern>
              </defs>

              <rect x={-2} y={-2} width={floor.width + 4} height={floor.length + 4} fill="#000" />
              <rect x={0} y={0} width={floor.width} height={floor.length} fill="#050505" />
              
              {/* Rulers background */}
              <rect x={-2} y={-2} width={floor.width + 2} height={2} fill="#111" />
              <rect x={-2} y={-2} width={2} height={floor.length + 2} fill="#111" />

              <text key="x-origin" x={0} y={-0.7} fontSize="0.7" fill="#666" textAnchor="middle">0m</text>
              {Array.from({ length: Math.floor(floor.width / 5) }).map((_, i) => (
                <text key={`x-${i}`} x={(i + 1) * 5} y={-0.7} fontSize="0.7" fill="#666" textAnchor="middle">{(i + 1) * 5}m</text>
              ))}

              <text key="y-origin" x={-0.7} y={0} fontSize="0.7" fill="#666" textAnchor="end" dominantBaseline="middle">0m</text>
              {Array.from({ length: Math.floor(floor.length / 5) }).map((_, i) => (
                <text key={`y-${i}`} x={-0.7} y={(i + 1) * 5} fontSize="0.7" fill="#666" textAnchor="end" dominantBaseline="middle">{(i + 1) * 5}m</text>
              ))}

              <rect width={floor.width} height={floor.length} fill="url(#grid)" />
              <rect width={floor.width} height={floor.length} fill="url(#majorGrid)" />
              <rect width={floor.width} height={floor.length} fill="none" stroke="rgba(59, 130, 246, 0.5)" strokeWidth="0.1" />

              {/* Zones */}
              {floor.zones.map(zone => (
                <g 
                  key={zone.id} 
                  className={`${styles.zoneGroup} ${activeZoneId === zone.id ? styles.active : ''} ${styles[(zone.type || 'SALES').toLowerCase()] || ''}`}
                >
                  <rect
                    x={zone.x}
                    y={zone.y}
                    width={zone.width}
                    height={zone.length}
                    fill={zone.color}
                    fillOpacity={activeZoneId === zone.id ? 0.7 : (zone.type === 'PATH' ? 0.4 : 0.3)}
                    stroke={zone.color}
                    strokeWidth={activeZoneId === zone.id ? 0.25 : 0.15}
                    onMouseDown={(e) => handleZoneDrag(e, zone.id, 'move')}
                    style={{ cursor: 'move' }}
                  />
                  
                  {activeZoneId !== zone.id && zone.type === 'STAIRS' && (
                     <rect
                     x={zone.x}
                     y={zone.y}
                     width={zone.width}
                     height={zone.length}
                     fill="url(#stairsPattern)"
                     pointerEvents="none"
                   />
                  )}
                  
                  {/* Resize Handle (Bottom-Right) */}
                  {activeZoneId === zone.id && (
                    <circle 
                      cx={zone.x + zone.width} 
                      cy={zone.y + zone.length} 
                      r="0.4" 
                      fill="white" 
                      style={{ cursor: 'nwse-resize' }}
                      onMouseDown={(e) => handleZoneDrag(e, zone.id, 'resize')}
                    />
                  )}

                  <text
                    x={zone.x + zone.width / 2}
                    y={zone.y + zone.length / 2 - 0.2}
                    fontSize="0.5"
                    fill="white"
                    textAnchor="middle"
                    className={styles.zoneText}
                    pointerEvents="none"
                  >
                    {zone.name}
                  </text>
                  <text
                    x={zone.x + zone.width / 2}
                    y={zone.y + zone.length / 2 + 0.4}
                    fontSize="0.35"
                    fill="rgba(255,255,255,0.7)"
                    textAnchor="middle"
                    className={styles.zoneDimLabel}
                    pointerEvents="none"
                  >
                    {zone.width}x{zone.length}m
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </main>
      </div>
    </div>
  );
}
