'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import Button from '@/components/common/Button';
import { API_BASE_URL } from '@/constants';

interface Floor {
  id: number;
  name: string;
  description: string;
  totalArea: number;
  _count: {
    zones: number;
  };
}

export default function AdminFloors() {
  const router = useRouter();
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/floors`)
      .then((res) => res.json())
      .then((data) => {
        setFloors(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1>Quản lý tầng</h1>
          <p>Danh sách các tầng trong khu chợ CocLeu</p>
        </div>
        <Button variant="primary" onClick={() => router.push('/admin/floors/new')}>+ Thêm tầng mới</Button>
      </header>

      {loading ? (
        <div className={styles.loading}>Đang tải...</div>
      ) : (
        <div className={styles.grid}>
          {floors.map((floor) => (
            <div key={floor.id} className={`${styles.card} glass`}>
              <div className={styles.cardHeader}>
                <h3>{floor.name}</h3>
                <div className={styles.badges}>
                  <span className={styles.badge}>{floor._count.zones} Khu vực</span>
                  <span className={`${styles.badge} ${styles.areaBadge}`}>{floor.totalArea || 0} m²</span>
                </div>
              </div>
              <p className={styles.description}>{floor.description}</p>
              <div className={styles.actions}>
                <Button variant="outline" size="sm" onClick={() => router.push(`/admin/floors/${floor.id}`)}> Xem chi tiết</Button>
                <Button variant="ghost" size="sm" onClick={() => router.push(`/admin/floors/${floor.id}/edit`)}>Chỉnh sửa</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
