import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { NgbTooltipModule, NgbDropdownModule, NgbTypeaheadModule, NgbAccordionModule, NgbProgressbarModule, NgbNavModule, NgbPaginationModule, NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';

// search module
import { Ng2SearchPipeModule } from 'ng2-search-filter';

// Feather Icon
import { FeatherModule } from 'angular-feather';
import { allIcons } from 'angular-feather/icons';

// Calendar package
import { FullCalendarModule } from '@fullcalendar/angular';
// Flat Picker
import { FlatpickrModule } from 'angularx-flatpickr';
// Simplebar
import { SimplebarAngularModule } from 'simplebar-angular';
// Ck Editer
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
// Counter
import { CountToModule } from 'angular-count-to';
// Apex Chart Package
import { NgApexchartsModule } from 'ng-apexcharts';
import { LeafletModule } from '@asymmetrik/ngx-leaflet';

// Emoji Picker
import { PickerModule } from '@ctrl/ngx-emoji-mart';

//  Drag and drop
import { DndModule } from 'ngx-drag-drop';

// Drag and Droup Row
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatTableModule } from '@angular/material/table';

// Select Droup down
import { NgSelectModule } from '@ng-select/ng-select';

// Component Pages
import { AppsRoutingModule } from "./apps-routing.module";
import { SharedModule } from '../../shared/shared.module';

// Load Icon
import { defineElement } from 'lord-icon-element';
import lottie from 'lottie-web';

import { DatePipe } from '@angular/common';


import { SortByPipe } from '../apps/sort-by.pipe';

// Mask
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask, IConfig } from 'ngx-mask';

// Swiper Slider
import { NgxUsefulSwiperModule } from 'ngx-useful-swiper';
import { PropertyComponent } from './property/property.component';
import { AgenciesComponent } from './agencies/agencies.component';
import { FeedComponent } from './feed/feed.component';
import { FavorisComponent } from './favoris/favoris.component';
import { SubscriptionComponent } from './subscription/subscription.component';
import { BankComponent } from './bank/bank.component';
import { PaymentApprovalComponent } from './payment-approval/payment-approval.component';
import { FilterByStatusPipe } from 'src/app/core/utils/filter-by-status.pipe';
import { FilterByTypePipe } from 'src/app/core/utils/filter-by-type.pipe';
import { SearchTermPipe } from 'src/app/core/utils/search-term.pipe';
import { FilterPropertiesPipe } from 'src/app/core/utils/filter-properties.pipe';
import { ChatComponent } from './chat/chat.component';
import { MyAppointmentsComponent } from './my-appointments/my-appointments.component';
import { AgencyAppointmentsComponent } from './agency-appointments/agency-appointments.component';
import { PropertyFormComponent } from './property/property-form/property-form.component';
import { AppointmentDetailsComponent } from './appointment-details/appointment-details.component';
import { PropertyDetailComponent } from './property/property-detail/property-detail.component';


@NgModule({
  declarations: [
    SortByPipe,
    PropertyComponent,
    AgenciesComponent,
    FeedComponent,
    FavorisComponent,
    SubscriptionComponent,
    BankComponent,
    PaymentApprovalComponent,
    FilterByStatusPipe,
    FilterByTypePipe,
    SearchTermPipe,
    FilterPropertiesPipe,
    ChatComponent,
    MyAppointmentsComponent,
    AgencyAppointmentsComponent,
    PropertyFormComponent,
    AppointmentDetailsComponent,
    PropertyDetailComponent
  ],
  imports: [
    FlatpickrModule.forRoot(),
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbTooltipModule,
    NgbDropdownModule,
    NgbAccordionModule,
    NgbProgressbarModule,
    NgbNavModule,
    NgbPaginationModule,
    NgbCollapseModule,
    Ng2SearchPipeModule,
    FeatherModule.pick(allIcons),
    FullCalendarModule,
    FlatpickrModule.forRoot(),
    SimplebarAngularModule,
    CKEditorModule,
    CountToModule,
    NgApexchartsModule,
    LeafletModule,
    AppsRoutingModule,
    SharedModule,
    PickerModule,
    DndModule,
    DragDropModule,
    MatTableModule,
    NgSelectModule,
    NgbTypeaheadModule,
    NgxUsefulSwiperModule,
    NgxMaskDirective, 
    NgxMaskPipe,
  ],
  exports: [
    ChatComponent 
  ],
  providers:[
    provideNgxMask(),
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AppsModule {
  constructor() {
    defineElement(lottie.loadAnimation);
  }
}
