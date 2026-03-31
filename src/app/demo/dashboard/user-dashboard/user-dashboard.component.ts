import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AssetService } from 'src/app/services/assetService';
import { AssignService } from 'src/app/services/assignService';
import { AuthService } from 'src/app/services/auth.service';
import { DepartmentService } from 'src/app/services/departmentService';
import { TicketService } from 'src/app/services/ticket.service';
import { TypeService } from 'src/app/services/typeService';
import { VehicleRequisitionService } from 'src/app/services/vehicleRequisition.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import * as bootstrap from 'bootstrap';
import { EmployeeService } from 'src/app/services/employeeService';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, SharedModule, NgSelectModule],
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.scss']
})
export default class UserDashboardComponent implements OnInit, AfterViewInit  {
  allTicketsCount: number = 0;
  openTicketsCount: number = 0;
  closedTicketsCount: number = 0;
  pendingTicketsCount: number = 0;
  inProgressTicketsCount: number = 0

  allTicketsPercentage: number = 0;
  openTicketsPercentage: number = 0;
  closedTicketsPercentage: number = 0;
  inProgressTicketsPercentage: number = 0;

  allTickets:any;
  showForm = false;
  ticketForm: FormGroup;
  assignAssetData: any[] = [];  
  allAssignDataCount: number = 0;
  empId:any
  searchQuery: string = '';
  activeTabId = 1;

  selectedItems: [] = [];
  ticketData:any;
  selectedAssets = new Set();
  page: number = 1;
  pageSize = 5;
  paginatedFilteredData: any[] = [];
  paginatedVihicleFilteredData: any[] = [];

  paginatedTicketsFilteredData: any[] = [];

  filteredTicketsData:any[]=[]
  filteredData: any[] = [];
  filteredVehicleData: any[] = [];
  // selectedAssetType: string = 'new'; 
  // text:any;
  selectedAssetType: 'new' | 'replace' = 'new';
  text: string = 'Remark';

  allAssets:any;
  ticketIdToCancel: number | null = null;
  ticketTimeline: any[]=[]
  selectedTicketTicket: any;
  vehicleForm: FormGroup;
  departments: any[] = [];
  vehicleRequestData: any;
  timelineData:any;
  selectedTicketId: number | null = null;
  filteredTimeline: any[] = [];
  vehicleDataByUserId: any;
  employeeDropdownOpen: boolean = false;
  filteredEmployeeOptions: any[] = [];
  inputFocused: boolean = false;
  empName:any;
  empData: any;
  isDisabled: boolean = true;
  vehicleData:any;
  reasonData:any;
  customers:any[] = [];
  projects:any[] = [];
  userIdFromToken: number | null = null;
  selectedDepartmentName: string = ''
  selectedRequestId: number | null = null; 
  today: string = '';
  selectedDeleteId: number | null = null;
  selectedRequestDetails: any = null;

  isMenager: boolean;

  constructor(private fb:FormBuilder, 
    private authService:AuthService,
    private assignService:AssignService,
    private ticketService:TicketService,
    private typeService:TypeService,
    private toastr:ToastrService,
    private departmentService:DepartmentService,
    private empService:EmployeeService,
    private vehicleService:VehicleRequisitionService){
      this.empId = this.authService.getIdFromToken()
    }

  ngOnInit(): void {
      this.userIdFromToken = +this.authService.getUserIdFromToken();
      this.isMenager = this.authService.isMenager();

    this.ticketForm = this.fb.group({
      issue: [''],
      description: ['', Validators.required],
      assets: [null, Validators.required],
      status:['']
    });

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
      entry_ByUserid:[this.empId]
    });
 
    this.getAssignAssetData();
    this.getAllTypes();
    this.getAllTicketsCounts();
    this.onAssetTypeChange('new');
    this.getEmployees();
    this.getCustomerFromSql();
    this.getProjectFromSql();
    this.getReason();
    this.getVehicleType();
    this.getDepartment()
    // this.getVehicleRequestData();
    this.getVehicleDataByUserId();
    this.loadEmployees();
    this.defaultDate();
  }
  
  defaultDate(){
    const now = new Date();
    this.today = this.formatDate(now);
  }

  // closeBtn(){
  //    const modalEl = document.getElementById('vehicleModal');
  // if (modalEl) {
  //   modalEl.addEventListener('hidden.bs.modal', () => {
  //     this.resetForm()
  //   });
  // }
  // }

loadEmployees(): void {
  this.empService.getEmployees().subscribe((employees: any[]) => {
    this.empData = employees;

    const matchedEmployee = employees.find(emp => emp.id === this.userIdFromToken);

    if (matchedEmployee) {
      this.vehicleForm.patchValue({
        empName: matchedEmployee.id,
        department: matchedEmployee.d_id
      });

      // Show in input box
      this.selectedDepartmentName = matchedEmployee.department;

      this.departments = [{
        department_id: matchedEmployee.d_id,
        department: matchedEmployee.department
      }];

      this.isDisabled = false;
      this.vehicleForm.get('department')?.enable();
    }
  });
}
    
  // formatDate(date: Date): string {
  //   return date.toISOString().split('T')[0]; 
  // }
formatDate(date: Date): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().substring(0, 10);
}
  ngAfterViewInit() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.forEach((tooltipTriggerEl) => {
      new bootstrap.Tooltip(tooltipTriggerEl);
    });
  }

  getEmployees(){
    this.empService.getEmployees().subscribe(data => {
      const temp=data.filter((item:any)=>item.status=="Active") 

      this.empData = temp;
      this.filteredEmployeeOptions = temp;
    })
  }

  // toggleEmployeeDropdown(open: boolean) {
  //   this.employeeDropdownOpen = open;
  //   this.inputFocused = true;
  // }

  // onSearchEmployeeValue(event: any) {
  //   const value = event.target.value.toLowerCase();
  //   this.filteredEmployeeOptions = this.empData.filter(option =>
  //     option.firstname.toLowerCase().includes(value)
  //   );
  //   this.toggleEmployeeDropdown(this.filteredEmployeeOptions.length > 0);
  // }

  // onSelectEmployeeValue(option: any) {
    
  //   //  this.empId = option.id;
  //    this.empName = option.id
  //    this.vehicleForm.controls['empName'].setValue(option.firstname);
  //   //  this.vehicleForm.patchValue({
  //   //   department:{value:option.d_id}
  //   //  })
  //   this.vehicleForm.controls['department'].setValue(option.d_id);
  //   this.vehicleForm.controls['department'].enable();

  //    this.departments = [{department:option.department, department_id:option.d_id}]
    
  //    this.filteredEmployeeOptions = []
  //    this.toggleEmployeeDropdown(false);
     
  //  }
// Handle selection from ng-select
onSelectEmployeeValue(option: any) {
  this.vehicleForm.patchValue({
    empName: option.id,
  });

  this.selectedDepartmentName = option.department; // <-- set department text
  this.vehicleForm.get('department')?.setValue(option.d_id);
  this.vehicleForm.get('department')?.enable();
  
  this.departments = [{
    department: option.department,
    department_id: option.d_id
  }];

  this.filteredEmployeeOptions = [];
  // this.toggleEmployeeDropdown(false);
}

  getDepartment(){
    this.departmentService.getDepartments().subscribe((data:any) => {
      this.departments = data;
    })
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


   customSearchFn(term: string, item) {
        item.name = item.name.replace(',','');
        term = term.toLocaleLowerCase();
        return item.name.toLocaleLowerCase().indexOf(term) > -1;
    }
  // getVehicleRequestData(){
  //   this.vehicleService.getVehicleRequestData().subscribe(data => {
  //     this.vehicleRequestData = data;
  //     this.filteredVehicleData = [...this.vehicleRequestData]; 
  //   })
  // }

  getVehicleDataByUserId(){
    this.vehicleService.getVehicleDataByUserID(this.empId).subscribe((data:any)=> {
      var temp=[]
      if(data.message==undefined){
          temp=data
      }
      this.vehicleDataByUserId = temp;
    //  console.log(this.vehicleDataByUserId ,'this.vehicleDataByUserId ')
      this.filteredVehicleData = [...this.vehicleDataByUserId]; 
      this.updatePaginationData();
        } )
  }

  openConfirmationModal(ticketId: any) {
    this.ticketIdToCancel = ticketId;
  }

  openViewModal(item: any): void {
  this.selectedRequestDetails = item;
}

  confirmCancel() {
    this.cancelTicket(this.ticketIdToCancel)
  }

  cancelTicket(ticketId: number) {
    const userId = this.authService.getIdFromToken();
    this.ticketService.cancelTicket(ticketId, Number(userId)).subscribe((response) => {
     this.toastr.success('Ticket Cancelled successfully.');
     this.getAllTicketsCounts();

    }, (error) => {
     console.error('Error approving ticket:', error);
   })
}

  getAllTypes(){
    this.typeService.getTypes().subscribe((data: any) => {
      this.allAssets = data;
    });
  }

  // getAssignAssetData(){
  //   const loggedInUser = this.authService.getIdFromToken();
  //   if (loggedInUser) {
  //   this.assignService.getAll(Number(loggedInUser)).subscribe(data => {
  //     console.log(data)
  //      this.assignAssetData = data ||[]
  //      this.filteredData = [...this.assignAssetData];
  //      this.updatePaginationData();
  //     this.allAssignDataCount = data.length;
     
  //   })
  // }
  // }

  getAssignAssetData() {
  const loggedInUser = this.authService.getIdFromToken();

  if (loggedInUser) {
    this.assignService.getAll(Number(loggedInUser)).subscribe(data => {

      this.assignAssetData = (data || []).map((asset:any) => ({
        ...asset,
        displayLabel: `${asset.devicename} - ${asset.type} - ${asset.modalno}`
      }));

      this.filteredData = [...this.assignAssetData];
      this.updatePaginationData();
      this.allAssignDataCount = data.length;
    });
  }
}

// onAssetTypeChange(value: string): void {
//   this.selectedAssetType = value;

//   if (value === 'replace') {
//     this.text = 'Issue';
//     this.ticketForm.get('assets')?.enable();
//   } else {
//     this.text = 'Remark';
//     this.ticketForm.get('assets')?.enable();
//     // this.ticketForm.get('assets')?.disable();
//     // this.ticketForm.get('assets')?.reset();
//   }
//   this.ticketForm.get('assets')?.reset();

onAssetTypeChange(value: 'new' | 'replace'): void {
  this.selectedAssetType = value;
  this.text = value === 'replace' ? 'Issue' : 'Remark';

  // Clear fields
  this.ticketForm.patchValue({
    assets: null,
    issue: '',
    description: ''
  });

  // DO NOT add validators to 'issue' — keep it optional
  const issueControl = this.ticketForm.get('issue');
  issueControl?.clearValidators(); // Ensure no validation
  issueControl?.updateValueAndValidity();

  // Reset touched state
  this.ticketForm.get('assets')?.markAsUntouched();
  issueControl?.markAsUntouched();
}

resetTicketForm(): void {
  this.ticketForm.reset();

  // Ensure description is explicitly cleared
  this.ticketForm.patchValue({
    description: '',
    assets: null,
    issue: ''
  });

  this.ticketForm.markAsPristine();
  this.ticketForm.markAsUntouched();

  this.selectedAssetType = 'new';
  this.text = 'Remark';

  // Clear validators from issue field if switching back to 'new'
  const issueControl = this.ticketForm.get('issue');
  issueControl?.clearValidators();
  issueControl?.updateValueAndValidity();
}


  getAllTicketsCounts() {
    const loggedInUser = this.authService.getIdFromToken(); 
    this.ticketService.getTicketsByEmployeeId(Number(loggedInUser)).subscribe(
      (tickets: any[]) => {
        this.allTickets = tickets
          // console.log( this.allTickets,' this.allTickets')
        this.filteredTicketsData = [...this.allTickets];
        this.updatePaginationData();
        //All counts
        this.allTicketsCount = tickets.length;
        this.openTicketsCount = tickets.filter(ticket => ticket.status === 'Open').length;
        this.closedTicketsCount = tickets.filter(ticket => ticket.status === 'Closed').length;
        this.inProgressTicketsCount = tickets.filter(ticket => ticket.status === 'In Progress').length;

        //All Progress bar counts
        if (this.allTicketsCount > 0) {
          this.openTicketsPercentage = Math.round((this.openTicketsCount / this.allTicketsCount) * 100);
          this.closedTicketsPercentage = Math.round((this.closedTicketsCount / this.allTicketsCount) * 100);
          this.inProgressTicketsPercentage = Math.round((this.inProgressTicketsCount / this.allTicketsCount) * 100);
        } else {
          this.openTicketsPercentage = 0;
          this.closedTicketsPercentage = 0;
          this.inProgressTicketsPercentage = 0;
        }
      },
      error => {
        console.error('Error fetching ticket counts:', error);
      }
    );
  }
 

openTimeline(ticket: any) {
  const ticketId = ticket.id
  this.ticketService.getApproveStatusTicketByEmployeeId(ticketId).subscribe(data => {
    this.timelineData = data;
    const masterData={
      status:data[0].master_status,
      stage:"IT-Team",
      updated_date:data[0].master_date
  }
     
 // Filter the timeline data for the selected ticket and specific employee
 this.timelineData.filter((item:any) => 
    item.ticket_id === ticket.ticket_id && item.updated_by === ticket.updated_by
  );
  const checkStage=this.timelineData[this.timelineData.length-1]
    if (checkStage.stage=="IT-Admin" && checkStage.status=="Approved"){
      //this.timelineData.push(masterData)
    }
  })
  //  this.selectedTicketId = ticket.id;
   this.selectedTicketId = ticket.issue;
  }
   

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
  this.filteredData = filter(this.assignAssetData);
  this.filteredTicketsData = filter(this.allTickets);
  console.log( this.filteredTicketsData)
  this.filteredVehicleData = filter(this.vehicleDataByUserId);

  // Reset pagination to the first page after filtering
  this.page = 1;

  // Slice the data to show the first page
  this.sliceTableData(this.page);
  this.sliceTableData1(this.page);
  this.sliceTableData2(this.page);
}

  handlePageChange(page: number) {
    this.page = page;
    this.updatePaginationData();
  }
  
  handlePageChange1(page: number) {
    this.page = page;
    this.updatePaginationData();
  }
  
  private updatePaginationData() {
    // Slicing all data into paginated form
    this.sliceTableData(this.page);
    this.sliceTableData1(this.page);
    this.sliceTableData2(this.page);
  }
  
  private sliceTableData(page: number) {
    this.paginatedFilteredData = this.filteredData.slice((page - 1) * this.pageSize, page * this.pageSize);
  }
  
  private sliceTableData1(page: number) {
    this.paginatedTicketsFilteredData = this.filteredTicketsData.slice((page - 1) * this.pageSize, page * this.pageSize);
  }
  
  private sliceTableData2(page: number) {
    this.paginatedVihicleFilteredData = this.filteredVehicleData.slice((page - 1) * this.pageSize, page * this.pageSize);
  }
  
  onAssetSelect(option, event) {
    
    if (event.target.checked) {
      this.selectedAssets.add(option);
    } else {
      this.selectedAssets.delete(option);
    }
    this.ticketForm.value.assets.setValue(Array.from(this.selectedAssets));
  }

 
  getBackgroundColor(status: string): string {
    switch (status.trim().toLowerCase()) {
      case 'closed':
        return '#28a745'; // Success color
      case 'open':
        return '#007bff'; // Primary color
      case 'in progress':
        return '#ffc107'; // Warning color
      default:
        return 'transparent';
    }
  }

  getSelectedAssets(): string {
    return Array.from(this.selectedAssets)
      .map((asset: any) => `${asset.type}`)
      .join(', ');
  }

  onSubmit() {
    if (this.ticketForm.valid) {
      const formData = this.ticketForm.value;
      //console.log(formData)
      const userId = this.authService.getIdFromToken();
      const createdDate = new Date();
      formData.employee_id = userId;
      formData.created_date = createdDate
       formData.type = 'Replace/Repair'
      // Set default text for new asset
      if (this.selectedAssetType === 'new') {
        formData.issue='New - ' + (formData.assets); 
        formData.assets = 0; 
        formData.type = 'New'
       
      }

      this.ticketService.createTicket(formData).subscribe(
        () => {
          this.ticketForm.reset();
          this.toastr.success('Ticket Generated successfully.');
          this.getAllTicketsCounts();
        },
        error => {
          this.toastr.error('Error generating ticket.');
          console.error('Error generating ticket:', error);
        }
      );
    }
  }

  // onVehicleSubmit(){
  //   if(this.vehicleForm.valid){
  //     //console.log(this.vehicleForm.value)
  //     this.vehicleForm.value.emp_id=this.empName
  //     this.vehicleService.createRequisition(this.vehicleForm.value).subscribe(
  //       response => {
  //         this.toastr.success('Vehicle Request submitted successfully.');
  //         this.vehicleForm.reset();

  //         this.vehicleForm.patchValue({
  //           pickupDate: this.formatDate(new Date()),
  //           returnDate: this.formatDate(new Date()),
  //           entry_ByUserid: this.empId 
  //         });

  //         this.getVehicleDataByUserId();
  //       },
  //       error => {
  //         this.toastr.warning(error.error.message);
  //         console.error('Error creating type:', error);
  //       }
  //     );
  //   }
  // }

onVehicleSubmit() {
  if (this.vehicleForm.valid) {
    this.vehicleForm.value.emp_id = this.empName;

    const payload = {
      ...this.vehicleForm.value,
      entry_ByUserid: this.empId  
    };

    if (this.selectedRequestId) {
      this.vehicleService.updateRequisition(this.selectedRequestId, payload).subscribe(
        response => {
          this.toastr.success('Vehicle Request updated successfully.');
          this.resetForm();
          this.getVehicleDataByUserId();
            // this.resetFormAfterSubmit();
        },
        error => {
          this.toastr.warning(error.error.message || 'Update failed');
          console.error('Error updating request:', error);
        }
      );
    } else {
      // ✅ CREATE flow
      this.vehicleService.createRequisition(payload).subscribe(
        response => {
          this.toastr.success('Vehicle Request submitted successfully.');
          this.resetForm();
          this.getVehicleDataByUserId();
            // this.resetFormAfterSubmit();
        },
        error => {
          this.toastr.warning(error.error.message || 'Submission failed');
          console.error('Error creating request:', error);
        }
      );
    }
  }
}

// resetFormAfterSubmit() {
//   this.vehicleForm.reset();

//   this.vehicleForm.patchValue({
//     empName:this.empId,
//     pickupDate: this.formatDate(new Date()),
//     returnDate: this.formatDate(new Date()),
//     entry_ByUserid: this.empId
//   });


//   console.log(this.vehicleForm.value)
//   this.selectedRequestId = null;
//   this.selectedDepartmentName = '';
//   // this.vehicleForm.markAsPristine();
//   // this.vehicleForm.markAsUntouched();
// }


editVehicleRequest(item: any): void {
  this.selectedRequestId = item.id;

  // Set employee
  this.vehicleForm.patchValue({
    empName: item.empid,
    // pickupDate: this.formatDate(new Date(item.pickup_date)),
    // returnDate:  this.formatDate(new Date(item.return_date)),
    pickupDate: this.formatDate(new Date(item.pickup_date)),
    returnDate: this.formatDate(new Date(item.return_date)),
    anticipatedkm: item.anticipated_km,
    destination: item.destination,
    otherEmployee: item.other_employee,
    remark: item.remark,
    customerName: item.customer_name,
    projectName: item.project_name,
    travelFor: this.getReasonIdByName(item.reason_name),
    vehicle: this.getVehicleIdByName(item.vehicle_name),
  });

  // Set department name separately if it's a readonly input
  this.selectedDepartmentName = item.department;
}

getVehicleIdByName(name: string): number | null {
  const vehicle = this.vehicleData.find(v => v.vehicle_name === name);
  return vehicle ? vehicle.id : null;
}

getReasonIdByName(name: string): number | null {
  const reason = this.reasonData.find(r => r.reason_name === name);
  return reason ? reason.id : null;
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
          this.getVehicleDataByUserId();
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

resetForm() {
  this.vehicleForm.reset();

  const matchedEmployee =  this.empData .find(emp => emp.id === this.empId);
  this.vehicleForm.patchValue({
    empName:this.empId,
    pickupDate: this.formatDate(new Date()),
    returnDate: this.formatDate(new Date()),
    entry_ByUserid: this.empId,
    department: matchedEmployee.d_id
  });

  this.selectedRequestId = null;
}

  get firstname() { return this.vehicleForm.get('empName') } 
  get pickupDate() { return this.vehicleForm.get('pickupDate') } 
  get returnDate() { return this.vehicleForm.get('returnDate') } 
  get anticipatedkm() { return this.vehicleForm.get('anticipatedkm') } 

  // @HostListener('document:click', ['$event'])
  // handleClickOutside(event: Event) {
  //   const target = event.target as HTMLElement;
  //   if ((!target.closest('.employee-dropdown') || !this.employeeDropdownOpen)) {
  //     this.toggleEmployeeDropdown(false);
  //   }
  // }
  
}
