import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

// project import
import { SharedModule } from 'src/app/theme/shared/shared.module';

import { AssetService } from 'src/app/services/assetService';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { EmployeeService } from 'src/app/services/employeeService';
import { TypeService } from 'src/app/services/typeService';
// import * as XLSX from 'xlsx';
import XLSX from "xlsx-js-style";

import * as FileSaver from 'file-saver';
import { AuthService } from 'src/app/services/auth.service';


interface Asset {
  id: number;
  username: string;
  devicename:string
  type: string;
  modalno: string;
  itemserialno: string;
  servicetypeno: string;
  // device_ip: string;
  // device_mak: string;
  purchase_date: string;
  remark: string;
  status: string;
  isDisabled:boolean;
}


@Component({
  selector: 'app-assets',
  standalone: true,
  imports: [CommonModule, SharedModule],
  templateUrl: './assets.component.html',
  styleUrls: ['./assets.component.scss']
})
export default class AssetsComponent implements OnInit{
  @ViewChild('table1', { static: false }) table1: ElementRef;
  @ViewChild('table2', { static: false }) table2: ElementRef;

  statusText = ''; 

  page = 1;
  page2 = 1;
  pageSize = 10;

  // assets:any;
  //  filteredData:any = [];
  assets:any;

  scrapassets:any
  assetForm: FormGroup;
  // filteredData: Asset[] = [];
  // filteredScrapData: Asset[] = [];
  filteredData: any[] = [];
  filteredScrapData: any[] = [];
  paginatedFilteredData: any[] = [];
  paginatedFilteredScrapData: any[] = [];

  searchQuery: string = '';
  assetData:any;
  scrapData:any
 typeData:any[] = [];
  employeeCode: any[] = [];
  assetId: string | null = null;
  sortColumn: string = ''; 
  sortDirection: string = 'asc'; 
  assetToScrap: any;
  assetIdToScrap: any;
  activeTabId = 1;
  storedUsername:any;

  constructor(private fb: FormBuilder,
    private assetService:AssetService, 
    private typeService:TypeService,
    private toastr:ToastrService, 
    private employeeService:EmployeeService,
    private cdr: ChangeDetectorRef,
    private authService:AuthService) {
  }

  ngOnInit(): void {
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
    if (this.searchQuery!=''){
      this.filterData()

    }
    this.getAllAssets();
    this.getAllTypes();
    this.getAllEmployeeCode();
  }

  onPageChange(event: any) {
    this.page = event;
  }

  getAllAssets(){
    this.assetService.getAssets().subscribe((data:any) => {
      data.map((item,index)=>{
        data[index].isDisabled=item.status=='Assign'?true:false
      })
      this.assetData = data;
      this.assetData = data.filter(item => item.status === 'Assign' || item.status === 'Idle');
      this.scrapData = data.filter(item => item.status === 'Scrap');

      this.filteredData = [...this.assetData]; 
      this.filteredScrapData = [...this.scrapData]; 
     // console.log(this.filteredScrapData,'scrap data')
      this.sliceTableData(this.page);
      this.sliceTableData1(this.page);
    })
  }

  getAllTypes(){
    this.typeService.getTypes().subscribe((data: any) => {
      this.typeData = data;
    });
  }

  getAllEmployeeCode(){
    this.employeeService.getEmployees().subscribe((data:any) => {
      this.employeeCode = data;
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
  
    let dataToSort;
  
    // Check the active tab to determine which data to sort
    if (this.activeTabId === 1) {
      dataToSort = this.filteredData;
      this.sliceTableData(this.page);
    } else if (this.activeTabId === 2) {
      dataToSort = this.filteredScrapData;
      this.sliceTableData1(this.page);
    }
  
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
  
    // Reassign sorted data and call the appropriate slicing function
    if (this.activeTabId === 1) {
      this.filteredData = [...dataToSort];
      this.sliceTableData(this.page);
    } else if (this.activeTabId === 2) {
      this.filteredScrapData = [...dataToSort];
      this.sliceTableData1(this.page);
    }
  }
  
  // Helper function to get the value of a property by its name
  getValue(object: any, key: string): any {
    return key.split('.').reduce((o, k) => (o || {})[k], object);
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

    this.filteredData = filter(this.assetData);
    this.filteredScrapData = filter(this.scrapData);

    // Reset pagination to the first page after filtering
    this.page = 1;
    this.page2 = 1;

    // Slice the data to show the first page
    this.sliceTableData(this.page);
    this.sliceTableData1(this.page2);
}

handlePageChange(page: number) {
    this.page = page;
    this.sliceTableData(this.page);
}

handlePageChange1(page: number) {
    this.page2 = page;
    this.sliceTableData1(this.page2);
}

private sliceTableData(page: number) {
    this.paginatedFilteredData = this.filteredData.slice((page - 1) * this.pageSize, page * this.pageSize);
}

private sliceTableData1(page: number) {
    this.paginatedFilteredScrapData = this.filteredScrapData.slice((page - 1) * this.pageSize, page * this.pageSize);
}


  //update or create asset
  onSubmit(): void {
    if (this.assetForm.valid) {
      const formData = {
        ...this.assetForm.getRawValue(), 
        username: this.storedUsername
      };

      if (this.assetId) {
        this.assetService.updateAsset(this.assetId, formData).subscribe(
          response => {
            this.toastr.success('Asset updated successfully.');
            this.assetForm.reset();
            this.getAllAssets();
           
            if(this.searchQuery!=''){
              this.filterData();
            }
           
          },
          error => {
            this.toastr.warning(error.error.message);
            console.error('Error updating asset:', error);
          }
        );
      } else {
        // Create new employee
        this.assetService.createAsset(formData).subscribe(
          response => {
           // console.log('Asset created:', response);
            this.toastr.success('Asset created successfully.');
            this.assetForm.reset();
            this.getAllAssets();
          },
          error => {
            this.toastr.warning(error.error.message);
            console.error('Error creating asset:', error);
          }
        );
      }
    }
  }

  // downloadExcel(): void {
  //   let dataToExport;
  
  //   if (this.activeTabId === 1) {
  //     dataToExport = this.filteredData;
  //   } else if (this.activeTabId === 2) {
  //     dataToExport = this.filteredScrapData;
  //   }
  
  //   const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataToExport);
  
  //   const workbook: XLSX.WorkBook = {
  //     Sheets: { 'data': worksheet },
  //     SheetNames: ['data']
  //   };
  
  //   const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  
  //   this.saveAsExcelFile(excelBuffer, 'assets_data');
  // }
  
  // private saveAsExcelFile(buffer: any, fileName: string): void {
  //   const data: Blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
  //   FileSaver.saveAs(data, fileName + '.xlsx');
  // }
  
  downloadExcel= this.debounce(() =>  {
    let dataToExport;
  
      if (this.activeTabId === 1) {
        dataToExport = this.filteredData;
      } else if (this.activeTabId === 2) {
        dataToExport = this.filteredScrapData;
      }
  
    
    let Heading = [['ID', 'UserName', 'Type', 'Modal No.', 'Item Serial No.', 'Service Tag No.', 'Purchase Date', 'Remark',
                    'Status', 'DeviceName']];

    // Create a new workbook
    const wb = XLSX.utils.book_new();
    
    // Create a worksheet
    const ws = XLSX.utils.json_to_sheet([], { skipHeader: true });

    // Style for the header
    const headerStyle = {
        font: { bold: true },
        fill: { fgColor: { rgb: "c3d8e8" } }, // Header background
        alignment: { horizontal: "center" }
    };

    // Add header with styles
    Heading[0].forEach((title, index) => {
        const cellAddress = XLSX.utils.encode_cell({ c: index, r: 0 });
        ws[cellAddress] = { v: title, s: headerStyle };
    });

    // Add data starting from the second row
    XLSX.utils.sheet_add_json(ws, dataToExport, { origin: 'A2', skipHeader: true });

    // Style for data cells (center alignment)
    const dataStyle = {
        alignment: { horizontal: "center" }
    };

    // Auto-adjust column widths and apply styles to data cells
    const columnCount = Heading[0].length;
    const colWidths = new Array(columnCount).fill(0);

    Heading[0].forEach((title, index) => {
        colWidths[index] = Math.max(title.length, colWidths[index]);
    });

    dataToExport.forEach(item => {
        Object.values(item).forEach((value, index) => {
            // Check if value is null or undefined, and set to empty string if so
            const cellValue = value != null ? value.toString() : '';
            colWidths[index] = Math.max(cellValue.length, colWidths[index]);

            // Set the cell value and style
            const cellAddress = XLSX.utils.encode_cell({ c: index, r: dataToExport.indexOf(item) + 1 });
            ws[cellAddress] = { v: cellValue, s: dataStyle };
        });
    });

    // Set the column widths in the worksheet
    ws['!cols'] = colWidths.map(width => ({ wpx: width * 10 })); 
    // Append the worksheet to the workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

    const now = new Date();
    const dateString = now.toISOString().split('T')[0]; // Format: YYYY-MM-DD
    const fileName = `Asset_Data_${dateString}.xlsx`;

    // Write the file
    XLSX.writeFile(wb, fileName);
},200);
debounce(func, wait) {
  let timeout;
  return function(...args) {
      const context = this;
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(context, args), wait);
  };
}

  openConfirmationModal(assetId: any, asset: any) {
    this.assetIdToScrap = assetId;
    this.assetToScrap = asset;
   // console.log(asset,'asset')
  }

  confirmScrap() {
    // console.log(this.assetIdToScrap, this.assetToScrap,'testt')
    this.updateAssetScarp(this.assetIdToScrap, this.assetToScrap)
  }

  updateAssetScarp(id:any, asset:any){
    this.patchAssetForm(asset);
    this.assetForm.value.status = 'Scrap'
     this.assetForm.value.username = asset.username
    // this.assetForm.value.devicename = asset.devicename
    this.assetService.updateAsset(id, this.assetForm.value).subscribe(
      response => {
        this.toastr.success('Asset updated successfully.');
        this.assetForm.reset();
        this.getAllAssets();
      },
      error => {
        this.toastr.warning(error.error.message);
        console.error('Error updating asset:', error);
      })
  }

  updateAsset(id:any,data: any,type:any): void {
    if(type=="Add"){
      this.assetId=id
      this.patchAssetForm(this.assetForm.value)
      this.statusText = "Create"; 
    }else{
      this.assetId=id
      this.patchAssetForm(data);
      this.statusText = "Update"; 
    }
    }

    patchAssetForm(data: any): void {
      const purchasedate = data.purchase_date ? this.formatDate(data.purchase_date) : null;
      // const assignDate = data.assign_date ? this.formatDate(data.assign_date) : null;
      this.assetForm.patchValue({
        username: data.username,
        type: data.type_id,
        modalno: data.modalno,
        itemserialno: data.itemserialno,
        servicetypeno: data.servicetypeno,
        // device_mak: data.device_mak,
        purchase_date: purchasedate,
        devicename: data.devicename,
        remark: data.remark,
        // device_ip: data.device_ip,
        status: data.status
      });
      this.cdr.detectChanges();
  }
  
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const timezoneOffset = date.getTimezoneOffset() * 60000;
    const localDate = new Date(date.getTime() - timezoneOffset);
    return localDate.toISOString().split('T')[0];
  }

  // for delete asset record
  deleteAsset(id:any) {
    this.assetService.deleteAsset(id).subscribe(
      response => {
       // console.log('Asset deleted:', response);
        this.toastr.success('Asset deleted successfully')

        this.getAllAssets();
      },
      error => {
        console.error('Error deleting asset:', error);
      }
    );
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
  
}
