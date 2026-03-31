import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AssignService } from 'src/app/services/assignService';
import { SharedModule } from 'src/app/theme/shared/shared.module';
// import * as XLSX from 'xlsx';
import XLSX from "xlsx-js-style";

import { NgxSpinnerService } from "ngx-spinner";

interface AssignAssetItem {
  id: number;
  firstname: string;
  department: string;
  emp_code: string;
  device_ip:string;
  device_mac:string;
  wifi_ip:string;
  wifi_mac:string;
  type:string;
  itemserialno:string;
  modalno:string;
  assign_by:string;
  assign_date:string;
}

@Component({
  standalone: true,
  imports: [CommonModule, SharedModule],
  selector: 'app-assign-reports',
  templateUrl: './assign-reports.component.html',
  styleUrls: ['./assign-reports.component.scss']
})
export default class AssignReportsComponent implements OnInit{
  paginatedFilteredData: any[] = [];
  isSpinnerVisible: boolean = false;
  assignDetails:any;
  searchQuery: string = '';
  sortColumn: string = ''; 
  sortDirection: string = 'asc'; 
  filteredData: AssignAssetItem[] = [];

  page = 1;
  pageSize = 10;

  constructor(private assignService:AssignService, private spinner: NgxSpinnerService){}

  ngOnInit(): void {
    this.getAllAssignAsset();
  }

  getAllAssignAsset(){
    this.isSpinnerVisible = true;
    this.assignService.getAllAssignAssets().subscribe((data) => {
      this.assignDetails = data;
      this.filteredData = [...this.assignDetails];
      console.log(this.filteredData,'filteredData')
      this.isSpinnerVisible = false;
      //console.log(this.assignDetails,'data')
      this.sliceTableData(this.page);
    })
  }

  onPageChange(event: any) {
    this.page = event;
  }

  // downloadExcel(): void {
  //   // Create a worksheet from your data
  //   const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.assignDetails);

  //   // Create a workbook and add the worksheet to it
  //   const workbook: XLSX.WorkBook = {
  //     Sheets: { 'data': worksheet },
  //     SheetNames: ['data']
  //   };

  //   // Convert the workbook to a binary array
  //   const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

  //   // Save the Excel file
  //   this.saveAsExcelFile(excelBuffer, 'assign_asset_data');
  // }
  // private saveAsExcelFile(buffer: any, fileName: string): void {
  //   const data: Blob = new Blob([buffer], { type: 'application/octet-stream' });
  //   saveAs(data, `${fileName}_${new Date().getTime()}.xlsx`);
  // }

//   downloadExcel = this.debounce(() => {
//     let Heading = [['Employee Name', 'Asset ID', 'Employee Code', 'Assign Date', 'Status', 'Service Tag No.', 'Department', 'Assign By',
//                     'Device IP', 'Device Mac', 'Wifi IP', 'Wifi Mac', 'Type', 'Modal No', 'Item Serial No']];

//     // Create a new workbook
//     const wb = XLSX.utils.book_new();
    
//     // Create a worksheet
//     const ws = XLSX.utils.json_to_sheet([], { skipHeader: true });

//     // Style for the header
//     const headerStyle = {
//         font: { bold: true },
//         fill: { fgColor: { rgb: "c3d8e8" } }, // Header background
//         alignment: { horizontal: "center" }
//     };

//     // Add header with styles
//     Heading[0].forEach((title, index) => {
//         const cellAddress = XLSX.utils.encode_cell({ c: index, r: 0 });
//         ws[cellAddress] = { v: title, s: headerStyle };
//     });

//     // Add data starting from the second row
//     XLSX.utils.sheet_add_json(ws, this.assignDetails, { origin: 'A2', skipHeader: true });

//     // Style for data cells (center alignment)
//     const dataStyle = {
//         alignment: { horizontal: "center" }
//     };

//     // Auto-adjust column widths and apply styles to data cells
//     const columnCount = Heading[0].length;
//     const colWidths = new Array(columnCount).fill(0);

//     Heading[0].forEach((title, index) => {
//         colWidths[index] = Math.max(title.length, colWidths[index]);
//     });

//     this.assignDetails.forEach(item => {
//         Object.values(item).forEach((value, index) => {
//             // Check if value is null or undefined, and set to empty string if so
//             const cellValue = value != null ? value.toString() : '';
//             colWidths[index] = Math.max(cellValue.length, colWidths[index]);

//             // Set the cell value and style
//             const cellAddress = XLSX.utils.encode_cell({ c: index, r: this.assignDetails.indexOf(item) + 1 });
//             ws[cellAddress] = { v: cellValue, s: dataStyle };
//         });
//     });

//     // Set the column widths in the worksheet
//     ws['!cols'] = colWidths.map(width => ({ wpx: width * 10 })); // Adjust multiplier for desired width

//     // Append the worksheet to the workbook
//     XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

//     const now = new Date();
//     const dateString = now.toISOString().split('T')[0]; // Format: YYYY-MM-DD
//     const fileName = `Assign_Asset_Data_${dateString}.xlsx`;

//     // Write the file
//     XLSX.writeFile(wb, fileName);
// }, 200);

  downloadExcel = this.debounce(() => {
    // Define headers and corresponding keys from the API data
    const headers = [
        { header: 'Employee Name', key: 'firstname' },
        { header: 'Employee Code', key: 'emp_code' },
        { header: 'Department', key: 'department' },
        { header: 'Asset Type', key: 'type' },
        { header: 'Modal No', key: 'modalno' },
        { header: 'Asset Brand', key: 'devicename' },
        { header: 'Asset Serial No', key: 'itemserialno' },
        { header: 'Asset Service Tag No.', key: 'servicetypeno' },
        // { header: 'Purchase Date', key: 'purchase_date' },
        { header: 'Assign Date', key: 'assign_date' },
        { header: 'Assign Remark', key: 'remark' },
        { header: 'Asset-Assign By', key: 'assign_by' },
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
    const filteredData = this.assignDetails.map(item => {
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
  
      this.filteredData = filter(this.assignDetails);
  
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
    
}
