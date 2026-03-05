// assets
import {
  DashboardOutlined,
  AppstoreOutlined,
  ShoppingOutlined,
  UserOutlined,
  EditOutlined,
  ScheduleOutlined,
  SendOutlined,
  ShoppingCartOutlined,
  SettingOutlined
} from '@ant-design/icons';

// icons
const icons = {
  DashboardOutlined,
  AppstoreOutlined,
  ShoppingOutlined,
  UserOutlined,
  EditOutlined,
  SendOutlined,
  ShoppingCartOutlined,
  ScheduleOutlined,
  SettingOutlined
};

// ==============================|| MENU ITEMS - Pure Bites ||============================== //

const grocery = {
  id: 'pure-bites',
  title: 'Pure Bites',
  type: 'group',
  children: [
    {
      id: 'dashboard',
      title: 'Dashboard',
      type: 'item',
      url: '/dashboard',
      icon: icons.DashboardOutlined,
      breadcrumbs: false
    },
    {
      id: 'categories',
      title: 'Categories',
      type: 'item',
      url: '/categories',
      icon: icons.AppstoreOutlined,
      breadcrumbs: false
    },
    {
      id: 'products',
      title: 'Products',
      type: 'item',
      url: '/products',
      icon: icons.ShoppingOutlined,
      breadcrumbs: false
    },
    {
      id: 'customers',
      title: 'Customers',
      type: 'item',
      url: '/customers',
      icon: icons.UserOutlined,
      breadcrumbs: false
    },
    {
      id: 'orders',
      title: 'Orders',
      type: 'item',
      url: '/orders',
      icon: icons.ShoppingCartOutlined,
      breadcrumbs: false
    },
    {
      id: 'daily-update',
      title: 'Daily Price Update',
      type: 'item',
      url: '/daily-update',
      icon: icons.EditOutlined,
      breadcrumbs: false
    },
    {
      id: 'send-update',
      title: 'Send WhatsApp Update',
      type: 'item',
      url: '/send-update',
      icon: icons.SendOutlined,
      breadcrumbs: false
    },
    {
      id: 'preferred-time',
      title: 'Preferred Time of Delivery',
      type: 'item',
      url: '/preferred-time',
      icon: icons.ScheduleOutlined,
      breadcrumbs: false
    },
    {
      id: 'Setting',
      title: 'Settings',
      type: 'item',
      url: '/settings',
      icon: icons.SettingOutlined,
      breadcrumbs: false
    }
  
  ]
};

export default grocery;




