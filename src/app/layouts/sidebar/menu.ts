import { MenuItem } from './menu.model';
import { getUserRoleFromToken } from '../../core/utils/jwt-helper';

export const MENU: MenuItem[] = [
  {
    id: 1,
    label: 'MENUITEMS.MENU.TEXT',
    isTitle: true
  },
  {
    id: 2,
    label: 'MENUITEMS.DASHBOARD.TEXT',
    icon: 'ri-dashboard-2-line',
    subItems: [
      {
        id: 3,
        label: 'MENUITEMS.DASHBOARD.LIST.ANALYTICS',
        link: '/home/pages/dashboard/dashboard-agency',
        parentId: 2
      },
    ]
  },
  {
    id: 4,
    label: 'MENUITEMS.APPS.FEED',
    icon: 'ri-home-2-line',
    link: '/home/pages/apps/feed',
  },
  ...(getUserRoleFromToken() === 'AGENCY' ? [{
    id: 8,
    label: 'MENUITEMS.APPS.PROPERTIES',
    icon: 'ri-apps-2-line',
    subItems: [
      {
        id: 9,
        label: 'MENUITEMS.APPS.ADD.PROPERTIES',
        link: '/home/pages/apps/create-property',
        parentId: 8
      },
      {
        id: 10,
        label: 'MENUITEMS.APPS.LIST.PROPERTIES',
        link: '/home/pages/apps/properties',
        parentId: 8
      },
    ]
}] : []),

  ...(getUserRoleFromToken() === 'ADMIN' ? [{
    id: 11,
    label: 'MENUITEMS.APPS.AGENCIES',
    icon: 'ri-home-gear-line',
    link: '/home/pages/apps/agencies',
  }] : []),
  ...(getUserRoleFromToken() === 'ADMIN' ? [{
    id: 12,
    label: 'MENUITEMS.APPS.SUBSCRIPTION',
    icon: 'ri-wallet-line',
    subItems: [
      {
        id: 13,
        label: 'MENUITEMS.APPS.LIST.SUBSCRIPTION',
        link: '/home/pages/apps/subscription',
        parentId: 8
      },
    ]
  }] : []),
  ...(getUserRoleFromToken() === 'ADMIN' ? [{
    id: 14,
    label: 'MENUITEMS.APPS.BANK',
    icon: 'ri-wallet-line',
    subItems: [
      {
        id: 15,
        label: 'MENUITEMS.APPS.LIST.BANK',
        link: '/home/pages/apps/banks',
        parentId: 8
      },
    ]
  }] : []),
  ...(getUserRoleFromToken() === 'ADMIN' ? [{
    id: 16,
    label: 'MENUITEMS.APPS.PAYMENT',
    icon: 'ri-bank-card-line',
    link: '/home/pages/apps/payment',
  }] : []),
   ...(getUserRoleFromToken() === 'INDIVIDUAL' ? [{
    id: 17,
    label: 'MENUITEMS.APPS.APPOINTMENTS',
    icon: 'ri-calendar-check-line',
    link: '/home/pages/apps/appointments'
  }] : []),
  ...(getUserRoleFromToken() === 'AGENCY' ? [{
    id: 18,
    label: 'MENUITEMS.APPS.APPOINTMENTS',
    icon: 'ri-calendar-check-line',
    link: '/home/pages/apps/agency-appointments',
  }] : []),
];
