import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

// Component Pages

import { DashboardAgencyComponent } from './dashboard-agency/dashboard-agency.component';


const routes: Routes = [
  
  {
    path: "dashboard/dashboard-agency",
    component: DashboardAgencyComponent,
    
  },

  
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class DashboardsRoutingModule { }
