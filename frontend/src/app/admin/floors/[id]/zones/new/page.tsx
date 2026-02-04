'use client';

import { useState, use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import Button from '@/components/common/Button';
import { API_BASE_URL } from '@/constants';

export default function NewZone({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const floorId = resolvedParams.id;
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#3b82f6',
    width: '',
    length: '',
    area: '',
    x: '0',
    y: '0'
  });
  const [loading, setLoading] = useState(false);

  // Auto-calculate area
  useEffect(() => {
    const w = parseFloat(formData.width);
    const l = parseFloat(formData.length);
    if (!isNaN(w) && !isNaN(l)) {
      setFormData(prev => ({ ...prev, area: (w * l).toFixed(2) }));
    }
  }, [formData.width, formData.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/zones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, floorId }),
      });
      if (res.ok) {
        router.push(`/admin/floors/${floorId}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Thêm ngành hàng mới</h1>
        <Button variant="ghost" onClick={() => router.back()}>Quay lại</Button>
      </header>

      <form className={`${styles.form} glass`} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label>Tên ngành hàng</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Ví dụ: Rau củ quả"
          />
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label>Màu sắc hiển thị</label>
            <div className={styles.colorPicker}>
              <input
                type="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              />
              <input
                type="text"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label>Chiều rộng (m)</label>
            <input
              type="number"
              step="0.1"
              value={formData.width}
              onChange={(e) => setFormData({ ...formData, width: e.target.value })}
              placeholder="Ví dụ: 2.5"
            />
          </div>
          <div className={styles.field}>
            <label>Chiều dài (m)</label>
            <input
              type="number"
              step="0.1"
              value={formData.length}
              onChange={(e) => setFormData({ ...formData, length: e.target.value })}
              placeholder="Ví dụ: 5.0"
            />
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label>Tọa độ X (m)</label>
            <input
              type="number"
              step="0.1"
              value={formData.x}
              onChange={(e) => setFormData({ ...formData, x: e.target.value })}
              placeholder="Khoảng cách từ mép trái"
            />
          </div>
          <div className={styles.field}>
            <label>Tọa độ Y (m)</label>
            <input
              type="number"
              step="0.1"
              value={formData.y}
              onChange={(e) => setFormData({ ...formData, y: e.target.value })}
              placeholder="Khoảng cách từ mép trên"
            />
          </div>
        </div>

        <div className={styles.field}>
          <label>Diện tích (m²)</label>
          <input
            type="number"
            step="0.1"
            value={formData.area}
            onChange={(e) => setFormData({ ...formData, area: e.target.value })}
            placeholder="Tự động tính nế có Dài & Rộng"
          />
        </div>

        <div className={styles.field}>
          <label>Mô tả</label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Thông tin thêm về ngành hàng..."
          />
        </div>

        <div className={styles.actions}>
          <Button type="submit" variant="primary" isLoading={loading}>Lưu ngành hàng</Button>
        </div>
      </form>
    </div>
  );
}
