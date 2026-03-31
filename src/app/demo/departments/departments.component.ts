import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { DepartmentService } from 'src/app/services/departmentService';
import { SharedModule } from 'src/app/theme/shared/shared.module';

interface DepartmentDataItem {
  department_id: number;
  department: string;
  prefix_code: string;

}

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [CommonModule, SharedModule],
  templateUrl: './departments.component.html',
  styleUrls: ['./departments.component.scss']
})
export default class DepartmentsComponent {
  statusText = '';

  departmentForm!: FormGroup;
  departments: any[] = [];
  departmentData:any;
  departmentId: string | null = null;
  filteredData: DepartmentDataItem[] = [];
  searchQuery: string = '';
  sortColumn: string = ''; 
  sortDirection: string = 'asc'; 
  page = 1;
  pageSize = 10;

  constructor(private fb:FormBuilder,
    private departmentService:DepartmentService, 
    private toastr:ToastrService
  ){

  }

  ngOnInit(): void {
    this.departmentForm = this.fb.group({
      department: ['', Validators.required],
      prefix_code: ['', Validators.required]
    });

    this. getAllDepartments();
  }

  onPageChange(event: any) {
    this.page = event;
  }


  getAllDepartments(){
    this.departmentService.getDepartments().subscribe((data:any) => {
      this.departmentData = data;
      this.filteredData = [...this.departmentData]; 
      //console.log(data)
    })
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

  // for sort data arrow
  getSortIcon(column: string): string {
    if (this.sortColumn === column) {
      return this.sortDirection === 'asc' ? '↑' : '↓';
    }
    return '';
  }
  
  filterData(): void {
    if (!this.searchQuery.trim()) {
      this.filteredData = [...this.departmentData];
    } else {
      this.filteredData = this.departmentData.filter((item:any) => {
        return Object.values(item).some(value => {
          if (value !== null && value !== undefined) {
            return value.toString().toLowerCase().includes(this.searchQuery.toLowerCase());
          }
          return false;
        });
      });
    }
  }

  onSubmit(): void {
    if (this.departmentForm.valid) {
      if (this.departmentId) {
        // Update type
        this.departmentService.updateDepartment(this.departmentId, this.departmentForm.value).subscribe(
          response => {
            this.toastr.success('Department updated successfully.');
            this.departmentForm.reset();
            this.getAllDepartments();
          },
          error => {
            this.toastr.warning(error.error.message);
            console.error('Error updating type:', error);
          }
        );
      } else {
        // Create new type
        this.departmentService.createDepartment(this.departmentForm.value).subscribe(
          response => {
            this.toastr.success('Department created successfully.');
            this.departmentForm.reset();
            this.getAllDepartments();
          },
          error => {
            this.toastr.warning(error.error.message);
            console.error('Error creating type:', error);
          }
        );
      }
    }
  }

  updateType(id:any,data: any,department:any): void {
    if(department=="Add"){
      this.departmentId=id
      this.patchDepartmentForm(this.departmentForm)
      this.statusText = "Create";
    }else{
      this.departmentId=id
      this.patchDepartmentForm(data);
       this.statusText = "Update";
    }
    }

    patchDepartmentForm(data: any): void {
      this.departmentForm.patchValue({
        department: data.department,
        prefix_code: data.prefix_code
        
      });
  }

  deleteDepartment(department_id:any) {
    this.departmentService.deleteDepartment(department_id).subscribe(
      response => {
        this.toastr.success('Department deleted successfully')

        this.getAllDepartments();
      },
      error => {
        console.error('Error deleting Type:', error);
      }
    );
  }

  get department() { return this.departmentForm.get('department'); }
  get prefix_code() { return this.departmentForm.get('prefix_code'); }

}
