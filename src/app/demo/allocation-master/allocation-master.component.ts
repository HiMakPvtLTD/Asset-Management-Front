import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, NO_ERRORS_SCHEMA, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { ToastrService } from 'ngx-toastr';
import { AllocationService } from 'src/app/services/allocationService';
import { AssetService } from 'src/app/services/assetService';
import { EmployeeService } from 'src/app/services/employeeService';
import { TypeService } from 'src/app/services/typeService';
import { SharedModule } from 'src/app/theme/shared/shared.module';

interface AllocateDataItem {
  id: number;
  devicename: string;
  type: string;
  modalno: string;
  department: string;
  empcode: string;
  empname: string;
  assigndate: Date;
  assignby: string;
  status: string;
  remarks: string;
}


@Component({
  selector: 'app-allocation-master',
  standalone: true,
  imports: [CommonModule, SharedModule],
  templateUrl: './allocation-master.component.html',
  styleUrls: ['./allocation-master.component.scss'],
  schemas: [NO_ERRORS_SCHEMA]
})
export default class AllocationMasterComponent implements OnInit{
  allocateForm!: FormGroup;
  employeeData: any;
  allocateData: any;
  filteredData: AllocateDataItem[] = [];
  allocateId: string | null = null;
  typeData:any[] = [];
  searchQuery: string = '';
  page=1;
  sortColumn: string = ''; 
  sortDirection: string = 'asc'; 

  assetData: any;
  filteredModalNumbers:any = [];
  types = new FormControl();
  selectedModalno: string | undefined;

  
  constructor(private fb: FormBuilder,
    private allocateService:AllocationService,
    private typeService:TypeService, 
    private toastr:ToastrService,
    private employeeService:EmployeeService,
    private assetService:AssetService,
    private cdr: ChangeDetectorRef) {

  }

  ngOnInit(): void {
    this.allocateForm = this.fb.group({
      devicename: ['', Validators.required],
      type: ['', Validators.required],
      asset_id: ['', Validators.required],
      department: ['', Validators.required],
      empcode: ['', Validators.required],
      empname: ['', Validators.required],
      assigndate: ['', Validators.required],
      assignby: ['', Validators.required],
      status: ['', Validators.required],
      remarks: [''],
   
    });
    
    this.getAll();
    this.getAllTypes();
    this.getAllAssets()
    this.getAllDepartment();
  }


  filterModalNumbers(type: string) {
   // console.log(this.assetData,'asset data')
    if (!this.assetData) {
      this.filteredModalNumbers = [];
      return;
    }
  
    if (type) {
      this.filteredModalNumbers = this.assetData
        .filter((asset: any) => asset.type === type)
        // .map((asset: any) => ({ id: asset.id, modalno: asset.modalno }));
      //console.log(this.filteredModalNumbers, 'filteredModalNumbers'); 
    } else {
      this.filteredModalNumbers = [];
    }
  }
  

  // for searching data from table
  filterData(): void {
    if (!this.searchQuery.trim()) {
      this.filteredData = [...this.allocateData];
    } else {
      this.filteredData = this.allocateData.filter((item:any) => {
        return Object.values(item).some(value => {
          if (value !== null && value !== undefined) {
            return value.toString().toLowerCase().includes(this.searchQuery.toLowerCase());
          }
          return false;
        });
      });
    }
  }

  // for sorting data
  sortData(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortDirection = 'asc';
    }
    this.sortColumn = column;

    this.filteredData.sort((a, b) => {
      const valueA = this.getValue(a, column);
      const valueB = this.getValue(b, column);

      let comparison = 0;
      if (valueA > valueB) {
        comparison = 1;
      } else if (valueA < valueB) {
        comparison = -1;
      }

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  getValue(obj: any, column: string): any {
    return column.split('.').reduce((o, i) => o[i], obj);
  }

  // for sort column arrow
  getSortIcon(column: string): string {
    if (this.sortColumn === column) {
      return this.sortDirection === 'asc' ? '↑' : '↓';
    }
    return '';
  }

  getById(id: string): void {
    this.allocateService.getById(id).subscribe(data => {
      this.allocateForm.patchValue(data);
    });
  }

  getAllTypes(){
    this.typeService.getTypes().subscribe((data: any) => {
      this.typeData = data;
    });
  }

  getAllAssets() {
    this.assetService.getAssets().subscribe(data => {
      this.assetData = data;
      //console.log(data);
      
      // Subscribe to form control value changes after asset data is fetched
      this.allocateForm.get('type')?.valueChanges.subscribe((type: any) => {
        this.filterModalNumbers(type);
      });
    });
  }

  getAll(): void {
    this.allocateService.getAll().subscribe(data => {
      this.allocateData = data;
      this.filteredData = [...this.allocateData];    
     // console.log( this.allocateData,'test data') 
    });
  }

  getAllDepartment(){
    this.employeeService.getEmployees().subscribe(data => {
      this.employeeData = data;
    })
  }

  onSubmit(): void {
    if (this.allocateForm.valid) {
      if (this.allocateId) {
        // Update 
        console.log(this.allocateForm.value,'testt')
        this.allocateService.updateAllocate(this.allocateId, this.allocateForm.value).subscribe(
          response => {
            console.log(response, 'resss')
            this.toastr.success('Updated successfully.');
            this.allocateForm.reset();
            this.getAll();
          },
          error => {
            this.toastr.warning(error.error.message);
            console.error('Error updating:', error);
          }
        );
      } else {
        // Create new 
        this.allocateService.createAllocate(this.allocateForm.value).subscribe(
          response => {
            this.toastr.success('Created successfully.');
            this.allocateForm.reset();
            this.getAll();
          },
          error => {
            this.toastr.warning(error.error.message);
            console.error('Error creating :', error);
          }
        );
      }
    }
  }

  updateAllocate(id:any,data: any,type:any): void {
    if(type=="Add"){
      this.allocateId=id
      this.patchAllocateForm(this.allocateForm)
    }else{
      this.allocateId=id
      this.patchAllocateForm(data);
    }
    }

    patchAllocateForm(data: any): void {
      const assignDate = data.assigndate ? this.formatDate(data.assigndate) : null;
     // console.log(data,'data')
     this.filteredModalNumbers = [...this.filteredModalNumbers, { id: data.asset_id, modalno: data.modalno }];
     this.allocateForm.patchValue({
        devicename: data.devicename,
        type: data.type,
        asset_id: data.asset_id,
        department: data.department,
        empcode: data.empcode,
        empname: data.empname,
        assigndate: assignDate,
        assignby: data.assignby,
        status: data.status,
        remarks: data.remarks
      });
      this.cdr.detectChanges();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const timezoneOffset = date.getTimezoneOffset() * 60000;
    const localDate = new Date(date.getTime() - timezoneOffset);
    return localDate.toISOString().split('T')[0];
  }

  deleteAllocate(id:any) {
    this.allocateService.deleteAllocate(id).subscribe(
      response => {
        this.toastr.success('Deleted successfully')

        this.getAll();
      },
      error => {
        console.error('Error deleting asset:', error);
      }
    );
  }

  get devicename() { return this.allocateForm.get('devicename'); }
  get type() { return this.allocateForm.get('type'); }
  get modalno() { return this.allocateForm.get('modalno'); }
  get department() { return this.allocateForm.get('department'); }
  get empcode() { return this.allocateForm.get('empcode'); }
  get empname() { return this.allocateForm.get('empname'); }
  get assigndate() { return this.allocateForm.get('assigndate'); }
  get assignby() { return this.allocateForm.get('assignby'); }
  get status() { return this.allocateForm.get('status'); }
  get remarks() { return this.allocateForm.get('remarks'); }

}
