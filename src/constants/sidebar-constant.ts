import {
  Album,
  Armchair,
  LayoutDashboard,
  SquareMenu,
  Users,
} from 'lucide-react';
import { keyof } from 'zod';

export const SIDEBAR_MENU_LIST = {
  admin: [
    {
      title: 'Dashboard',
      url: '/admin',
      icon: LayoutDashboard,
    },
    {
      title: 'Order',
      url: '/order',
      icon: Album,
    },
    {
      title: 'Menu',
      url: '/admin/menu',
      icon: SquareMenu,
    },
    {
      title: 'Table',
      url: '/admin/table',
      icon: Armchair,
    },
    {
      title: 'User',
      url: '/admin/user',
      icon: Users,
    },
  ],
  cashier: [
    {
      title: 'Order',
      url: '/order',
      icon: Album,
    },
  ],
  kitchen: [
    {
      title: 'Order',
      url: '/order',
      icon: Album,
    },
  ],
};

export type SIDEBAR_MENU_KEY = keyof typeof SIDEBAR_MENU_LIST;
