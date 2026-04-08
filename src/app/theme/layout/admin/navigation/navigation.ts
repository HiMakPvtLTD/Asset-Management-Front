export interface NavigationItem {
  id: string;
  title: string;
  type: 'item' | 'collapse' | 'group';
  translate?: string;
  icon?: string;
  hidden?: boolean;
  url?: string;
  classes?: string;
  exactMatch?: boolean;
  external?: boolean;
  target?: boolean;
  breadcrumbs?: boolean;
  badge?: {
    title?: string;
    type?: string;
  };
  children?: NavigationItem[];
}

export const NavigationItems: NavigationItem[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    type: 'group',
    icon: 'icon-group',
    children: [
      {
        id: 'dashboard',
        title: 'Dashboard',
        type: 'item',
        url: '/dashboard',
        icon: 'feather icon-grid'
      },
    ]
  },
  {
    id: 'asset-component',
    title: 'Asset Management',
    type: 'group',
    icon: 'icon-group',
    children: [
      {
        id: 'basic',
        title: 'Assets',
        type: 'collapse',
        icon: 'feather icon-home',
        children: [
          {
            id: 'assets',
            title: 'All Assets',
            type: 'item',
            url: '/assets',
            //icon: 'feather icon-home'
          },
          {
            id: 'assign',
            title: 'Assign Assets',
            type: 'item',
            url: '/assign',
           // icon: 'feather icon-box'
          },
        ]
      }
    ]
  },
  {
    id: 'types-component',
    title: 'Add Details',
    type: 'group',
    icon: 'icon-group',
    children: [
      {
        id: 'basic',
        title: 'Add Details',
        type: 'collapse',
        icon: 'feather icon-box',
        children: [
          {
            id: 'type',
            title: 'Type Details',
            type: 'item',
            url: '/type',
            //icon: 'feather icon-package'
          },
          {
            id: 'department',
            title: 'Departments Details',
            type: 'item',
            url: '/department',
            //icon: 'feather icon-package'
          },
          {
            id: 'role',
            title: 'Role Details',
            type: 'item',
            url: '/role',
            //icon: 'feather icon-package'
          }
        ]
      }
    ]
  },
  {
    id: 'navigation',
    title: 'Employees',
    type: 'group',
    icon: 'icon-group',
    children: [
      {
        id: 'employee',
        title: 'Employees Details',
        type: 'item',
        url: '/employee',
        icon: 'feather icon-users'
      },
      // {
      //   id: 'allocation',
      //   title: 'Allocations Details',
      //   type: 'item',
      //   url: '/allocation-master',
      //   icon: 'feather icon-users'
      // }
    ]
  },
  {
    id: 'navigation',
    title: 'Reports',
    type: 'group',
    icon: 'icon-group',
    children: [
      {
        id: 'report',
        title: 'All Assign Reports',
        type: 'item',
        url: '/report',
        icon: 'feather icon-file-text'
      },
      // {
      //   id: 'allocation',
      //   title: 'Allocations Details',
      //   type: 'item',
      //   url: '/allocation-master',
      //   icon: 'feather icon-users'
      // }
    ]
  },
  {
    id: 'navigation',
    title: 'User Dashboard',
    type: 'group',
    icon: 'icon-group',
    children: [
      {
        id: 'userdashboard',
        title: 'User Dashboard',
        type: 'item',
        url: '/user-dashboard',
        icon: 'feather icon-grid'
      },
    ]
  },
  {
    id: 'navigation',
    title: 'User Tickets',
    type: 'group',
    icon: 'icon-group',
    children: [
      {
        id: 'usertickets',
        title: 'User Tickets',
        type: 'item',
        url: '/user-tickets',
        icon: 'bi bi-ticket-detailed'
      },
    ]
  },
];

