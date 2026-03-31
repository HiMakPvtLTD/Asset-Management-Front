import { CommonModule } from '@angular/common';
import { Component, Injectable, Input, OnInit, ViewChild } from '@angular/core';
import { AuthService } from 'src/app/services/auth.service';
import { TicketService } from 'src/app/services/ticket.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { EmployeeService } from 'src/app/services/employeeService';
// import * as CanvasJS from 'canvasjs';
// declare var CanvasJS: any;
import * as CanvasJS from '../../../assets/@canvasjs/angular-charts/canvasjs.min.js';

@Injectable()

@Component({
  selector: 'app-user-tickets',
  standalone: true,
  imports: [CommonModule, SharedModule],
  templateUrl: './user-tickets.component.html',
  styleUrls: ['./user-tickets.component.scss']
})
export default class UserTicketsComponent implements OnInit{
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
  userid:any
  employeeId: number;
  isticketclosed:boolean=false
  paginatedFilteredData: any[] = [];
  paginatedOpenFilteredData: any[] = [];
  // paginatedInProgressFilteredData: any[]=[];
  // paginatedClosedFilteredData: any[]=[]

  searchQuery: string = '';
  sortColumn: string = ''; 
  sortDirection: string = 'asc'; 
  filteredData: any[] = [];
  filteredOpenData: any[] = [];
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
      const tokenid=authService.getUserIdFromToken()
      this.userid=tokenid
  }

  ngOnInit(): void {
    this.ticketForm = this.fb.group({
      id: [''],
      status: ['Closed', Validators.required],
      status_date: [''],
      assign_by:[''],
      assign_to:[''],
      remark: [''],
    });
    this.getAllTickets();
    this.getAllEmployees();

  }

  // hasApprovedOpenTickets(): boolean {
  //   return this.filteredOpenData.some(ticket => ticket.status === 'Open');
  // }

 
  getAllTickets(): void{
    this.ticketService.getAssignedTickets(this.userid).subscribe(
      data => {
        this.tickets = data;
        
       //this.tickets = data.filter(item => item.status != 'Closed');
       this.tickets  = data.filter(item => item.approval_status == 'Approved' && item.status === 'Open');
        this.openTickets = data.filter(item => item.approval_status == 'Approved');
        console.log( this.tickets)
        // this.closedTickets = data.filter(item => item.status === 'Closed' && item.it_status=='Approved');
        // this.inProgressTickets = data.filter(item => item.status === 'In Progress' && item.it_status=='Approved');
       
        //console.log( this.filteredData,' this.filteredData')
        this.filteredData = [...this.tickets];
        this.filteredOpenData = [...this.openTickets];
        
        // this.filteredInProgressData = [...this.inProgressTickets];
        // this.filteredClosedData = [...this.closedTickets];

        this.sliceTableData(this.page);
        // this.sliceTableData1(this.page1);
        // this.sliceTableData2(this.page2);
        this.sliceTableData3(this.page3);
        this.prepareCanvasJSData();
        this.renderChart();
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


  prepareCanvasJSData() {
    this.chartOptions = {
      theme: "light2", // "light1", "light2", "dark1", "dark2"
      //exportEnabled: true,
      animationEnabled: true,
      // title: {
      //   text: "Desktop Browser Market Share in 2016"
      // },
      legend:{
        cursor: "pointer",
        itemclick: explodePie
      },
      data: [{
        type: "doughnut",
        startAngle: 25,
        radius: 90,
        innerRadius: 50,
        toolTipContent: "<b>{label} Tickets</b>: {y}",
        showInLegend: "true",
        legendText: "{label}",
        indexLabelFontSize: 16,
        indexLabel: "{label} - {y}",
        dataPoints: [
          { y: this.openTickets.length, label: "Open",  color: this.getOpenTicketColor() },
          { y: this.inProgressTickets.length, label: "In Progress", color: this.getInProgressTicketColor()  },
          { y: this.closedTickets.length, label: "Closed" ,  color: this.getClosedTicketColor() }
        ]
      }]
    };
   function explodePie (e) {
      if(typeof (e.dataSeries.dataPoints[e.dataPointIndex].exploded) === "undefined" || !e.dataSeries.dataPoints[e.dataPointIndex].exploded) {
        e.dataSeries.dataPoints[e.dataPointIndex].exploded = true;
      } else {
        e.dataSeries.dataPoints[e.dataPointIndex].exploded = false;
      }
      e.chart.render();
    }
  }
 
  renderChart() {
     let chart = new CanvasJS.Chart("chartContainer", this.chartOptions);
     chart.render();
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

  getAllEmployees(){
   this.employeeService.getEmployeesIT().subscribe((data:any) => {
    this.employeeData = data
   })
  }

  onPageChange(event: any) {
    this.page = event;
  }

  openUpdatePopup(id:any,ticket: any): void {
    this.ticketId = id;
     const statusDate = ticket.status_date ? this.formatDate(ticket.status_date) : null;

    this.ticketForm.patchValue({
      id: ticket.id,
     // status: ticket.status,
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

    this.isticketclosed=ticket.status=='Closed'?true:false
    console.log( this.ticketItem )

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
    } else if (this.activeTabId === 2) {
      dataToExport = this.filteredOpenData;
    }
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
    } else if (this.activeTabId === 2) {
      dataToSort = this.filteredOpenData;
      this.sliceTableData(this.page);
    } 
    // else if (this.activeTabId === 3) {
    //   dataToSort = this.filteredInProgressData;
    //   this.sliceTableData1(this.page);
    // }else if (this.activeTabId === 4) { 
    //    dataToSort = this.filteredClosedData;
    //   this.sliceTableData2(this.page);
    //  }
    
  // dataToSort = this.filteredData;
  // this.sliceTableData(this.page);
     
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
      }  else if (this.activeTabId === 2) {
        this.filteredOpenData = [...dataToSort];
        this.sliceTableData(this.page);
      } 
      // else if (this.activeTabId === 3) {
      //   this.filteredInProgressData = [...dataToSort];
      //   this.sliceTableData1(this.page);
      // } else if (this.activeTabId === 4) {
      //   this.filteredClosedData = [...dataToSort];
      //   this.sliceTableData2(this.page);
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
  
      this.filteredData = filter(this.tickets);
      this.filteredOpenData = filter(this.openTickets);
      // this.filteredInProgressData = filter(this.inProgressTickets);
      // this.filteredClosedData = filter(this.closedTickets);

      // Reset pagination to the first page after filtering
      this.page = 1;
      this.page1 = 1;
      this.page2 = 1;
      this.page3 = 1;
      // Slice the data to show the first page
      this.sliceTableData(this.page);
      // this.sliceTableData1(this.page1);
      // this.sliceTableData2(this.page2);
      this.sliceTableData3(this.page3);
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

  onSubmit(): void {
    if (this.ticketForm.valid) {
      if (this.ticketId) {
        this.ticketForm.value.assign_by = this.authService.getIdFromToken();
        this.ticketForm.value.updated_by = this.authService.getIdFromToken(),
        // Update type
        this.ticketService.updateTicket(this.ticketId, this.ticketForm.value).subscribe(
          response => {
            this.toastr.success('Ticket updated successfully.');
            
            // this.updateTicketApproval(this.selectedApproval);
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

  deleteTicket(id:any) {
    this.ticketService.deleteTicket(id).subscribe(
      response => {
        this.toastr.success('Ticket deleted successfully')
        this.getAllTickets();
      },
      error => {
        console.error('Error deleting asset:', error);
      }
    );
  }


  handlePageChange(page: number) {
    this.page = page;
    this.sliceTableData(this.page);
  }
  // handlePageChange1(page: number) {
  //   this.page1 = page;
  //   this.sliceTableData1(this.page);
  // }
  // handlePageChange2(page: number) {
  //   this.page2 = page;
  //   this.sliceTableData2(this.page);
  // }
  handlePageChange3(page: number) {
    this.page3 = page;
    this.sliceTableData3(this.page);
  }

  private sliceTableData3(page: number) {
    this.paginatedFilteredData = this.filteredData.slice((page - 1) * this.pageSize, page * this.pageSize);
    //console.log(this.paginatedFilteredData, 'sdgerfbh')
  }
  private sliceTableData(page: number) {
    this.paginatedOpenFilteredData = this.filteredOpenData.slice((page - 1) * this.pageSize, page * this.pageSize);
  }
  // private sliceTableData1(page: number) {
  //   this.paginatedInProgressFilteredData = this.filteredInProgressData.slice((page - 1) * this.pageSize, page * this.pageSize);
  // }
  // private sliceTableData2(page: number) {
  //   this.paginatedClosedFilteredData = this.filteredClosedData.slice((page - 1) * this.pageSize, page * this.pageSize);
  // }
}