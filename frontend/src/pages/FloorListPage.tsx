import { useState, useEffect } from 'react';
import { Card, Button, Modal, Form, Input, InputNumber, message, Popconfirm, Row, Col, Statistic, Tag, Typography } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, LayoutOutlined, AppstoreOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { floorAPI } from '../services/api';
import type { Floor } from '../services/api';

const { Title, Text } = Typography;

function FloorListPage() {
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingFloor, setEditingFloor] = useState<Floor | null>(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const fetchFloors = async () => {
    try {
      setLoading(true);
      const response = await floorAPI.getAll();
      setFloors(response.data);
    } catch (error) {
      message.error('Failed to fetch floors');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFloors();
  }, []);

  const handleCreate = () => {
    setEditingFloor(null);
    form.resetFields();
    form.setFieldsValue({ width: 100, height: 100 });
    setModalVisible(true);
  };

  const handleEdit = (floor: Floor) => {
    setEditingFloor(floor);
    form.setFieldsValue(floor);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await floorAPI.delete(id);
      message.success('Floor deleted successfully');
      fetchFloors();
    } catch (error) {
      message.error('Failed to delete floor');
      console.error(error);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingFloor) {
        await floorAPI.update(editingFloor.id, values);
        message.success('Floor updated successfully');
      } else {
        await floorAPI.create(values);
        message.success('Floor created successfully');
      }
      setModalVisible(false);
      fetchFloors();
    } catch (error) {
      message.error('Failed to save floor');
      console.error(error);
    }
  };

  return (
    <div style={{ maxWidth: 1400, margin: '20px auto', padding: '0 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <Title level={2} style={{ margin: 0 }}>Quản lý Sơ đồ Tầng</Title>
          <Text type="secondary">Quản lý và thiết kế vị trí các sạp hàng, điểm dịch vụ trên từng mặt sàn.</Text>
        </div>
        <Button type="primary" size="large" icon={<PlusOutlined />} onClick={handleCreate} style={{ borderRadius: 8, height: 45, padding: '0 24px' }}>
          Thêm Tầng Mới
        </Button>
      </div>

      <Row gutter={[24, 24]}>
        {loading ? (
          <Col span={24} style={{ textAlign: 'center', padding: '100px 0' }}>Đang tải...</Col>
        ) : floors.length === 0 ? (
          <Col span={24}>
            <Card style={{ textAlign: 'center', padding: '60px 0', borderStyle: 'dashed' }}>
              <Text type="secondary">Chưa có dữ liệu tầng nào. Hãy tạo tầng đầu tiên của bạn!</Text>
            </Card>
          </Col>
        ) : (
          floors.map((floor) => (
            <Col xs={24} md={12} xl={8} key={floor.id}>
              <Card 
                hoverable
                style={{ borderRadius: 12, overflow: 'hidden' }}
                bodyStyle={{ padding: 24 }}
                actions={[
                  <EditOutlined key="edit" onClick={() => handleEdit(floor)} />,
                  <LayoutOutlined key="design" onClick={() => navigate(`/floors/${floor.id}/edit`)} style={{ color: '#1890ff' }} />,
                  <Popconfirm
                    key="delete"
                    title="Xóa tầng này?"
                    description="Tất cả dữ liệu sạp và điểm dịch vụ sẽ bị mất."
                    onConfirm={() => handleDelete(floor.id)}
                  >
                    <DeleteOutlined style={{ color: '#ff4d4f' }} />
                  </Popconfirm>
                ]}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
                  <div>
                    <Text type="secondary" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>FLOOR ID: {floor.id}</Text>
                    <Title level={4} style={{ margin: '4px 0 0 0' }}>{floor.name}</Title>
                  </div>
                  <div style={{ padding: 8, backgroundColor: '#f0f2f5', borderRadius: 8 }}>
                    <LayoutOutlined style={{ fontSize: 24, color: '#595959' }} />
                  </div>
                </div>

                <Row gutter={16} style={{ marginBottom: 20 }}>
                  <Col span={12}>
                    <Statistic 
                      title="Sạp hàng" 
                      value={floor.stalls?.length || 0} 
                      prefix={<AppstoreOutlined style={{ fontSize: 14 }} />}
                      valueStyle={{ fontSize: 20, fontWeight: 'bold' }}
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic 
                      title="Tiện ích" 
                      value={floor.pois?.length || 0} 
                      prefix={<EnvironmentOutlined style={{ fontSize: 14 }} />}
                      valueStyle={{ fontSize: 20, fontWeight: 'bold' }}
                    />
                  </Col>
                </Row>

                <div style={{ display: 'flex', gap: 8 }}>
                  <Tag color="default">{floor.width}m x {floor.height}m</Tag>
                  <Tag color="blue">Kích thước thực tế</Tag>
                </div>

                <div style={{ marginTop: 24 }}>
                  <Button 
                    type="primary" 
                    block 
                    icon={<LayoutOutlined />} 
                    onClick={() => navigate(`/floors/${floor.id}/edit`)}
                    style={{ borderRadius: 8, height: 40, fontWeight: 500 }}
                  >
                    Mở Trình Biên Tập Map
                  </Button>
                </div>
              </Card>
            </Col>
          ))
        )}
      </Row>

      <Modal
        title={editingFloor ? 'Chỉnh sửa Thông tin Tầng' : 'Tạo Tầng Mới'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        okText="Lưu thông tin"
        cancelText="Hủy"
        style={{ top: 100 }}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="Tên Tầng"
            rules={[{ required: true, message: 'Vui lòng nhập tên tầng' }]}
          >
            <Input placeholder="Ví dụ: Tầng Trệt, Tầng 1 - Khu VIP..." size="large" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="width"
                label="Chiều rộng (mét)"
                rules={[{ required: true, message: 'Nhập chiều rộng' }]}
              >
                <InputNumber min={10} max={1000} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="height"
                label="Chiều cao (mét)"
                rules={[{ required: true, message: 'Nhập chiều cao' }]}
              >
                <InputNumber min={10} max={1000} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
}

export default FloorListPage;
