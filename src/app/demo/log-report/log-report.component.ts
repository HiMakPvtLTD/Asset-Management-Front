import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AssignService } from 'src/app/services/assignService';
import { SharedModule } from 'src/app/theme/shared/shared.module';
// import * as XLSX from 'xlsx';
import XLSX from "xlsx-js-style";

import { saveAs } from 'file-saver';

@Component({
  selector: 'app-log-report',
  standalone: true,
  imports: [CommonModule, SharedModule],
  templateUrl: './log-report.component.html',
  styleUrls: ['./log-report.component.scss']
})
export default class LogReportComponent implements OnInit {
  paginatedFilteredData: any[] = [];

  logData: any[] = []; 
  searchQuery: string = '';
  sortColumn: string = ''; 
  sortDirection: string = 'asc'; 
  filteredData: any[] = [];

  page = 1;
  pageSize = 10;

  constructor(private logDataService:AssignService){}

  ngOnInit(): void {
    this.getAllLogsReport()
  }

  getAllLogsReport(): void {
    this.logDataService.getAllLogsReport().subscribe({
      next: (data: any) => { 
        this.logData = data;
        this.filteredData = [...this.logData];
        this.sliceTableData(this.page);
        //console.log(this.filteredData);
      },
      error: (err) => {
        console.error('Error fetching logs:', err);
      }
    });
  }

  onPageChange(event: any) {
    this.page = event;
  }

  // downloadExcel(): void {
   
  //   const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.logData);

  //   // Create a workbook and add the worksheet to it
  //   const workbook: XLSX.WorkBook = {
  //     Sheets: { 'data': worksheet },
  //     SheetNames: ['data']
  //   };

  //   // Convert the workbook to a binary array
  //   const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

  //   // Save the Excel file
  //   this.saveAsExcelFile(excelBuffer, 'logs_data');
  // }

  // private saveAsExcelFile(buffer: any, fileName: string): void {
  //   const data: Blob = new Blob([buffer], { type: 'application/octet-stream' });
  //   saveAs(data, `${fileName}_${new Date().getTime()}.xlsx`);
  // }

  downloadExcel = this.debounce(() => {
    let Heading = [['Employee Name', 'Asset ID', 'Assign Date', 'Remark', 'Return Date', 'Department', 'Assign By', 'Deassign Date',
                    'Status', 'Type', 'Modal No', 'Item Serial No', 'Service Tag No.']];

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
    XLSX.utils.sheet_add_json(ws, this.logData, { origin: 'A4', skipHeader: true });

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

    this.logData.forEach(item => {
        Object.values(item).forEach((value, index) => {
            const cellValue = value != null ? value.toString() : '';
            colWidths[index] = Math.max(cellValue.length, colWidths[index]);

            // Set the cell value and style
            const cellAddress = XLSX.utils.encode_cell({ c: index, r: this.logData.indexOf(item) + 1 });
            ws[cellAddress] = { v: cellValue, s: dataStyle };
        });
    });

    // Set the column widths in the worksheet
    ws['!cols'] = colWidths.map(width => ({ wpx: width * 10 }));

    // Append the worksheet to the workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

    const now = new Date();
    const dateString = now.toISOString().split('T')[0]; // Format: YYYY-MM-DD
    const fileName = `Log_Report_${dateString}.xlsx`;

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
  
      this.filteredData = filter(this.logData);
  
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
