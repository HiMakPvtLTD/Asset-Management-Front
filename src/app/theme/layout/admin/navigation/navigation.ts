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

 // {
  //   id: 'ui-component',
  //   title: 'Ui Component',
  //   type: 'group',
  //   icon: 'icon-group',
  //   children: [
  //     {
  //       id: 'basic',
  //       title: 'Component',
  //       type: 'collapse',
  //       icon: 'feather icon-box',
  //       children: [
  //         {
  //           id: 'button',
  //           title: 'Button',
  //           type: 'item',
  //           url: '/component/button'
  //         },
  //         {
  //           id: 'badges',
  //           title: 'Badges',
  //           type: 'item',
  //           url: '/component/badges'
  //         },
  //         {
  //           id: 'breadcrumb-pagination',
  //           title: 'Breadcrumb & Pagination',
  //           type: 'item',
  //           url: '/component/breadcrumb-paging'
  //         },
  //         {
  //           id: 'collapse',
  //           title: 'Collapse',
  //           type: 'item',
  //           url: '/component/collapse'
  //         },
  //         {
  //           id: 'tabs-pills',
  //           title: 'Tabs & Pills',
  //           type: 'item',
  //           url: '/component/tabs-pills'
  //         },
  //         {
  //           id: 'typography',
  //           title: 'Typography',
  //           type: 'item',
  //           url: '/component/typography'
  //         }
  //       ]
  //     }
  //   ]
  // },
  // {
  //   id: 'Authentication',
  //   title: 'Authentication',
  //   type: 'group',
  //   icon: 'icon-group',
  //   children: [
  //     {
  //       id: 'signup',
  //       title: 'Sign up',
  //       type: 'item',
  //       url: '/auth/signup',
  //       icon: 'feather icon-at-sign',
  //       target: true,
  //       breadcrumbs: false
  //     },
  //     {
  //       id: 'signin',
  //       title: 'Sign in',
  //       type: 'item',
  //       url: '/auth/signin',
  //       icon: 'feather icon-log-in',
  //       target: true,
  //       breadcrumbs: false
  //     }
  //   ]
  // },
  // {
  //   id: 'chart',
  //   title: 'Chart',
  //   type: 'group',
  //   icon: 'icon-group',
  //   children: [
  //     {
  //       id: 'apexchart',
  //       title: 'ApexChart',
  //       type: 'item',
  //       url: '/chart',
  //       classes: 'nav-item',
  //       icon: 'feather icon-pie-chart'
  //     }
  //   ]
  // },
  // {
  //   id: 'forms & tables',
  //   title: 'Forms & Tables',
  //   type: 'group',
  //   icon: 'icon-group',
  //   children: [
  //     {
  //       id: 'forms',
  //       title: 'Basic Elements',
  //       type: 'item',
  //       url: '/forms',
  //       classes: 'nav-item',
  //       icon: 'feather icon-file-text'
  //     },
  //     {
  //       id: 'tables',
  //       title: 'tables',
  //       type: 'item',
  //       url: '/tables',
  //       classes: 'nav-item',
  //       icon: 'feather icon-server'
  //     }
  //   ]
  // },
  // {
  //   id: 'other',
  //   title: 'Other',
  //   type: 'group',
  //   icon: 'icon-group',
  //   children: [
  //     {
  //       id: 'sample-page',
  //       title: 'Sample Page',
  //       type: 'item',
  //       url: '/sample-page',
  //       classes: 'nav-item',
  //       icon: 'feather icon-sidebar'
  //     },
  //     {
  //       id: 'menu-level',
  //       title: 'Menu Levels',
  //       type: 'collapse',
  //       icon: 'feather icon-menu',
  //       children: [
  //         {
  //           id: 'menu-level-2.1',
  //           title: 'Menu Level 2.1',
  //           type: 'item',
  //           url: 'javascript:',
  //           external: true
  //         },
  //         {
  //           id: 'menu-level-2.2',
  //           title: 'Menu Level 2.2',
  //           type: 'collapse',
  //           children: [
  //             {
  //               id: 'menu-level-2.2.1',
  //               title: 'Menu Level 2.2.1',
  //               type: 'item',
  //               url: 'javascript:',
  //               external: true
  //             },
  //             {
  //               id: 'menu-level-2.2.2',
  //               title: 'Menu Level 2.2.2',
  //               type: 'item',
  //               url: 'javascript:',
  //               external: true
  //             }
  //           ]
  //         }
  //       ]
  //     }
  //   ]
  // }
