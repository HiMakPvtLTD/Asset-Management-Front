import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AssetService } from 'src/app/services/assetService';
import { AssignService } from 'src/app/services/assignService';
import { AuthService } from 'src/app/services/auth.service';
import { EmployeeService } from 'src/app/services/employeeService';
import { SharedModule } from 'src/app/theme/shared/shared.module';
declare var bootstrap: any; 
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TypeService } from 'src/app/services/typeService';
import AssetsComponent from "../assets/assets.component";
import XLSX from "xlsx-js-style";


interface AssignmentData {
  id?: number;
  emp_id: any;
  asset_id: any;
  assign_date: Date;
  assign_by: string;
  status: string;
  remark: any;
  update_by: string;
  updated_date: Date;
  device_ip?: string;
  device_mac?: string;
  wifi_ip?: string;
  wifi_mac?: string;
  returnDate?: Date;
}

@Component({
  selector: 'app-assign-asset',
  standalone: true,
  imports: [CommonModule, SharedModule, ReactiveFormsModule, AssetsComponent],
  templateUrl: './assign-asset.component.html',
  styleUrls: ['./assign-asset.component.scss']

})
export default class AssignAssetComponent implements OnInit{
  @ViewChild('updateModal', { static: true }) updateModal: ElementRef;
  searchTerm: string = '';
  assetForm: FormGroup;
  modalRef: NgbModalRef; 
  isTemporaryAssignment = false;
  assignForm: FormGroup;
  employeeData: any[] = [];
  assignAssetData:any=[];
  assetData: any[] = [];
  allAssetData: any[] = [];
  noassetsFlg:boolean=false

  filteredEmployeeOptions: any[] = [];
  filteredAssetOptions: any[] = [];
  employeeDropdownOpen: boolean = false;
  assetDropdownOpen: boolean = false;
  empId:any=null;
  empCode:any;
  empName:any;
  departmentName:any;
  assetId:any;
  isPopupOpen: boolean = false;
  currentItem: any = null;
  inputFocused: boolean = false;
  // username: string | null = null;
  selectedAssignment: any;
  displaymodal:boolean=false
  assignmentType: 'Permanent' | 'Temporary' = 'Permanent';
  storedUsername:any;
  searchQuery: string = '';
  typeData: any[] = [];

  searchForm: FormGroup;

  filteredAssets: any[] = [];
  foundAsset: any = null;
  searchResultsMessage: string = '';
  isCreatingAsset: boolean = false;

  constructor( private fb:FormBuilder,
    private employeeService:EmployeeService,
    private assetService:AssetService,
    private assignService:AssignService,
    private authService: AuthService,
    private toastr:ToastrService,
    private typeService:TypeService
    
  ){
    //const today = new Date().toISOString().split('T')[0];
    this.assignForm = this.fb.group({
      id:[''],
      selectedEmployee: ['', Validators.required],
      selectedAsset: [''],
      assignmentType:['Permanent'],
      emp_id:[''],
      asset_id:[''],
      device_ip:[''],
      device_mac:[''],
      wifi_ip:[''],
      wifi_mac:[''],
      remark:[''],
      returnDate: [this.getCurrentDate()], 
    });
  }

  ngOnInit(): void {
    // this.searchForm = this.fb.group({
    //   searchTerm: [''], 
    // });

    this.storedUsername = this.authService.getUsernameFromToken();
    
    this.assetForm = this.fb.group({
      username: new FormControl({ value: this.storedUsername, disabled: true }, Validators.required),
      type: ['', Validators.required],
      modalno: ['', Validators.required],
      itemserialno: ['', Validators.required],
      servicetypeno: [''],
      purchase_date: [''], 
      devicename: [''],
      remark: [''],
      status: ['']
    });
    this.assetForm.get('purchase_date').patchValue(this.formatDate(new Date().toLocaleString()));
   // console.log(this.searchQuery,'queruy')
    // if (this.searchQuery!=''){
    //   this.filterData()
    // }

    this.getEmployeeList();
    this.getAssetList();
    this.getAllTypes()
    // this.getAssignAssetData();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const timezoneOffset = date.getTimezoneOffset() * 60000;
    const localDate = new Date(date.getTime() - timezoneOffset);
    return localDate.toISOString().split('T')[0];
  }

  getCurrentDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getAssignAssetData(){
    this.assignService.getAll(this.empId).subscribe(data => {
      // this.assignAssetData = data
      this.assignAssetData = data.filter(item => item.status === 'Assign');
      this.noassetsFlg=this.assignAssetData.length==0?true:false
     // console.log(this.assignAssetData)
    })
  }

  getAllTypes(){
    this.typeService.getTypes().subscribe((data: any) => {
      this.typeData = data;
    });
  }

  getEmployeeList() {
    this.employeeService.getEmployees().subscribe((data: any[]) => {
     // console.log(data)
      this.employeeData = data;
      this.filteredEmployeeOptions = data;
      //console.log(this.filteredEmployeeOptions)
      if (this.empId!=null){
        const name=data.filter((item)=>item.id==this.empId)
        this.assignForm.patchValue({
          selectedEmployee:name[0].firstname,
          emp_id:name[0].id,
          returnDate: this.getCurrentDate()
        })
         // console.log(name)
      }
      
    });
  }

  getAssetList() {
    this.assetService.getAssets().subscribe((data: any[]) => {
      this.allAssetData = data;
     
      this.assetData = data;
      this.filteredAssetOptions = this.assetData.filter(asset => asset.status === 'Idle');

      this.filteredAssets = this.allAssetData;

      this.updateFilteredAssets();
    });
  }

  updateFilteredAssets(): void {
    if (this.searchTerm) {
      this.filteredAssets = this.allAssetData.filter(asset =>
        this.matchesSearchTerm(asset)
      );
    } else {
      this.filteredAssets = []; 
    }

    if (this.filteredAssets.length > 0) {
      this.searchResultsMessage = '';
      this.isCreatingAsset = false;
    } else if (this.searchTerm) {
      this.searchResultsMessage = 'No assets found. Please create a new asset.';
      this.isCreatingAsset = true;
    } else if (this.searchTerm == '') {
      this.isCreatingAsset = true;
    }
     else {
      this.searchResultsMessage = ''; 
      this.isCreatingAsset = false;
    }
  }

  matchesSearchTerm(asset: any): boolean {
    const term = (this.searchTerm || '').toLowerCase();
    return (
      (asset.devicename || '').toLowerCase().includes(term) ||
      (asset.modalno || '').toLowerCase().includes(term) ||
      (asset.itemserialno || '').toLowerCase().includes(term) ||
      (asset.servicetypeno || '').toLowerCase().includes(term)
    );
  }

  onSearchTermChange(): void {
    this.updateFilteredAssets();
  }

onAssignmentTypeChange(event: any,name:any) {
  const target = event.target.value
    // Assign the value to assignmentType
    this.assignmentType = target;
    this.assignForm.patchValue({assignmentType:target})
}

submitAssignment(text: any) {
 // console.log(this.assignForm.value,'tetttt')
  if (this.assignForm.valid) {
    const formValue = this.assignForm.value;
    // Create the base assignment data
    const assignmentData: AssignmentData = {
      emp_id: formValue.emp_id,
      asset_id: formValue.asset_id,
      assign_date: new Date(),
      assign_by: this.authService.getUsernameFromToken(),
      status: 'Assign',
      remark: formValue.remark,
      update_by: this.authService.getUsernameFromToken(),
      updated_date: new Date(),
      returnDate: null,

      // Initialize optional fields to prevent undefined issues
      device_ip: formValue.device_ip || '',
      device_mac: formValue.device_mac || '',
      wifi_ip: formValue.wifi_ip || '',
      wifi_mac: formValue.wifi_mac || ''
    };

    // Include assignmentDate only if assignmentType is 'Temporary'
    if (formValue.assignmentType == 'Temporary') {
      //console.log("Temporary Found")
      assignmentData.returnDate = formValue.returnDate;
      //assignmentData.returnDate = new Date()
    }
    else{
      assignmentData.returnDate = null;
    }

    if (formValue.id) {
      assignmentData.id = formValue.id;

      // Update existing assignment
      this.assignService.updateAssignAsset(assignmentData.id, assignmentData).subscribe(
        response => {
          this.assignForm.reset();
          this.getAssignAssetData();
          this.getAssetList();
          this.getEmployeeList();
          this.toastr.success('Assign updated successfully');
          
          const modalElement = document.getElementById('updateModal');
          const modalInstance = bootstrap.Modal.getInstance(modalElement); 
          modalInstance.hide();
        },
        error => {
          console.error('Error updating assignment:', error.error);
          this.toastr.warning(error.error.message);
        }
      );
    } else {
      // Create new assignment
      this.assignService.createAssign(assignmentData).subscribe(
        response => {
          this.assignForm.reset();
          this.getAssignAssetData();
          this.getAssetList();
          this.getEmployeeList();
          this.toastr.success('Asset assigned successfully');
        },
        error => {
          console.error('Error assigning asset:', error.error);
          this.toastr.warning(error.error.message);
        }
      );
    }
  } else {
    this.toastr.warning('Please fill out the form before submitting.');
  }
}

 openDeassignPopup(item: any): void {
    //console.log(item, "item")
    this.currentItem = item;
  }

  openUpdatePopup(item: any): void {
    this.displaymodal=true
  
    this.assignForm.patchValue({
      id: item.asmid,
      device_ip: item.asm_deviceip,
      device_mac: item.asm_devicemac,
      wifi_ip: item.asm_wifiip,
      wifi_mac: item.asm_wifimac,
      update_by: item.update_by,
      updated_date: item.updated_date,
      remark: item.asm_remark,
      returnDate: item.returnDate
    });

    this.currentItem = {
      id: item.asmid,
      devicename:item.devicename,
      type:item.type,
      device_ip: item.asm_deviceip,
      device_mac: item.asm_devicemac,
      wifi_ip: item.asm_wifiip,
      wifi_mac: item.asm_wifimac,
      assign_date: item.assign_date
    };
   // console.log('After patching:', this.currentItem);
  }
  
  confirmDeassign(): void {
    if (this.currentItem) {
      //console.log(this.currentItem,'current item')
      const value = { 
        asm_id:this.currentItem.asmid,
        asset_id: this.currentItem.id,  
        status: 'Idle' 
      };
      this.assignService.updateAssign(this.currentItem.id, value).subscribe(
        response => {
          this.getAssignAssetData();
          this.getAssetList();
          this.getEmployeeList();
          this.toastr.success('Asset Deassigned successfully');
         //console.log(response, 'response update');
          this.currentItem.status = 'Idle';
          
        },
        error => {
          console.error('Error updating status', error);
         
        }
      );
    }
  }

  onAssetSubmit(): void {
    if (this.assetForm.valid) {
      const formData = {
        ...this.assetForm.getRawValue(), 
        username: this.storedUsername
      };
        // Create new employee
        this.assetService.createAsset(formData).subscribe(
          response => {
            this.getAssetList();
           // console.log('Asset created:', response);
            this.toastr.success('Asset created successfully.');
            this.assetForm.reset();
            
          },
          error => {
            this.toastr.warning(error.error.message);
            console.error('Error creating asset:', error);
          }
        );
      
    }
  }

  onSearchEmployeeValue(event: any) {
    const value = event.target.value.toLowerCase();
    this.filteredEmployeeOptions = this.employeeData.filter(option =>
      option.firstname.toLowerCase().includes(value)
    );
    this.toggleEmployeeDropdown(this.filteredEmployeeOptions.length > 0);
  }

  onSearchAssetValue(event: any) {
    const value = event.target.value.toLowerCase().trim();
    
    if (value) {
        this.filteredAssetOptions = this.assetData.filter(option => {
            const typeMatches = option.type && option.type.toLowerCase().includes(value);
            const modalnoMatches = option.modalno && option.modalno.toLowerCase().includes(value);
            const itemserialnoMatches = option.itemserialno && option.itemserialno.toLowerCase().includes(value);
            const itemservicetagMatches = option.servicetypeno && option.servicetypeno.toLowerCase().includes(value);
            const statusMatches = option.status && option.status.toLowerCase() === 'idle';
            
            return (typeMatches || modalnoMatches || itemserialnoMatches || itemservicetagMatches) && statusMatches;
        });
    } else {
        this.filteredAssetOptions = [...this.assetData]; // Show all assets when the search input is empty
    }

    this.toggleAssetDropdown(this.filteredAssetOptions.length > 0);
}

onSelectAssetValue(option: any) {
    this.assetId = option.id;
    this.assignForm.controls['selectedAsset'].setValue(`${option.type} - ${option.itemserialno} - ${option.modalno } - ${option.servicetypeno}`);
    this.assignForm.controls['asset_id'].setValue(option.id);
    this.filteredAssetOptions = []
    // Hide the dropdown
    this.toggleAssetDropdown(false);
}

  onSelectEmployeeValue(option: any) {
   // console.log('Selected employee:', option);
    this.empId = option.id;
    this.empCode = option.emp_code;
    this.empName = option.firstname
    this.departmentName = option.department
    this.assignForm.controls['selectedEmployee'].setValue(option.firstname);
    this.assignForm.controls['emp_id'].setValue(option.id); 
    this.filteredEmployeeOptions = []
    this.toggleEmployeeDropdown(false);
    this.getAssignAssetData();
  
  }

  toggleEmployeeDropdown(open: boolean) {
    this.employeeDropdownOpen = open;
    this.inputFocused = true;
  }

  toggleAssetDropdown(open: boolean) {
    this.assetDropdownOpen = open;
  }

  downloadExcel = this.debounce(() => {
    // Define headers and corresponding keys from the API data
    const headers = [
        { header: 'Employee Name', key: 'emp_name' },
        { header: 'Asset Type', key: 'type' },
        { header: 'Brand Name', key: 'devicename' },
        { header: 'Modal No', key: 'modalno' },
        { header: 'Item Serial No', key: 'itemserialno' },
        { header: 'Service Tag No.', key: 'servicetypeno' },
        // { header: 'Purchase Date', key: 'purchase_date' },
        { header: 'Assign Date', key: 'assign_date' },
        { header: 'Assign Remark', key: 'asm_remark' },
        { header: 'Return Date(Temporary Assign)', key: 'returnDate' },
        { header: 'Asset-Assign By', key: 'assign_by' },
        { header: 'Asset-Remark', key: 'remark' },
        // { header: 'Status', key: 'status' },
      
       
        
    ];

    // Create a new workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet([], { skipHeader: true });

    // Header style with background color
    const headerStyle = {
        font: { bold: true },
        fill: { fgColor: { rgb: "c3d8e8" } }, // Header background color
        alignment: { horizontal: "center" }
    };

    // Data style for center alignment
    const dataStyle = {
        alignment: { horizontal: "center" }
    };

    // Add headers to the worksheet
    headers.forEach((header, index) => {
        const cellAddress = XLSX.utils.encode_cell({ c: index, r: 0 });
        ws[cellAddress] = { v: header.header, s: headerStyle };
    });

    // Filter and add data for selected columns
    const filteredData = this.assignAssetData.map(item => {
        const filteredItem = {};
        headers.forEach(header => {
            filteredItem[header.key] = item[header.key] != null ? item[header.key].toString() : '';
        });
        return filteredItem;
    });

    // Add data starting from the second row
    XLSX.utils.sheet_add_json(ws, filteredData, { origin: 'A2', skipHeader: true });

    // Auto-adjust column widths and apply data styles
    const colWidths = headers.map((header, index) => {
        const maxWidth = Math.max(
            header.header.length, // Length of header
            ...filteredData.map(item => item[header.key].length) // Length of data
        );

        // Set width based on the maximum length found
        ws['!cols'] = ws['!cols'] || [];
        ws['!cols'][index] = { wpx: Math.min(maxWidth * 10, 300) }; // Limit max width

        // Apply data style to each cell
        for (let row = 1; row <= filteredData.length; row++) {
            const cellAddress = XLSX.utils.encode_cell({ c: index, r: row });
            if (!ws[cellAddress]) continue;
            ws[cellAddress].s = dataStyle; // Apply data style to each cell
        }

        return { wpx: Math.min(maxWidth * 10, 300) }; // Return column width setting
    });

    // Append the worksheet to the workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

    // Generate the file name
    const now = new Date();
    const dateString = now.toISOString().split('T')[0];
    const fileName = `Assign_Asset_Data_${dateString}.xlsx`;

    // Write the file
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
  
  get username() { return this.assetForm.get('username') } 
  get type() { return this.assetForm.get('type') }
  get modalno() { return this.assetForm.get('modalno') }
  get itemserialno() {  return this.assetForm.get('itemserialno') }
  get servicetypeno() { return this.assetForm.get('servicetypeno') }
  get device_mak() { return this.assetForm.get('device_mak')  }
  get purchase_date() { return this.assetForm.get('purchase_date')  }
  get devicename() { return this.assetForm.get('devicename')  }
  get remark() { return this.assetForm.get('remark')  }
  get device_ip() { return this.assetForm.get('device_ip') }
  get status() { return this.assetForm.get('status') }

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: Event) {
    const target = event.target as HTMLElement;
    if ((!target.closest('.employee-dropdown') || !this.employeeDropdownOpen) && (!target.closest('.asset-dropdown') || !this.assetDropdownOpen)) {
      this.toggleEmployeeDropdown(false);
      this.toggleAssetDropdown(false);
    }
  }
}

