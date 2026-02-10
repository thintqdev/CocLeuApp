import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Layout, Menu, Button } from 'antd';
import { HomeOutlined, EditOutlined, RobotOutlined } from '@ant-design/icons';

const { Header, Content, Footer, Sider } = Layout;

const MarketLayout = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={(value) => setCollapsed(value)}>
        <div style={{ height: 32, margin: 16, background: 'rgba(255, 255, 255, 0.2)', textAlign: 'center', color: 'white', lineHeight: '32px' }}>
          {!collapsed && "Cốc Lếu Market"}
        </div>
        <Menu theme="dark" defaultSelectedKeys={['1']} mode="inline">
          <Menu.Item key="1" icon={<HomeOutlined />}>
            <Link to="/">Trang chủ</Link>
          </Menu.Item>
          <Menu.Item key="2" icon={<EditOutlined />}>
             <Link to="/editor">Thiết kế Map</Link>
          </Menu.Item>
           <Menu.Item key="3" icon={<RobotOutlined />}>
             <Link to="/ai-guide">AI Hướng dẫn</Link>
          </Menu.Item>
        </Menu>
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: '#fff' }} />
        <Content style={{ margin: '16px 16px' }}>
          <div style={{ padding: 24, minHeight: 360, background: '#fff', borderRadius: '8px' }}>
            <Outlet />
          </div>
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          Coc Leu Market ©{new Date().getFullYear()} Created by Agents
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MarketLayout;
