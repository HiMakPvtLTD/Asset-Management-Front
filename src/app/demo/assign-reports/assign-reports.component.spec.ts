import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignReportsComponent } from './assign-reports.component';

describe('AssignReportsComponent', () => {
  let component: AssignReportsComponent;
  let fixture: ComponentFixture<AssignReportsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AssignReportsComponent]
    });
    fixture = TestBed.createComponent(AssignReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
