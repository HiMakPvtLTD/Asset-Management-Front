// Angular Import
import { Component, DoCheck, Input, OnInit, SimpleChanges } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { GradientConfig } from 'src/app/app-config';

// bootstrap
import { NgbDropdownConfig } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';
import { EmployeeService } from 'src/app/services/employeeService';
import { SharedService } from 'src/app/services/shared.service';
import { TicketService } from 'src/app/services/ticket.service';

@Component({
  selector: 'app-nav-right',
  templateUrl: './nav-right.component.html',
  styleUrls: ['./nav-right.component.scss'],
  providers: [NgbDropdownConfig],
  animations: [
    trigger('slideInOutLeft', [
      transition(':enter', [style({ transform: 'translateX(100%)' }), animate('300ms ease-in', style({ transform: 'translateX(0%)' }))]),
      transition(':leave', [animate('300ms ease-in', style({ transform: 'translateX(100%)' }))])
    ]),
    trigger('slideInOutRight', [
      transition(':enter', [style({ transform: 'translateX(-100%)' }), animate('300ms ease-in', style({ transform: 'translateX(0%)' }))]),
      transition(':leave', [animate('300ms ease-in', style({ transform: 'translateX(-100%)' }))])
    ])
  ]
})
export class NavRightComponent implements DoCheck, OnInit {
  // public props
  visibleUserList: boolean;
  chatMessage: boolean;
  friendId!: number;
  gradientConfig = GradientConfig;
  username: string | null = null;
  userId: any;
  userImage: string | ArrayBuffer | null = null;
  defaultImage='assets/images/user/avatar-1.jpg'

  employeeData: any[] = [];
  filteredEmployee: any;
  ticketCount: number = 0;

  tickets: any[];
  
  // constructor
  constructor(private authService:AuthService,  private router: Router, 
    private empService:EmployeeService,
     private sharedService: SharedService,
    private ticketService:TicketService) {
    this.visibleUserList = false;
    this.chatMessage = false;

    const token= this.authService.decodedToken()
  
    this.userImage = ''
    if(token.image==undefined || token.image==""){
      this.userImage=this.defaultImage
    }
    else{
      // let base64String = '';
      //   const bytes = new Uint8Array(token.image);
      //   const len = bytes.byteLength;
      //   for (let i = 0; i < len; i++) {
      //     base64String += String.fromCharCode(bytes[i]);
      //   }
      //   const base64Image = btoa(base64String);
        this.userImage = token.image
     // this.userimage =token.image
    }

  }

  ngOnInit(): void {
    this.username = this.authService.getUsernameFromToken();
    this.userId = this.authService.getIdFromToken();
     this.getEmployees();

    this.getTicket();
  }

  getEmployees(): void {
    this.empService.getEmployees().subscribe((data:any) => {
      this.employeeData = data;
      this.filteredEmployee = this.employeeData.find((item) => item.id === this.userId);
      const roleData = this.filteredEmployee.role; 
      localStorage.setItem('userRole', roleData);
      //console.log(this.filteredEmployee, ' filter data ')
    });
  }

  getTicket() {
    const managerId = this.authService.getIdFromToken();
    this.ticketService.getTicketByManagerId(managerId).subscribe((data) => {
     this.tickets = data.filter(ticket => ticket.running_stage == 'User' && ticket.approval_status == 'Pending' );
     this.ticketCount = this.tickets.length;
      console.log(this.tickets,'this.tickets')
    })
   }
   goToApprovalPage(ticket: any) {
    this.router.navigate(['/approval-list']); 
  }
   
  // public method
  onChatToggle(friendID: number) {
    this.friendId = friendID;
    this.chatMessage = !this.chatMessage;
  }

  ngDoCheck() {
    if (document.querySelector('body')?.classList.contains('elite-rtl')) {
      this.gradientConfig.isRtlLayout = true;
    } else {
      this.gradientConfig.isRtlLayout = false;
    }
  }

  logout(){
    this.authService.logout();
    this.router.navigate(['/auth/signin']);
  }
}
