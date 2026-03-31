import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItAdminApproveComponent } from './it-admin-approve.component';

describe('ItAdminApproveComponent', () => {
  let component: ItAdminApproveComponent;
  let fixture: ComponentFixture<ItAdminApproveComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ItAdminApproveComponent]
    });
    fixture = TestBed.createComponent(ItAdminApproveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
