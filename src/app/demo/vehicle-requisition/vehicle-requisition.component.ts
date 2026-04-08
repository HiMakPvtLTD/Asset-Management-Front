import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from 'src/app/services/auth.service';
import { EmployeeService } from 'src/app/services/employeeService';
import { VehicleRequisitionService } from 'src/app/services/vehicleRequisition.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import XLSX from "xlsx-js-style";
import * as bootstrap from 'bootstrap';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-vehicle-requisition',
  standalone: true,
  imports: [CommonModule, SharedModule, NgxSpinnerModule],
  templateUrl: './vehicle-requisition.component.html',
  styleUrls: ['./vehicle-requisition.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,

})
export default class VehicleRequisitionComponent implements OnInit{
  vehicleForm: FormGroup;
  departments: any;
  vehicleRequestData: any;
  filteredData: any[] = [];
  employeeDropdownOpen: boolean = false;
  inputFocused: boolean = false;
  isDisabled: boolean = true;
  searchQuery: string = '';
  sortColumn: string = ''; 
sortDirection: 'asc' | 'desc' = 'asc';
  page = 1;
  pageSize = 10;
  paginatedFilteredData: any[] = [];
  empData: any;
  customers:any[] = [];
  projects:any[] = [];
  reasonData:any;
  vehicleData:any;

  selectedEmployeeId: any | null = null;
  filteredEmpData:any;
  searchTerm: string = '';
  filteredEmployeeOptions: any[] = [];

  loggedInUser: any;
  empId:any=null;
  empCode:any;
  empName:any;
  selectedDeleteId: number | null = null;

  dropdownSettings = {
    singleSelection: true, // Allow only one selection
    text: "Select Item",
    enableSearchFilter: true, // Enable the search feature
    classes: "myclass custom-class", // Custom classes for styling
  };
  todayDate: string;

  constructor(
    private authService:AuthService, 
    private fb:FormBuilder, 
    private vehicleService:VehicleRequisitionService,
     private toastr:ToastrService, private empService:EmployeeService,
    private spinner: NgxSpinnerService,
  private cdr:ChangeDetectorRef){
   
    this.loggedInUser = this.authService.getIdFromToken();
    const today = new Date();
    this.todayDate = today.toISOString().split('T')[0]; 

    this.vehicleForm = this.fb.group({
      empName: ['', Validators.required],
      department: [{ value: '', disabled: true }],
      pickupDate: [this.formatDate(new Date()), Validators.required],
      returnDate:[this.formatDate(new Date()), Validators.required],
      vehicle:[''],
      destination:[''],
      travelFor:[''],
      anticipatedkm:['', Validators.required],
      otherEmployee:[''],
      customerName:[''],
      projectName:[''],
      remark:[''],
      entry_ByUserid:[this.loggedInUser]
    });

  // Listen for changes to the pickup date
  // this.vehicleForm.get('pickupDate')?.valueChanges.subscribe(value => {
  //   const returnDateControl = this.vehicleForm.get('returnDate');
  //   if (value) {
  //     // Set the return date to be at least the pickup date
  //     const pickupDate = new Date(value);
  //     returnDateControl?.setValue(pickupDate.toISOString().split('T')[0]);

  //     // Set the minimum return date to be the day after the pickup date
  //     const minReturnDate = new Date(value);
  //     minReturnDate.setDate(minReturnDate.getDate() + 1); // Ensure return date is after pickup date

  //     // Disable past dates for the return date (min date validation)
  //     returnDateControl?.setValidators([
  //       Validators.required,
  //       Validators.min(minReturnDate.getTime()) // Convert to timestamp for comparison
  //     ]);
  //   } else {
  //     // If no pickup date is selected, remove validators
  //     returnDateControl?.setValidators([Validators.required]);
  //   }
  //   returnDateControl?.updateValueAndValidity();
  // });

  // // Listen for changes to the return date
  // this.vehicleForm.get('returnDate')?.valueChanges.subscribe(value => {
  //   const pickupDate = this.vehicleForm.get('pickupDate')?.value;
  //   const returnDateControl = this.vehicleForm.get('returnDate');

  //   if (pickupDate && value) {
  //     const pickupDateObject = new Date(pickupDate);
  //     const returnDateObject = new Date(value);

  //     // If return date is earlier than pickup date, show the error message
  //     if (returnDateObject < pickupDateObject) {
  //       returnDateControl?.setErrors({ invalidReturnDate: true });
  //     } else {
  //       returnDateControl?.setErrors(null); // Clear the error if the return date is valid
  //     }
  //   }

  //   returnDateControl?.updateValueAndValidity();
  // });
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0]; // Format to YYYY-MM-DD
  }

  ngOnInit(): void {
    // this.getEmployees();
    // this.getCustomerFromSql();
    // this.getProjectFromSql();
    // this.getReason();
    // this.getVehicleType();
    this.getVehicleRequestData()

  }

  getEmployees(){
    this.empService.getEmployees().subscribe(data => {
      this.empData = data;
      this.filteredEmployeeOptions = data;
    })
  }

  toggleEmployeeDropdown(open: boolean) {
    this.employeeDropdownOpen = open;
    this.inputFocused = true;
  }

  onSearchEmployeeValue(event: any) {
    const value = event.target.value.toLowerCase();
    this.filteredEmployeeOptions = this.empData.filter(option =>
      option.firstname.toLowerCase().includes(value)
    );
    this.toggleEmployeeDropdown(this.filteredEmployeeOptions.length > 0);
  }

  onSelectEmployeeValue(option: any) {
    
    //  this.empId = option.id;
     this.empName = option.id
     this.vehicleForm.controls['empName'].setValue(option.firstname);
    //  this.vehicleForm.patchValue({
    //   department:{value:option.d_id}
    //  })
    this.vehicleForm.controls['department'].setValue(option.d_id);
    this.vehicleForm.controls['department'].enable();

     this.departments = [{department:option.department, department_id:option.d_id}]
    
     this.filteredEmployeeOptions = []
     this.toggleEmployeeDropdown(false);
     
   }

  getVehicleRequestData(){
    this.spinner.show();
    this.vehicleService.getVehicleRequestData().subscribe(data => {
      this.vehicleRequestData = data;
      this.filteredData = [...this.vehicleRequestData]; 
      this.sliceTableData(this.page);
      this.cdr.detectChanges();
      this.spinner.hide();
    })
  }

downloadExcel = this.debounce(() => {
  const Heading = [[
    'Employee Name', 'Department', 'Pickup Date', 'Return Date',
    'Vehicle Name', 'Destination', 'Travel Reason', 'Anticipated KM',
    'Other Employee', 'Remark', 'Client', 'Project'
  ]];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet([], { skipHeader: true });

  const headerStyle = {
    font: { bold: true },
    fill: { fgColor: { rgb: "c3d8e8" } },
    alignment: { horizontal: "center" }
  };

  // Set headers
  Heading[0].forEach((title, index) => {
    const cellAddress = XLSX.utils.encode_cell({ c: index, r: 0 });
    ws[cellAddress] = { v: title, s: headerStyle };
  });

  // Format the data
  const formattedData = this.vehicleRequestData.map(item => ({
    'Employee Name': item.emp_name || '--',
    'Department': item.department || '--',
    'Pickup Date': item.pickup_date ? new Date(item.pickup_date).toLocaleDateString('en-GB') : '--',
    'Return Date': item.return_date ? new Date(item.return_date).toLocaleDateString('en-GB') : '--',
    'Vehicle Name': item.vehicle_name || '--',
    'Destination': item.destination || '--',
    'Travel Reason': item.reason_name || '--',
    'Anticipated KM': item.anticipated_km || '--',
    'Other Employee': item.other_employee || '--',
    'Remark': item.remark || '--',
    'Client Name': item.customer_name || '--',
    'Project Name': item.project_name || '--'
  }));

  // Insert data
  XLSX.utils.sheet_add_json(ws, formattedData, { origin: 'A2', skipHeader: true });

  // Style data rows
  const dataStyle = { alignment: { horizontal: "center" } };
  const colWidths = Heading[0].map(title => ({ wpx: title.length * 10 }));

  formattedData.forEach((row, rowIndex) => {
    Object.values(row).forEach((val, colIndex) => {
      const value = val != null ? val.toString() : '';
      const cellAddress = XLSX.utils.encode_cell({ c: colIndex, r: rowIndex + 1 });
      ws[cellAddress] = { v: value, s: dataStyle };
      colWidths[colIndex].wpx = Math.max(colWidths[colIndex].wpx, value.length * 10);
    });
  });

  ws['!cols'] = colWidths;

  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

  const now = new Date();
  const dateString = now.toISOString().split('T')[0];
  const fileName = `Vehicle_Request_Report_${dateString}.xlsx`;

  XLSX.writeFile(wb, fileName);
}, 200);

  
  debounce(func, wait) {
      let timeout;
      return function(...args) {
          const context = this;
          clearTimeout(timeout);
          timeout = setTimeout(() => func.apply(context, args), wait);
      };
  }


  getVehicleType(){
    this.vehicleService.getVehicleType().subscribe(data => {
      this.vehicleData = data;
    })
  }

  getCustomerFromSql(){
    this.vehicleService.getCutomerFromSQL().subscribe((data: any) => {
      this.customers = data;
    })
  }

  getProjectFromSql(){
    this.vehicleService.getProjectFromSQL().subscribe((data: any) => {
      this.projects = data;
    })
  }

  getReason(){
    this.vehicleService.getReason().subscribe(data => {
      this.reasonData = data;
    })
  }

  deleteRequest(id: number): void {
      this.selectedDeleteId = id;
  
      const modal = new bootstrap.Modal(document.getElementById('confirmDeleteModal')!);
      modal.show();
  }

confirmDelete(): void {
    if (this.selectedDeleteId !== null) {
      this.vehicleService.deleteRequisition(this.selectedDeleteId).subscribe(
        () => {
          this.toastr.success('Request deleted successfully.');
          this.getVehicleRequestData();
        },
        error => {
          this.toastr.error(error.error.message || 'Delete failed');
        }
      );
      this.selectedDeleteId = null;

      const modalEl = document.getElementById('confirmDeleteModal');
      const modal = bootstrap.Modal.getInstance(modalEl!);
      modal?.hide();
    }
  }
  onSearch() {
     this.customers.filter(customer =>
      customer.AccountName.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

 sortData(column: string) {
      if (this.sortColumn === column) {
        this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortDirection = 'asc';
      }
      this.sortColumn = column;
    
      let dataToSort;
    
      // Check the active tab to determine which data to sort
        dataToSort = this.filteredData;
        this.sliceTableData(this.page);
     
      dataToSort.sort((a, b) => {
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
  
  // filterData(): void {
  //   if (!this.searchQuery.trim()) {
  //     this.filteredData = [...this.vehicleRequestData];
  //   } else {
  //     this.filteredData = this.vehicleRequestData.filter((item:any) => {
  //       return Object.values(item).some(value => {
  //         if (value !== null && value !== undefined) {
  //           return value.toString().toLowerCase().includes(this.searchQuery.toLowerCase());
  //         }
  //         return false;
  //       });
  //     });
  //   }
  // }

  filterData(): void {
    const filter = (data: any[]) => {
        if (!this.searchQuery.trim()) {
            return [...data];
        }
        return data.filter((item: any) =>
            Object.values(item).some(value =>
                value !== null && value !== undefined &&
                value.toString().toLowerCase().includes(this.searchQuery.toLowerCase())
            )
        );
    };
  
    // Apply the filter to all datasets
    this.filteredData = filter(this.vehicleRequestData);
   
    // Reset pagination to the first page after filtering
    this.page = 1;
  
    // Slice the data to show the first page
    this.sliceTableData(this.page);

  }
  

  handlePageChange(page: number) {
    this.page = page;
    this.sliceTableData(this.page);
  }

  onSubmit() {
    if (this.vehicleForm.valid) {
        this.vehicleService.createRequisition(this.vehicleForm.value).subscribe(
            response => {
                this.toastr.success('Vehicle Request created successfully.');
                this.vehicleForm.reset();
                this.getVehicleRequestData();
            },
            error => {
                this.toastr.warning(error.error.message);
                console.error('Error creating requisition:', error);
            }
        );
    } else {
        this.toastr.warning('Please fill in all required fields.');
    }
}

  private sliceTableData(page: number) {
    this.paginatedFilteredData = this.filteredData.slice((page - 1) * this.pageSize, page * this.pageSize);
  }
  
  get firstname() { return this.vehicleForm.get('empName') } 
  get pickupDate() { return this.vehicleForm.get('pickupDate') } 
  get returnDate() { return this.vehicleForm.get('returnDate') } 
  get anticipatedkm() { return this.vehicleForm.get('anticipatedkm') } 

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: Event) {
    const target = event.target as HTMLElement;
    if ((!target.closest('.employee-dropdown') || !this.employeeDropdownOpen)) {
      this.toggleEmployeeDropdown(false);
    }
  }
}
