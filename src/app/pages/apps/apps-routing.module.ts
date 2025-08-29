import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Component pages
import { PropertyComponent } from './property/property.component';
import { AgenciesComponent } from './agencies/agencies.component';
import { FeedComponent } from './feed/feed.component';
import { FavorisComponent } from './favoris/favoris.component';
import { SubscriptionComponent } from './subscription/subscription.component';
import { BankComponent } from './bank/bank.component';
import { PaymentApprovalComponent } from './payment-approval/payment-approval.component';
import { ChatComponent } from './chat/chat.component';
import { MyAppointmentsComponent } from './my-appointments/my-appointments.component';
import { AgencyAppointmentsComponent } from './agency-appointments/agency-appointments.component';
import { PropertyFormComponent } from './property/property-form/property-form.component';
import { AppointmentDetailsComponent } from './appointment-details/appointment-details.component';
import { PropertyDetailComponent } from './property/property-detail/property-detail.component';


const routes: Routes = [

  {
    path: "properties",
    component: PropertyComponent
  },
  { path: 'create-property',
     component: PropertyFormComponent },

  { path: 'edit-property/:id', component: PropertyFormComponent },
  { path: 'property/:id', component: PropertyDetailComponent },
  {
    path: "agencies",
    component: AgenciesComponent
  },
  {
    path: "feed",
    component: FeedComponent
  },
  {
    path: "chat/room/:id",
    component: ChatComponent 
  },
  {
    path: "favoris",
    component: FavorisComponent
  },
  {
    path: "subscription",
    component: SubscriptionComponent
  },
  {
    path: "banks",
    component: BankComponent
  },
  {
    path: "payment",
    component: PaymentApprovalComponent
  },
  {
    path: "appointments",
    component: MyAppointmentsComponent
  },
  {
    path: "agency-appointments",
    component: AgencyAppointmentsComponent
  },
  { 
    path: 'appointment-details/:id',
     component: AppointmentDetailsComponent
     }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AppsRoutingModule { }
