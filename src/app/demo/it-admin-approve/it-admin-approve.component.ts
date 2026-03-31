import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from 'src/app/services/auth.service';
import { EmployeeService } from 'src/app/services/employeeService';
import { TicketService } from 'src/app/services/ticket.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { NgSelectModule } from '@ng-select/ng-select';
declare var bootstrap: any; // for Bootstrap 5


@Component({
  selector: 'app-it-admin-approve',
  standalone: true,
  imports: [CommonModule, SharedModule, NgSelectModule],
  templateUrl: './it-admin-approve.component.html',
  styleUrls: ['./it-admin-approve.component.scss']
})
export default class ItAdminApproveComponent {
  @ViewChild('approvalModal') approvalModal!: ElementRef;

    employeeData: any[];
  
    ticketForm: FormGroup;
    ticketId:any;
    tickets: any[] = [];
    openTickets:any;
    closedTickets:any;
    inProgressTickets:any;
    activeTabId = 1;
    itRemark: string = '';
    ticketIdToReject: number | null = null;
  
    employeeId: number;
  
    paginatedFilteredData: any[] = [];
    paginatedOpenFilteredData: any[] = [];
    // paginatedInProgressFilteredData: any[]=[];
    // paginatedClosedFilteredData: any[]=[]
  
    searchQuery: string = '';
    sortColumn: string = ''; 
    sortDirection: string = 'asc'; 
    filteredData: any[] = [];
    //filteredOpenData: any[] = [];
    // filteredInProgressData: any[]=[];
    // filteredClosedData:any[]=[];
  
    ticketItem:any;
    page = 1;
    page1 = 1;
    page2 = 1;
    page3 = 1;
  
    pageSize = 10;
    chartOptions:any;
  
    showApproveInput = false;
    showRejectInput = false;
    it_status: string | null = null;
    selectedOption: string = '';
    remark: string = '';
    selectedApproval: string | null = null;
  
    

constructor(private fb:FormBuilder, 
    private ticketService: TicketService, 
    private toastr:ToastrService,
    private authService:AuthService,
    private employeeService:EmployeeService
  ) {

  }


   ngOnInit(): void {
      this.ticketForm = this.fb.group({
        id: [''],
        status: ['', Validators.required],
        status_date: [''],
        assign_by:[''],
        assign_to:[''],
        remark: [''],
      });
     
      this.getAllTickets();
      this.getAllEmployees();
    }

  getAllEmployees(){
   this.employeeService.getEmployeesIT().subscribe((data:any) => {
    this.employeeData = data
   })
  }

  getAllTickets(): void{
    this.ticketService.getAllAdminTickets().subscribe(
      data => {
        this.tickets = data;
        
       //this.tickets  = data.filter(item => item.approval_status == 'Approved' && item.status === 'Open');
        //this.openTickets = data.filter(item => item.approval_status == 'Approved');
      
        //console.log( this.filteredData,' this.filteredData')
        this.filteredData = [...this.tickets];
        //this.filteredOpenData = [...this.openTickets];
        
        // this.filteredInProgressData = [...this.inProgressTickets];
        // this.filteredClosedData = [...this.closedTickets];

        //this.sliceTableData(this.page);
        // this.sliceTableData1(this.page1);
        // this.sliceTableData2(this.page2);
        this.sliceTableData3(this.page3);
      },
      error => {
        console.error('Error fetching tickets', error);
      }
    );
  }

  onApprove() {
    this.showApproveInput = true;
    this.showRejectInput = false;
    this.selectedApproval = 'Approved';
    //console.log(this.selectedApproval,'itstatu')
  }

  onReject() {
    this.showRejectInput = true;
    this.showApproveInput = false;
    this.selectedApproval = 'Rejected';
    //console.log(this.selectedApproval,'itstatu')
  }

  onReset(){
    this.ticketForm.reset();
    this.showApproveInput = false;
    this.showRejectInput = false;

    // const modalEl = this.approvalModal.nativeElement;
    // const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
    // modal.hide();

  }

  openUpdatePopup(id:any,ticket: any): void {
    this.ticketId = id;
     const statusDate = ticket.status_date ? this.formatDate(ticket.status_date) : null;
    // const estimateDate = ticket.estimate_date ? this.formatDate(ticket.estimate_date) : null;
    // const colseDate = ticket.close_date ? this.formatDate(ticket.close_date) : null;

    this.ticketForm.patchValue({
      id: ticket.id,
      status: ticket.status,
      status_date: statusDate,
      assign_by: ticket.assign_byid,
      assign_to: ticket.assign_toid,
      //itRemark: ticket.itRemark
    });

    this.ticketItem = {
      id: ticket.id,
      type: ticket.type,
      modalno: ticket.modalno,
      itemserialno: ticket.itemserialno,
      servicetypeno: ticket.servicetypeno,
      issue:ticket.issue,
      description:ticket.description,
      status:ticket.status,
      created_date: ticket.created_date,
       approval_status: ticket.approval_status
    };
    // console.log( this.ticketItem )

  }


   onSubmit(): void {
    if (this.ticketForm.valid) {
      if (this.ticketId) {
        this.ticketForm.value.assign_by = this.authService.getIdFromToken();
        this.ticketForm.value.updated_by = this.authService.getIdFromToken(),
        // Update type
        this.ticketService.updateTicket(this.ticketId, this.ticketForm.value).subscribe(
          response => {
            //this.toastr.success('Ticket updated successfully.');
            
            this.updateTicketApproval(this.selectedApproval);
            this.ticketForm.reset();
            this.getAllTickets();
          },
          error => {
            this.toastr.warning(error.error.message);
            console.error('Error updating type:', error);
          }
        );
      }
    }
  }


    updateTicketApproval(status: string): void {
   // const userId = this.authService.getIdFromToken();
    const remark = this.ticketForm.get('remark')?.value; 
    const findemp=this.tickets.filter((item)=>item.id==this.ticketId)
    const empID=findemp[0].employee_id

    const payload: any = {
      ticketId: this.ticketId,
      userId: Number(empID),
      status: this.selectedApproval,
      remark: remark
  };

    // if (this.selectedApproval === 'Rejected') {
    //     payload.remark = remark; 
    // }
    if(payload.status!=null){
      this.ticketService.approveItTicketStatus(payload).subscribe(
        response => {
          this.ticketForm.reset();
          this.selectedApproval=null
          this.getAllTickets();
          this.toastr.success('Ticket Updated Successfully.');
        },
        error => {
            this.toastr.warning(error.error?.message || 'An error occurred.');
            console.error('Error updating ticket approval:', error);
        }
    );
    }
  
  }
  
    formatDate(dateString: string): string {
      const date = new Date(dateString);
      const timezoneOffset = date.getTimezoneOffset() * 60000;
      const localDate = new Date(date.getTime() - timezoneOffset);
      return localDate.toISOString().split('T')[0];
    }
  
    downloadExcel(): void {
      // Create a worksheet from your data
      let dataToExport;
  
      if (this.activeTabId === 1) {
        dataToExport = this.filteredData;
      } 
      // else if (this.activeTabId === 2) {
      //   dataToExport = this.filteredOpenData;
      // }
      // else if (this.activeTabId === 3) {
      //   dataToExport = this.filteredInProgressData;
      // }else if (this.activeTabId === 4) {
      //   dataToExport = this.filteredClosedData;
      // }
  
      const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataToExport);
  
      // Create a workbook and add the worksheet to it
      const workbook: XLSX.WorkBook = {
        Sheets: { 'data': worksheet },
        SheetNames: ['data']
      };
  
      // Convert the workbook to a binary array
      const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  
      // Save the Excel file
      this.saveAsExcelFile(excelBuffer, 'tickets_data');
    }
  
    private saveAsExcelFile(buffer: any, fileName: string): void {
      const data: Blob = new Blob([buffer], { type: 'application/octet-stream' });
      saveAs(data, `${fileName}_${new Date().getTime()}.xlsx`);
    }
  
      // for sorting data
    sortData(column: string) {
        if (this.sortColumn === column) {
          this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
          this.sortDirection = 'asc';
        }
        this.sortColumn = column;
      
        let dataToSort;
      
      // Check the active tab to determine which data to sort
      if (this.activeTabId === 1) {
        dataToSort = this.filteredData;
        this.sliceTableData3(this.page);
      } 
      // else if (this.activeTabId === 2) {
      //   dataToSort = this.filteredOpenData;
      //   this.sliceTableData(this.page);
      // } 
      
       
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
  
        if (this.activeTabId === 1) {
          this.filteredData = [...dataToSort];
          this.sliceTableData3(this.page);
        }  
        // else if (this.activeTabId === 2) {
        //   this.filteredOpenData = [...dataToSort];
        //   this.sliceTableData(this.page);
        // } 
        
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
        const query = this.searchQuery.trim().toLowerCase();

        if (!query) {
          this.filteredData = [...this.tickets];
        } else {
          this.filteredData = this.tickets.filter(item =>
            Object.values(item).some(value =>
              value &&
              value.toString().toLowerCase().includes(query)
            )
          );
        }

        this.page = 1;
        this.sliceTableData3(this.page);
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

 getOpenTicketColor() {
    return "#4099ff";
  }
  getClosedTicketColor() {
    return "#2ed8b6"; 
  }
  getInProgressTicketColor() {
    return "#ffc107"; 
  }
    
 handlePageChange(page: number) {
  this.page = page;
  this.sliceTableData3(this.page);
}

 
  handlePageChange3(page: number) {
    this.page3 = page;
    this.sliceTableData3(this.page);
  }

  private sliceTableData3(page: number) {
    this.paginatedFilteredData = this.filteredData.slice((page - 1) * this.pageSize, page * this.pageSize);
  }

  // private sliceTableData(page: number) {
  //   this.paginatedOpenFilteredData = this.filteredOpenData.slice((page - 1) * this.pageSize, page * this.pageSize);
  // }

}
