import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LayoutComponent } from './layouts/layout.component';

// Auth
import { HomeComponent } from './pages/home/home/home.component';

const routes: Routes = [
  { 
    path: '', 
    component: HomeComponent, 
  },
  { 
    path: 'home', 
    component: LayoutComponent, 
    children: [
      { path: 'pages', loadChildren: () => import('./pages/pages.module').then(m => m.PagesModule) }
    ],
    
  },
    { path: 'auth', loadChildren: () => import('./account/account.module').then(m => m.AccountModule)  },

  //{ path: 'landing', loadChildren: () => import('./landing/landing.module').then(m => m.LandingModule)},
  //{ path: '**', redirectTo: '/', pathMatch: 'full' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
