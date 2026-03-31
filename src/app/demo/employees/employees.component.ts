// angular import
import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

// project import
import { SharedModule } from 'src/app/theme/shared/shared.module';

import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { EmployeeService } from 'src/app/services/employeeService';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { isNumber } from 'lodash';
import { QRCodeService } from 'src/app/services/qr-code.service';
import { RoleService } from 'src/app/services/roleService';
// import { DataService } from 'src/app/services/DataService';
import { AssignService } from 'src/app/services/assignService';
import UserTicketsComponent from "../user-tickets/user-tickets.component";
import { QRCodeModule } from 'angularx-qrcode';
import { ZXingScannerModule } from '@zxing/ngx-scanner';
import QRCode from 'qrcode';

interface EmployeeDataItem {
  id: number;
  firstname: string;
  department: string;
  emp_code: string;
  email: string;
  mobile: string;
  // password:string;
   role:string;
  status: string;
  d_id:number
}


@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, SharedModule, UserTicketsComponent, QRCodeModule],
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.scss']
})
export default class EmployeesComponent implements OnInit {
  @ViewChild('qrCanvas') qrCanvas!: ElementRef<HTMLCanvasElement>;

  statusText: string = '';

  paginatedFilteredData: any[] = [];
  selectedQRCode: string | null = null;

  employeeForm!: FormGroup;
  employees: any[] = [];
  employeeData:any[] = [];
  employeeData1:any;
  empCodeData:any;
  departmentData:any;
  employeeId: string | null = null;
  filteredData: EmployeeDataItem[] = [];
  d_id:any
  searchQuery: string = '';
  sortColumn: string = ''; 
  sortDirection: string = 'asc'; 
  departmentid:any
  page = 1;
  pageSize = 10;
  user_id=0
  selectedDepartmentId: number | null = null;
  employeeDropdownOpen: boolean = false;

  departmentDropdownOpen: boolean = false;
  empCodeDropdownOpen: boolean = false;
  filteredDepartmetsOptions: any[] = [];
  filteredEmpCodeOptions: any[] = [];
  currentItem:any;

  filteredEmployeeOptions: any[] = [];
  dropdownOpen = false;
  selectedEmployee: any;
  inputFocused: boolean = false;
  roleData:any;
  assignAssetData:any
  employee:any
  scannedData: any;

  constructor(private fb: FormBuilder,
    private employeeService:EmployeeService, 
    private toastr:ToastrService, 
    private qrCodeService: QRCodeService,
    private roleService:RoleService,
    private assignService:AssignService,
    ) {
      
  }

  ngOnInit(): void {
    this.employeeForm = this.fb.group({
      firstname: [''],
      reportingto:[''],
      userid:[''],
      department: ['', Validators.required],
      emp_code: ['', Validators.required],
      email: [''],
      mobile: [''],
      role: [''],
      status: [''],
      eid:['']
    });
  
    this.getAllEmployees();
    this.getAllEmployees1()
    this.getAllDepartment();
    this.getAllRoles();
    this.getAssignAssetData();
  }

  onPageChange(event: any) {
    this.page = event;
  }

  getEmployeeById(id: string): void {
    this.employeeService.getEmployeeById(id).subscribe(employee => {
      this.employeeForm.patchValue(employee);
    });
  }

  getAllRoles(): void{
    this.roleService.getAllRoles().subscribe((roles) => {
      this.roleData = roles
    })
  }
  getAllEmployees(){
    this.employeeService.getEmployees().subscribe((data:any) => {
      const temp=data.filter((item)=>item.status=='Active')
      this.employeeData = temp;
      
      this.filteredData = [...this.employeeData]; 
      this.sliceTableData(this.page);
      // this.getAssignAssetData();
      //this.generateAllQRCodes();
    })
  }
  
  getAssignAssetData(): void {
    this.assignService.getAllAssignAssets().subscribe((data:any) => {
      this.assignAssetData = data.filter((item:any) => item.status === 'Assign');
     // console.log(this.assignAssetData)
    });
  }

  openQRCodeModal(employee:any, employeeId:any): void {
    // this.selectedQRCode = qrCode;
    // this.employeeId = employeeId
    this.selectedQRCode = this.generateEmployeeQRData(employee);
    //this.scannedData = JSON.parse(this.selectedQRCode);
    console.log(this.selectedQRCode,'data')
    // this.qrCodeService.generateQRCode(this.generateEmployeeQRData(employee)).then((res)=>{
    //   //console.log(res)
    //   this.selectedQRCode=res
    //   console.log(this.selectedQRCode,'qr data')
    // })
    this.generateQRCode(); 
  }
  
  generateEmployeeQRData(employee: any): string {
    const Data = this.assignAssetData.filter((item:any) => item.emp_code === employee.emp_code);
    
    return `${employee.emp_code}`;
  }

 ngAfterViewInit() {
    this.generateQRCode();
  }

  generateQRCode() {
    const canvas = this.qrCanvas.nativeElement;
  
    console.log('QR Code data:', this.selectedQRCode); // Log the data being used
  
    // Validate the QR code data
    if (!this.selectedQRCode) {
      console.error('No QR code data provided');
      return; // Exit if data is invalid
    }
  
    QRCode.toCanvas(canvas, this.selectedQRCode, { width: 256 }, (error) => {
      if (error) {
        console.error('Error generating QR code:', error);
      } else {
        // this.addBorderAndText();
      }
    });
  }
  
  // addBorderAndText() {
  //   const canvas = this.qrCanvas.nativeElement;
  //   const ctx = canvas.getContext('2d');
  
   
  // }
  
  downloadQrCode() {
    const canvas = this.qrCanvas.nativeElement;
    
    const smallSize = 50;
  
    // Create an offscreen canvas to scale down the image
    const smallCanvas = document.createElement('canvas');
    smallCanvas.width = smallSize;
    smallCanvas.height = smallSize * canvas.height / canvas.width;
  
    const smallCtx = smallCanvas.getContext('2d');
    if (smallCtx) {
      // Draw the QR code image onto the small canvas with scaling
      smallCtx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
  
      const textSize = Math.min(smallCanvas.width, smallCanvas.height) / 6;
  
      const borderSize = 2; // Increase border size if necessary
  
      // Create the SVG content for the QR code
      const svgWidth = smallCanvas.width + 2 * borderSize;
      const svgHeight = smallCanvas.height + 2 * borderSize + textSize + 5; // Space for text
  
      // Define the SVG header
      let svgContent = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
          <rect x="0" y="0" width="${svgWidth}" height="${svgHeight}" fill="black" />
          <image href="${canvas.toDataURL()}" x="${borderSize}" y="${borderSize}" width="${smallCanvas.width}" height="${smallCanvas.height}" />
          <text x="${svgWidth / 2}" y="${svgHeight - 6}" font-size="${textSize}" font-weight="bold" text-anchor="middle" fill="white">SCAN ME</text>
        </svg>
      `;
  
      // Create a Blob from the SVG content
      const blob = new Blob([svgContent], { type: 'image/svg+xml' });
  
      // Create an anchor tag to trigger the download
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
  
      // Set the file name for the download
      const fileName = this.selectedQRCode ? `${this.selectedQRCode}.svg` : 'qr-code.svg';
      link.download = fileName;
  
      // Trigger the download
      link.click();
    }
  }
  
  
  // generateEmployeeQRData(employee: any): string {
  //   const Data = this.assignAssetData.filter((item) => item.emp_code === employee.emp_code);
    
  //   let assetDetails = 'No asset data available.';
  //   if (Data.length) {
  //       assetDetails = Data.map((asset: any, index: number) => `
  //         ${index + 1}. Asset Type:   ${asset.type}
  //            Model No:       ${asset.modalno}
  //            Serial No:      ${asset.itemserialno}
  //       `).join('\n');
  //   }

  //  // console.log(assetDetails, 'assetDetails');
  //   return `
  //     Employee Details:
  //     ----------------------------------------------
  //     Employee Name:    ${employee.firstname}
  //     Employee Code:    ${employee.emp_code}
  //     Department:       ${employee.department}
  //     Email:           ${employee.email}
  //     Mobile:          ${employee.mobile}
  //     **********************************************
  //     Asset Details:
  //     ----------------------------------------------
  //     ${assetDetails}
  //   `.trim();
  // }

  // async generateAllQRCodes(): Promise<void> {
  //   for (let employee of this.employeeData) {
  //     employee.qrCode = await this.qrCodeService.generateQRCode(this.generateEmployeeQRData(employee));
  //   }
  // }

  getAllEmployees1(){
    this.employeeService.getEmployees1().subscribe(data => {
      this.employeeData1 = data;
      this.filteredEmployeeOptions = [...this.employeeData1]; 
      //console.log(this.employeeData1, 'emp data')
    })
  }

  getAllDepartment(){
    this.employeeService.getAllDepartments().subscribe((data:any) => {
      this.departmentData = data;
      this.filteredDepartmetsOptions = data;
    })
  }

  // onSearchEmployee(event: any): void {
  //   const searchValue = (event.target as HTMLInputElement).value.toLowerCase();
  //   this.filteredEmployeeOptions = this.employeeData1.filter(emp => 
  //     emp.UserName.toLowerCase().includes(searchValue)
  //   );
  // }
  onSearchEmployee(event: any) {
    const value = event.target.value.toLowerCase();
    this.filteredEmployeeOptions = this.employeeData1.filter(option =>
      option.UserName.toLowerCase().includes(value) || option.UserName.toLowerCase().includes(value)
    );
    this.toggleDropdown(this.filteredEmployeeOptions.length > 0);
  }


  toggleDropdown(open: boolean): void {
    this.dropdownOpen = open;
  }

  changes(event:any){
    console.log(event.target.value)
  }
  
  selectEmployee(emp: any): void {
    this.employeeForm.controls['firstname'].setValue(emp.UserName);
    this.employeeForm.controls['userid'].setValue(emp.Userid)

    this.dropdownOpen = false;
   // (document.getElementById('employeeSearch') as HTMLInputElement).value = emp.UserName;
  }
 

  downloadExcel(): void {
    // Create a worksheet from your data
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.filteredData);

    // Create a workbook and add the worksheet to it
    const workbook: XLSX.WorkBook = {
      Sheets: { 'data': worksheet },
      SheetNames: ['data']
    };

    // Convert the workbook to a binary array
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

    // Save the Excel file
    this.saveAsExcelFile(excelBuffer, 'employees_data');
  }

  private saveAsExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], { type: 'application/octet-stream' });
    saveAs(data, `${fileName}_${new Date().getTime()}.xlsx`);
  }


  getEmpCodeByDepartment(departmentId: number): void {
    this.employeeService.getEmpCodeByDepartment(departmentId).subscribe(data => {
      this.empCodeData = data[0].tempempid;
      this.filteredEmpCodeOptions = this.empCodeData;
      //const empcode=Number(this.empCodeData.slice(this.empCodeData.length-3,this.empCodeData.length))
      //console.log(empcode,'code')
      this.employeeForm.get('emp_code').setValue(this.empCodeData);
      //console.log(this.employeeForm,'emp form')
      //  this.empCodeData = empcode;
      this.employeeForm.get('emp_code').enable();
    });
  }

  onSearchDepartmentsValue(event: Event): void {
    const input = (event.target as HTMLInputElement).value.toLowerCase();
    this.filteredDepartmetsOptions = this.departmentData.filter(option =>
      option.department.toLowerCase().includes(input)
    );
    this.toggleDepartmentsDropdown(true); // Show dropdown on search
  }
  onBlur(): void {
    // Delay to allow click events to register before hiding the dropdown
    setTimeout(() => this.toggleDepartmentsDropdown(false), 200);
  }


  //for department selection
  // onSearchDepartmentsValue(event: any) {
  //   const value = event.target.value.toLowerCase();
  //   this.filteredDepartmetsOptions = this.departmentData.filter(option =>
  //     option.department.toLowerCase().includes(value) || option.department.toLowerCase().includes(value) 
  //   );
  //   this.toggleDepartmentsDropdown(this.filteredDepartmetsOptions.length > 0);
  // }

  toggleDepartmentsDropdown(open: boolean): void {
    this.departmentDropdownOpen = open;
  }

  onSelectDepartmentsValue(option: any) {
    this.employeeForm.controls['department'].setValue(option.department);
   // this.employeeForm.controls['department'].setValue(option.id)
    this.toggleDepartmentsDropdown(false);
    this.selectedDepartmentId = option.department_id;
   // console.log(this.selectedDepartmentId,'de iddd')
    this.d_id=option.department_id
    const data = this.getEmpCodeByDepartment(this.selectedDepartmentId)
    //console.log(this.selectedDepartmentId,'option',data,"dara")
    this.getAllDepartment();
  }

  afterclose(){
    this.d_id=0
    this.employeeForm.reset();
  }

    //for Emp Code selection
  onSearchEmpCodeValue(event: any) {
    //console.log(event,'event')
    const value = event.target.value.toLowerCase();
    this.filteredEmpCodeOptions = this.empCodeData.filter(option =>
      option.emp_code.toLowerCase().includes(value) || option.emp_code.toLowerCase().includes(value)
    );
    this.toggleEmpCodeDropdown(this.filteredEmpCodeOptions.length > 0);
  }
  // toggleEmployeeDropdown(open: boolean) {
  //   this.employeeDropdownOpen = open;
  //   this.inputFocused = true;
  // }

  toggleEmpCodeDropdown(open: boolean) {
    this.empCodeDropdownOpen = open;
    this.inputFocused = true;
  }
  onSelectEmpCodeValue(option: any) {
    this.employeeForm.controls['emp_code'].setValue(option.emp_code);
    this.filteredEmpCodeOptions = []
    this.toggleEmpCodeDropdown(false);
    this.getEmpCodeByDepartment(option.department_id);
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
  
    // for search table data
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
  
      this.filteredData = filter(this.employeeData);
  
      // Reset pagination to the first page after filtering
      this.page = 1;
  
      // Slice the data to show the first page
      this.sliceTableData(this.page);
  }

  handlePageChange(page: number) {
    this.page = page;
    this.sliceTableData(this.page);
  }
  
private sliceTableData(page: number) {
  this.paginatedFilteredData = this.filteredData.slice((page - 1) * this.pageSize, page * this.pageSize);
}

  textChange(event:any){
   /// console.log(event.target.value)

  }

  onSubmit(): void {
   // console.log(this.employeeForm,'this.employeeForm')
    if (this.employeeForm.valid) {

      if (this.employeeId) {
        // Update employee
        const dat=this.employeeData1.filter((item)=>this.employeeForm.value.userid==item.Userid)
        this.employeeForm.patchValue({reportingto:dat[0].UReportingTo})
        this.employeeForm.value.d_id=this.d_id
        this.employeeService.updateEmployee(this.employeeId, this.employeeForm.value).subscribe(
          response => {
            this.toastr.success('Employee updated successfully.');
            this.employeeForm.reset();
            this.getAllEmployees();
            //this.filteredEmpCodeOptions = []
          },
          error => {
            this.toastr.warning(error.error.message);
            console.error('Error updating employee:', error);
          }
        );
      } else {
        // Create new employee
        //this.employeeForm.value.d_id=this.selectedDepartmentId
        const dat=this.employeeData1.filter((item)=>this.employeeForm.value.userid==item.Userid)
        
        this.employeeForm.value.eid=dat[0].Userid
        this.employeeForm.patchValue({reportingto:dat[0].UReportingTo})
        this.employeeForm.value.firstname=dat[0].UserName
        const code=this.employeeForm.value.emp_code
        
        const empcode=isNumber(code)? this.employeeForm.value.emp_code:Number(this.employeeForm.value.emp_code.slice(this.employeeForm.value.emp_code.length-3,this.employeeForm.value.emp_code.length))
        this.employeeForm.get('emp_code').setValue(empcode);
        this.employeeForm.value.d_id=this.selectedDepartmentId
        this.employeeForm.value.status="Active"
        console.log(dat[0].UReportingTo)
        this.employeeService.createEmployee(this.employeeForm.value).subscribe(
          response => {
            this.toastr.success('Employee created successfully.');
            this.employeeForm.reset();
            this.getAllEmployees();
          },
          error => {
            this.toastr.warning(error.error.message);
            console.error('Error creating employee:', error);
          }
        );
      }
    }
  }

  updateEmployee(id:any,data: any,d_id:any,type:any): void {
    if(type=="Add"){
      this.employeeId=id
      this.patchEmployeeForm(this.employeeForm.value)
      this.statusText = "Create"; 
    }else{
      this.d_id=d_id
      this.employeeId=id
      this.patchEmployeeForm(data);
      this.statusText = "Update";
    }
  }

  patchEmployeeForm(data: any): void {
      this.employeeForm.patchValue({
        firstname: data.firstname,
        department: data.department,
        emp_code:data.emp_code,
        email: data.email,
        mobile: data.mobile,
        status: data.status,
        role: data.role,
        userid:data.user_id
      });
  }

  openDeletePopup(item: any): void {
    this.currentItem = item;
  }

  deleteEmployee() {
    this.currentItem.status = 'Inactive'
    const id =   this.currentItem.id
    const emp = this.currentItem
    this.employeeService.updateEmployee(id,emp).subscribe(
      response => {
        this.toastr.success('Employee deleted successfully')

        this.getAllEmployees();
      },
      error => {
        console.error('Error deleting asset:', error);
      }
    );
  }
  // onBlur() {
  //   setTimeout(() => {
  //     if (!this.dropdownOpen) {
  //       this.toggleDropdown(false);
  //     }
  //   }, 200);
  // }

  //deleteEmployee(id:any,emp:any) {
  //   emp.status="Inactive"
  //   this.employeeService.updateEmployee(id,emp).subscribe(
  //     response => {
  //       this.toastr.success('Employee deleted successfully')

  //       this.getAllEmployees();
  //     },
  //     error => {
  //       console.error('Error deleting asset:', error);
  //     }
  //   );
  // }

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: Event) {
    const target = event.target as HTMLElement;
    if ((!target.closest('.departments-dropdown') || !this.departmentDropdownOpen) && (!target.closest('.asset-dropdown') || !this.empCodeDropdownOpen)) {
      this.toggleDepartmentsDropdown(false);
     // this.toggleEmployeeDropdown(false);
      this.toggleEmpCodeDropdown(false);
    }
  }
  
  get firstname() { return this.employeeForm.get('firstname'); }
  get department() { return this.employeeForm.get('department'); }
  get emp_code() { return this.employeeForm.get('emp_code'); }
  get email() { return this.employeeForm.get('email'); }
  //get mobile() { return this.employeeForm.get('mobile'); }
  //get password() { return this.employeeForm.get('password'); }

  get role() { return this.employeeForm.get('role'); }
}
