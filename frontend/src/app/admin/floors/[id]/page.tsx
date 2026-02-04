'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import Button from '@/components/common/Button';
import { API_BASE_URL } from '@/constants';
import FloorMap from '@/components/admin/FloorMap';
import { findPath, getAccessPoint } from '@/utils/pathfinding';

interface Zone {
  id: number;
  name: string;
  color: string;
  width: number;
  length: number;
  area: number;
  x: number;
  y: number;
  type: string;
  _count?: {
    units: number;
  };
}

interface Floor {
  id: number;
  name: string;
  description: string;
  width: number;
  length: number;
  totalArea: number;
  zones: Zone[];
}

export default function FloorDetails({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const router = useRouter();
  const [floor, setFloor] = useState<Floor | null>(null);
  const [loading, setLoading] = useState(true);

  // Pathfinding state
  const [startZoneId, setStartZoneId] = useState<number | null>(null);
  const [endZoneId, setEndZoneId] = useState<number | null>(null);
  const [path, setPath] = useState<{x: number, y: number}[]>([]);
  const [startPoint, setStartPoint] = useState<{ x: number, y: number } | null>(null);
  const [endPoint, setEndPoint] = useState<{ x: number, y: number } | null>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/floors/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setFloor(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    if (floor && startZoneId && endZoneId) {
      const foundPath = findPath(floor.width, floor.length, floor.zones, startZoneId, endZoneId);
      setPath(foundPath);
    } else {
      setPath([]); 
    }
  }, [startZoneId, endZoneId, floor]);

  // Calculate Start Point immediately
  useEffect(() => {
    if (floor && startZoneId) {
      const pt = getAccessPoint(floor.width, floor.length, floor.zones, startZoneId, endZoneId);
      setStartPoint(pt);
    } else {
      setStartPoint(null);
    }
  }, [startZoneId, endZoneId, floor]);

  // Calculate End Point immediately
  useEffect(() => {
    if (floor && endZoneId) {
      const pt = getAccessPoint(floor.width, floor.length, floor.zones, endZoneId, startZoneId);
      setEndPoint(pt);
    } else {
      setEndPoint(null);
    }
  }, [endZoneId, startZoneId, floor]);

  const handleZoneClick = (zone: Zone) => {
    // If clicking on START, unselect it
    if (startZoneId === zone.id) {
      setStartZoneId(null);
      return;
    }
    // If clicking on END, unselect it
    if (endZoneId === zone.id) {
      setEndZoneId(null);
      return;
    }

    // Selection flow
    if (!startZoneId) {
      setStartZoneId(zone.id);
    } else if (!endZoneId) {
      setEndZoneId(zone.id);
    } else {
      // If both selected, start a new path from this zone
      setStartZoneId(zone.id);
      setEndZoneId(null);
    }
  };

  const handleResetPath = () => {
    setStartZoneId(null);
    setEndZoneId(null);
    setPath([]);
  };

  if (loading) return <div className={styles.loading}>Đang tải...</div>;
  if (!floor) return <div className={styles.error}>Không tìm thấy thông tin tầng.</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.titleSection}>
          <Button variant="ghost" size="sm" onClick={() => router.push('/admin/floors')} className={styles.backBtn}>
            ← Quay lại
          </Button>
          <h1>{floor.name}</h1>
        </div>
        <div className={styles.headerActions}>
           <Button variant="outline" onClick={() => router.push(`/admin/floors/${id}/layout`)}>Chỉnh sửa sơ đồ</Button>
           <Button variant="outline" onClick={() => router.push(`/admin/floors/${id}/edit`)}>Cài đặt tầng</Button>
           <Button variant="primary" onClick={() => router.push(`/admin/floors/${id}/zones/new`)}>+ Thêm ngành hàng</Button>
        </div>
      </header>

      <section className={`${styles.statsGrid} glass`}>
        <div className={styles.statItem}>
          <span className={styles.label}>Diện tích tổng</span>
          <span className={styles.value}>{floor.totalArea} m²</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.label}>Kích thước</span>
          <span className={styles.value}>{floor.width}m x {floor.length}m</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.label}>Số ngành hàng</span>
          <span className={styles.value}>{floor.zones.length}</span>
        </div>
      </section>

      <div className={styles.navigationPanel}>
        <span className={styles.navLabel}>📍 Tìm đường:</span>
        <select 
          value={startZoneId || ''} 
          onChange={(e) => setStartZoneId(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">Chọn điểm xuất phát...</option>
          {floor.zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
        </select>
        <span className={styles.navigationArrow}>➜</span>
        <select 
          value={endZoneId || ''} 
          onChange={(e) => setEndZoneId(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">Chọn điểm đến...</option>
          {floor.zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
        </select>
        
        {(startZoneId || endZoneId) && (
          <Button variant="ghost" size="sm" onClick={handleResetPath}>Xóa lộ trình</Button>
        )}
        
        {path.length > 0 && (
           <span style={{ marginLeft: 'auto', fontSize: '0.9rem', color: '#10b981' }}>
             Đã tìm thấy đường đi ngắn nhất
           </span>
        )}
        {startZoneId && endZoneId && path.length === 0 && (
            <span style={{ marginLeft: 'auto', fontSize: '0.9rem', color: '#ef4444' }}>
              Không tìm thấy đường đi
            </span>
        )}
      </div>

      <section className={styles.mapSection}>
        <FloorMap 
          floorWidth={floor.width} 
          floorLength={floor.length} 
          zones={floor.zones}
          startZoneId={startZoneId}
          endZoneId={endZoneId}
          startPoint={startPoint}
          endPoint={endPoint}
          path={path}
          onZoneClick={handleZoneClick}
        />
      </section>

      <section className={styles.zonesSection}>
        <div className={styles.sectionHeader}>
          <h2>Danh sách ngành hàng</h2>
        </div>
        
        <div className={styles.zonesGrid}>
          {floor.zones.map((zone) => (
            <div key={zone.id} className={`${styles.zoneCard} glass`}>
              <div className={styles.zoneHeader} style={{ borderLeft: `4px solid ${zone.color || '#ccc'}` }}>
                <h3>{zone.name}</h3>
                <span className={styles.zoneStats}>{zone.width}x{zone.length}m</span>
              </div>
              <div className={styles.zoneBody}>
                <div className={styles.detailList}>
                  <div className={styles.detailItem}>
                    <span>Diện tích:</span>
                    <strong>{zone.area} m²</strong>
                  </div>
                  <div className={styles.detailItem}>
                    <span>Số quầy sạp:</span>
                    <strong>{zone._count?.units || 0}</strong>
                  </div>
                </div>
                <div className={styles.cardActions}>
                  <Button variant="ghost" size="sm" onClick={() => router.push(`/admin/floors/${id}/zones/${zone.id}/edit`)}>Sửa</Button>
                  <Button variant="outline" size="sm" onClick={() => router.push(`/admin/zones/${zone.id}/units`)}>Quản lý quầy sạp</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
