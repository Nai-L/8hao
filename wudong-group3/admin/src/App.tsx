import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Layout, Menu, Button } from 'antd';
import {
  HomeOutlined,
  AppstoreOutlined,
  CalendarOutlined,
  OrderedListOutlined,
  StarOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import AuthGuard from './components/AuthGuard';
import Login from './pages/Login';
import BnbList from './pages/BnbList';
import RoomTypeList from './pages/RoomTypeList';
import RoomCalendar from './pages/RoomCalendar';
import OrderList from './pages/OrderList';

const { Header, Sider, Content } = Layout;

function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { key: '/bnb', icon: <HomeOutlined />, label: '民宿管理' },
    { key: '/room-type', icon: <AppstoreOutlined />, label: '房型管理' },
    { key: '/room-calendar', icon: <CalendarOutlined />, label: '房态日历' },
    { key: '/orders', icon: <OrderedListOutlined />, label: '订单管理' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    navigate('/login');
  };

  const currentPath = '/' + location.pathname.split('/')[1];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={220}
        style={{
          background: '#fff',
          borderRight: '1px solid #f0f0f0',
        }}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: '1px solid #f0f0f0',
        }}>
          <h1 style={{
            fontSize: 18,
            fontWeight: 700,
            color: '#1F5FA8',
            margin: 0,
          }}>
            🏠 乌东民宿管理
          </h1>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[currentPath]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0, marginTop: 8 }}
        />
      </Sider>
      <Layout>
        <Header style={{
          background: '#fff',
          padding: '0 24px',
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          borderBottom: '1px solid #f0f0f0',
          height: 64,
        }}>
          <span style={{ marginRight: 16, color: '#595959' }}>
            {localStorage.getItem('admin_user') ? JSON.parse(localStorage.getItem('admin_user')!).name : '管理员'}
          </span>
          <Button
            type="text"
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            danger
          >
            退出登录
          </Button>
        </Header>
        <Content style={{
          margin: 16,
          padding: 24,
          background: '#fff',
          borderRadius: 8,
          minHeight: 280,
          overflow: 'auto',
        }}>
          <Routes>
            <Route path="/bnb" element={<BnbList />} />
            <Route path="/room-type" element={<RoomTypeList />} />
            <Route path="/room-calendar" element={<RoomCalendar />} />
            <Route path="/orders" element={<OrderList />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

function App() {
  return (
    <AuthGuard>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={<AdminLayout />} />
      </Routes>
    </AuthGuard>
  );
}

export default App;
