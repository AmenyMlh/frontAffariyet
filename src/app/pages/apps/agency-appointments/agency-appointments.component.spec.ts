import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyAppointmentsComponent } from './agency-appointments.component';

describe('AgencyAppointmentsComponent', () => {
  let component: AgencyAppointmentsComponent;
  let fixture: ComponentFixture<AgencyAppointmentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AgencyAppointmentsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AgencyAppointmentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
