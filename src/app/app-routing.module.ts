// Angular Import
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

// project import
import { AdminComponent } from './theme/layout/admin/admin.component';
import { GuestComponent } from './theme/layout/guest/guest.component';
import { AuthGuard } from './demo/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: AdminComponent,
    children: [
      {
        path: '',
        redirectTo: '/auth/signin',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/dashboard/dash-analytics/dash-analytics.component')
      },
      {
        path: 'user-dashboard',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/dashboard/user-dashboard/user-dashboard.component')
      },
      {
        path: 'assets',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/assets/assets.component')
      },
      {
        path: 'employee',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/employees/employees.component')
      },
      {
        path: 'report',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/assign-reports/assign-reports.component')
      },
      {
        path: 'assign-logs',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/log-report/log-report.component')
      },
      {
        path: 'allocation-master',
        loadComponent: () => import('./demo/allocation-master/allocation-master.component')
      },
      {
        path: 'assign',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/assign-asset/assign-asset.component')
      },
      {
        path: 'type',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/type/type.component')
      },
      // {
      //   path: 'role',
      //   canActivate: [AuthGuard],
      //   loadComponent: () => import('./demo/role-master/role-master.component')
      // },
      // {
      //   path: 'department',
      //   canActivate: [AuthGuard],
      //   loadComponent: () => import('./demo/departments/departments.component')
      // },
      {
        path: 'user-tickets',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/user-tickets/user-tickets.component')
      },
       {
        path: 'it-admin-approve',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/it-admin-approve/it-admin-approve.component')
      },
      {
        path: 'approval-list',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/approval/approval.component')
      },
      {
        path:'vehicle-requisition',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/vehicle-requisition/vehicle-requisition.component')
      },
      {
        path: 'create-pages',
        canActivate: [AuthGuard],
        loadComponent: () => import('./demo/pages/pages.component')
      },
      {
        path: 'component',
        loadChildren: () => import('./demo/ui-element/ui-basic.module').then((m) => m.UiBasicModule)
      },
     
      {
        path: 'forms',
        loadComponent: () => import('./demo/forms & tables/form-elements/form-elements.component')
      },
      {
        path: 'tables',
        loadComponent: () => import('./demo/forms & tables/tbl-bootstrap/tbl-bootstrap.component')
      },
      {
        path: 'sample-page',
        loadComponent: () => import('./demo/sample-page/sample-page.component')
      }
    ]
  },
  {
    path: '',
    component: GuestComponent,
    children: [
      {
        path: 'auth/signup',
        loadComponent: () => import('./demo/authentication/sign-up/sign-up.component')
      },
      {
        path: 'auth/signin',
        loadComponent: () => import('./demo/authentication/sign-in/sign-in.component')
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule]
})
export class AppRoutingModule {}
