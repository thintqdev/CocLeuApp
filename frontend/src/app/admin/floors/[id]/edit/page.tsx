'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import Button from '@/components/common/Button';
import { API_BASE_URL } from '@/constants';

export default function EditFloor({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const router = useRouter();
  const [formData, setFormData] = useState({ 
    name: '', 
    description: '', 
    totalArea: '',
    width: '',
    length: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/floors/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setFormData({ 
          name: data.name, 
          description: data.description || '',
          totalArea: data.totalArea?.toString() || '',
          width: data.width?.toString() || '',
          length: data.length?.toString() || ''
        });
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    const w = parseFloat(formData.width);
    const l = parseFloat(formData.length);
    if (!isNaN(w) && !isNaN(l)) {
      setFormData(prev => ({ ...prev, totalArea: (w * l).toFixed(2) }));
    }
  }, [formData.width, formData.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/floors/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        router.push(`/admin/floors/${id}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Bạn có chắc chắn muốn xóa tầng này?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/floors/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        router.push('/admin/floors');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Đang tải...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Chỉnh sửa: {formData.name}</h1>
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
            />
          </div>
          <div className={styles.field}>
            <label>Chiều dài (m)</label>
            <input
              type="number"
              step="0.01"
              value={formData.length}
              onChange={(e) => setFormData({ ...formData, length: e.target.value })}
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
          />
        </div>
        <div className={styles.field}>
          <label>Mô tả</label>
          <textarea
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>
        <div className={styles.actions}>
          <Button type="button" variant="ghost" onClick={handleDelete} style={{ color: '#ef4444', marginRight: 'auto' }}>
            Xóa tầng
          </Button>
          <Button type="submit" variant="primary" isLoading={saving}>Cập nhật</Button>
        </div>
      </form>
    </div>
  );
}
