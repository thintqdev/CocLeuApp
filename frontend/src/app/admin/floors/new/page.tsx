'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import Button from '@/components/common/Button';
import { API_BASE_URL } from '@/constants';

export default function NewFloor() {
  const router = useRouter();
  const [formData, setFormData] = useState({ 
    name: '', 
    description: '', 
    totalArea: '', 
    width: '', 
    length: '' 
  });
  const [loading, setLoading] = useState(false);

  // Auto-calculate area
  useEffect(() => {
    const w = parseFloat(formData.width);
    const l = parseFloat(formData.length);
    if (!isNaN(w) && !isNaN(l)) {
      setFormData(prev => ({ ...prev, totalArea: (w * l).toFixed(2) }));
    }
  }, [formData.width, formData.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/floors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        router.push('/admin/floors');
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
        <h1>Thêm tầng mới</h1>
        <Button variant="ghost" onClick={() => router.back()}>Quay lại</Button>
      </header>

      <form className={`${styles.form} glass`} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label>Tên tầng</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Ví dụ: Tầng 4"
          />
        </div>
        <div className={styles.row}>
          <div className={styles.field}>
            <label>Chiều rộng (m)</label>
            <input
              type="number"
              step="0.01"
              value={formData.width}
              onChange={(e) => setFormData({ ...formData, width: e.target.value })}
              placeholder="Ví dụ: 45.0"
            />
          </div>
          <div className={styles.field}>
            <label>Chiều dài (m)</label>
            <input
              type="number"
              step="0.01"
              value={formData.length}
              onChange={(e) => setFormData({ ...formData, length: e.target.value })}
              placeholder="Ví dụ: 26.1"
            />
          </div>
        </div>
        <div className={styles.field}>
          <label>Diện tích tổng (m²)</label>
          <input
            type="number"
            step="0.01"
            value={formData.totalArea}
            onChange={(e) => setFormData({ ...formData, totalArea: e.target.value })}
            placeholder="Tự động tính nếu có Dài & Rộng"
          />
        </div>
        <div className={styles.field}>
          <label>Mô tả</label>
          <textarea
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Mô tả về ngành hàng của tầng..."
          />
        </div>
        <div className={styles.actions}>
          <Button type="submit" variant="primary" isLoading={loading}>Lưu tầng</Button>
        </div>
      </form>
    </div>
  );
}
