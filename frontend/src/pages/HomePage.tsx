import { Card, Typography } from 'antd';

const { Title, Paragraph } = Typography;

function HomePage() {
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <Card>
        <Title level={2}>Welcome to CocLeu Market Manager</Title>
        <Paragraph>
          Manage your market floors, stalls, and points of interest with ease.
        </Paragraph>
        <Paragraph>
          <ul>
            <li>Create and manage multiple floors</li>
            <li>Design floor layouts with interactive map editor</li>
            <li>Add and position stalls on each floor</li>
            <li>Mark important points (entrances, exits, facilities)</li>
          </ul>
        </Paragraph>
      </Card>
    </div>
  );
}

export default HomePage;
