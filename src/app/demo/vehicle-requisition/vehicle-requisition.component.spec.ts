import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VehicleRequisitionComponent } from './vehicle-requisition.component';

describe('VehicleRequisitionComponent', () => {
  let component: VehicleRequisitionComponent;
  let fixture: ComponentFixture<VehicleRequisitionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [VehicleRequisitionComponent]
    });
    fixture = TestBed.createComponent(VehicleRequisitionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
