import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TypeService } from 'src/app/services/typeService';
import { SharedModule } from 'src/app/theme/shared/shared.module';

interface TypeDataItem {
  id: number;
  type_name: string;
  
}

@Component({
  selector: 'app-type',
  standalone: true,
  imports: [CommonModule, SharedModule],
  templateUrl: './type.component.html',
  styleUrls: ['./type.component.scss']
})
export default class TypeComponent implements OnInit{
  statusText = ''; 
  typeForm!: FormGroup;
  types: any[] = [];
  typeData:any;
  typeId: string | null = null;
  filteredData: TypeDataItem[] = [];
  searchQuery: string = '';
  sortColumn: string = ''; 
  sortDirection: string = 'asc'; 
  page = 1;
  pageSize = 10;

  constructor(private fb:FormBuilder,
    private typeService:TypeService, 
    private toastr:ToastrService
  ){

  }

  ngOnInit(): void {
    this.typeForm = this.fb.group({
      type_name: ['', Validators.required],
      prefix: ['', Validators.required]
    });

    this. getAllTypes();
  }

  onPageChange(event: any) {
    this.page = event;
  }


  getAllTypes(){
    this.typeService.getTypes().subscribe((data:any) => {
      this.typeData = data;
      this.filteredData = [...this.typeData]; 
     // console.log(data)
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
      this.filteredData = [...this.typeData];
    } else {
      this.filteredData = this.typeData.filter((item:any) => {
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
    if (this.typeForm.valid) {
      if (this.typeId) {
        // Update type
        this.typeForm.value.prefix=`HPL-${this.typeForm.value.prefix}`
        this.typeService.updateType(this.typeId, this.typeForm.value).subscribe(
          response => {
            this.toastr.success('Type updated successfully.');
            this.typeForm.reset();
            this.getAllTypes();
          },
          error => {
            this.toastr.warning(error.error.message);
            console.error('Error updating type:', error);
          }
        );
      } else {
        // Create new type
        this.typeService.createType(this.typeForm.value).subscribe(
          response => {
            this.toastr.success('Type created successfully.');
            this.typeForm.reset();
            this.getAllTypes();
          },
          error => {
            this.toastr.warning(error.error.message);
            console.error('Error creating type:', error);
          }
        );
      }
    }
  }

  updateType(id:any,data: any,type:any): void {
    if(type=="Add"){
      this.typeId=id
      this.patchEmployeeForm(this.typeForm,type);
      this.statusText = "Create"
    }else{
      this.typeId=id
      this.patchEmployeeForm(data,type);
      this.statusText = "Update"
    }
    }

    patchEmployeeForm(data: any,type:any): void {
      
      var prefixcustpom=data.prefix
      if(type=='Update'){
        prefixcustpom=data.prefix.split('-')[1]
      }
      this.typeForm.patchValue({
        type_name: data.type_name,
        prefix:prefixcustpom
        
      });
  }

  deleteType(id:any) {
    this.typeService.deleteType(id).subscribe(
      response => {
        this.toastr.success('Type deleted successfully')

        this.getAllTypes();
      },
      error => {
        console.error('Error deleting Type:', error);
      }
    );
  }

  get type_name() { return this.typeForm.get('type_name'); }
  get prefix() { return this.typeForm.get('prefix'); }
 
}
