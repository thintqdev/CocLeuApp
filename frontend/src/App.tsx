import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Layout, Menu, Button } from 'antd';
import { HomeOutlined, AppstoreOutlined, ShoppingCartOutlined, UserOutlined } from '@ant-design/icons';
import HomePage from './pages/HomePage';
import FloorListPage from './pages/FloorListPage';
import MapEditorPage from './pages/MapEditorPage';
import './index.css';

const { Header, Content } = Layout;

function App() {
  return (
    <BrowserRouter>
      <Layout style={{ minHeight: '100vh' }}>
        <Header style={{ display: 'flex', alignItems: 'center', backgroundColor: '#fff' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            marginRight: 'auto' 
          }}>
            <ShoppingCartOutlined style={{ fontSize: 24, color: '#1890ff', marginRight: 12 }} />
            <div style={{ color: '#001529', fontSize: '18px', fontWeight: '800', letterSpacing: '-0.5px' }}>
              COCLÊU <span style={{ color: '#1890ff' }}>MAP</span>
            </div>
          </div>
          
          <Menu
            mode="horizontal"
            defaultSelectedKeys={['1']}
            style={{ 
                minWidth: '300px', 
                borderBottom: 'none',
                height: '64px',
                lineHeight: '64px'
            }}
            items={[
              {
                key: '1',
                icon: <HomeOutlined />,
                label: <Link to="/">Trang chủ</Link>,
              },
              {
                key: '2',
                icon: <AppstoreOutlined />,
                label: <Link to="/floors">Quản lý Tầng</Link>,
              },
            ]}
          />
          
          <div style={{ marginLeft: 20 }}>
            <Button type="text" icon={<UserOutlined />}>Admin</Button>
          </div>
        </Header>
        
        <Content style={{ background: '#f0f2f5' }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/floors" element={<FloorListPage />} />
            <Route path="/floors/:id/edit" element={<MapEditorPage />} />
          </Routes>
        </Content>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
