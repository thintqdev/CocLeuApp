'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import Button from '@/components/common/Button';
import { API_BASE_URL } from '@/constants';

export default function EditZone({ params }: { params: Promise<{ id: string, zoneId: string }> }) {
  const resolvedParams = use(params);
  const floorId = resolvedParams.id;
  const zoneId = resolvedParams.zoneId;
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/zones/${zoneId}`)
      .then((res) => res.json())
      .then((data) => {
        setFormData({
          name: data.name,
          description: data.description || '',
          color: data.color || '#3b82f6',
          width: data.width?.toString() || '',
          length: data.length?.toString() || '',
          area: data.area?.toString() || '',
          x: data.x?.toString() || '0',
          y: data.y?.toString() || '0'
        });
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [zoneId]);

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
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/zones/${zoneId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        router.push(`/admin/floors/${floorId}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Bạn có chắc chắn muốn xóa ngành hàng này? Việc này có thể ảnh hưởng đến các quầy sáp thuộc ngành hàng.')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/zones/${zoneId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        router.push(`/admin/floors/${floorId}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Đang tải...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Chỉnh sửa ngành hàng: {formData.name}</h1>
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
            />
          </div>
          <div className={styles.field}>
            <label>Chiều dài (m)</label>
            <input
              type="number"
              step="0.1"
              value={formData.length}
              onChange={(e) => setFormData({ ...formData, length: e.target.value })}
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
            />
          </div>
          <div className={styles.field}>
            <label>Tọa độ Y (m)</label>
            <input
              type="number"
              step="0.1"
              value={formData.y}
              onChange={(e) => setFormData({ ...formData, y: e.target.value })}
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
          />
        </div>

        <div className={styles.field}>
          <label>Mô tả</label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div className={styles.actions}>
          <Button type="button" variant="ghost" onClick={handleDelete} style={{ color: '#ef4444', marginRight: 'auto' }}>
            Xóa ngành hàng
          </Button>
          <Button type="submit" variant="primary" isLoading={saving}>Cập nhật</Button>
        </div>
      </form>
    </div>
  );
}
