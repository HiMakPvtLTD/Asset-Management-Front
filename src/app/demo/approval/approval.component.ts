import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from 'src/app/services/auth.service';
import { SharedService } from 'src/app/services/shared.service';
import { TicketService } from 'src/app/services/ticket.service';
import { SharedModule } from 'src/app/theme/shared/shared.module';
declare var bootstrap: any;

@Component({
  selector: 'app-approval',
  standalone: true,
  imports:[SharedModule, CommonModule],
  templateUrl: './approval.component.html',
  styleUrls: ['./approval.component.scss']
})
export default class ApprovalComponent {
  tickets: any[] = [];
  ticketIdToReject: number | null = null;
  searchTerm: string = '';
  remark: string = '';
  filteredTickets = [];
  actionType: 'approve' | 'reject' = 'reject';
  selectedStatus: string = 'Created';
  page: number = 1;
  pageSize: number = 10;
  filteredApprovalData: any[] = []; // This should be set by filter logic
  paginatedTickets: any[] = [];

constructor(private ticketService:TicketService, private authService:AuthService, private toastr:ToastrService, private sharedService: SharedService) {}

ngOnInit() {
  this.getTicket();
}

openConfirmationModal(ticketId: any, action: 'approve' | 'reject') {
  this.ticketIdToReject = ticketId; 
  this.remark = '';
  this.actionType = action; 
}

confirmAction() {
  if (this.remark && this.remark.trim() !== '') {
    if (this.actionType === 'reject') {
      this.rejectTicket(this.ticketIdToReject);
    } else {
      this.approveTicket(this.ticketIdToReject);
    }

    const modalEl = document.getElementById('confirmModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal.hide();

  } else {
    this.toastr.warning('Please provide a remark.');
  }
}

rejectTicket(ticketId: number) {
  const managerId = this.authService.getIdFromToken();
  
  this.ticketService.rejectTicket(ticketId, Number(managerId), this.remark).subscribe((response) => {
    this.toastr.success('Ticket Rejected successfully.');
      this.getTicket();
      this.remark = '';
  }, (error) => {
    console.error('Error approving ticket:', error);
  })
}

approveTicket(ticketId: number) {
  const managerId = this.authService.getIdFromToken();
  this.ticketService.approveTicket(ticketId, Number(managerId), this.remark).subscribe((response) => {
    this.toastr.success('Ticket Approved successfully.');
      this.getTicket();
      
  }, (error) => {
    console.error('Error approving ticket:', error);
  })
}



getTicket() {
  const managerId = this.authService.getIdFromToken();
  this.ticketService.getTicketByManagerId(managerId).subscribe((data) => {
   this.tickets = data;
    
    //console.log(this.tickets,'this.tickets')

   this.filterTickets();
   this.tickets.forEach((item)=>{
   
      if(item.approval_status=='Created'){
        item.approve=false
        item.reject=false
      }
      else if(item.approval_status=='Approved'){
        item.approve=true
        item.reject=true
      }
      else{
        item.approve=true
        item.reject=true
      }
   })

   this.sharedService.updateTickets(this.tickets);
   this.filterTickets();
   
  })
 }

// search filter
//  filteredTickets() {
//   if (!this.searchTerm) {
//     return this.tickets;
//   }
//   const lowerCaseSearchTerm = this.searchTerm.toLowerCase();
//   return this.tickets.filter(ticket =>
//     ticket.employee_id.toString().includes(lowerCaseSearchTerm) ||
//     ticket.employee_name.toLowerCase().includes(lowerCaseSearchTerm) ||
//     ticket.issue.toLowerCase().includes(lowerCaseSearchTerm) ||
//     ticket.description.toLowerCase().includes(lowerCaseSearchTerm) ||
//     ticket.manager_status.toLowerCase().includes(lowerCaseSearchTerm)
//   );
// }

// filterTickets() {
//   if (this.selectedStatus === 'All') {
//     this.filteredTickets = this.tickets;
//   } else {
//     this.filteredTickets = this.tickets.filter(ticket => ticket.approval_status === this.selectedStatus);
//   }
// }

filterTickets() {
  if (this.selectedStatus === 'All') {
    this.filteredTickets = [...this.tickets];
  } else {
    this.filteredTickets = this.tickets.filter(
      ticket => ticket.approval_status === this.selectedStatus
    );
  }

  this.page = 1; // Reset to first page
  this.updatePaginatedTickets(); // <- Needed to trigger pagination display
}


handlePageChange(page: number) {
  this.page = page;
  this.updatePaginatedTickets();
}

updatePaginatedTickets() {
  const start = (this.page - 1) * this.pageSize;
  const end = start + this.pageSize;
  this.paginatedTickets = this.filteredTickets.slice(start, end);
}
}