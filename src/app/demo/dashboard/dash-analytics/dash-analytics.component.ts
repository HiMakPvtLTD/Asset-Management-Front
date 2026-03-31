// angular import
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

// project import
import { SharedModule } from 'src/app/theme/shared/shared.module';

import { AssetService } from 'src/app/services/assetService';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

import { AuthService } from 'src/app/services/auth.service';


@Component({
  selector: 'app-dash-analytics',
  standalone: true,
  imports: [CommonModule, SharedModule],
  templateUrl: './dash-analytics.component.html',
  styleUrls: ['./dash-analytics.component.scss']
})
export default class DashAnalyticsComponent implements OnInit{
  
  assetData: any[] = [];
  scrapData: any[] = [];
  alldashcount:any[]=[]
  assignAssetCountsByType: Record<string, number> = {};
  idleAssetCountsByType: Record<string, number> = {};
  scrapAssetCountsByType: Record<string, number> = {};
  totalAssetCountsByType: Record<string, number> = {};
  assignAssetCount: number = 0;
  idleAssetCount: number = 0;
  scrapAssetCount: number = 0;
  totalAssetCount: number = 0;
  assetTypes: string[] = ['Laptop', 'Keyboard', 'CPU', 'Monitor','Mouse','RAM','Battery','Pen Drive','OLD RAM','Laptop Adapter','Laptop Hard Drive','SWITCH',
    'UPS','Laptop Bags','WEBCAM','DEVICES','Graphic Card','C to HDMI convertor', 'Printer', 'Ethernet Cable', 'USB TO LAN CONVERTOR'
   ];

  constructor(private fb: FormBuilder,
    private assetService:AssetService, 
    private toastr:ToastrService, 
    private cdr: ChangeDetectorRef,
    private authService:AuthService) {
  }

  ngOnInit(): void {
    //this.getAllAssets();
    this.getDashboardCount()

  }

  getDashboardCount(){
    this.assetService.getDashboardCount().subscribe((data:any)=>{
      console.log(data)
      this.alldashcount=data
      this.assignAssetCount=this.alldashcount.map((item)=>item.assign).reduce((a,b)=>a+b,0)
      this.idleAssetCount =this.alldashcount.map((item)=>item.idle).reduce((a,b)=>a+b,0)
      this.scrapAssetCount =this.alldashcount.map((item)=>item.scrap).reduce((a,b)=>a+b,0)
      this.totalAssetCount =this.alldashcount.map((item)=>item.total).reduce((a,b)=>a+b,0)
    })
  }

  getAllAssets() {
    this.assetService.getAssets().subscribe((data: any) => {
      // Initialize counts and asset type lists
      this.assignAssetCountsByType = {};
      this.idleAssetCountsByType = {};
      this.scrapAssetCountsByType = {};
      this.totalAssetCountsByType = {};

      // Filter data and populate counts by type
      data.forEach((item: any) => {
        const type = item.type;
        
        // Initialize counts if they don't exist
        if (!this.assignAssetCountsByType[type]) {
          this.assignAssetCountsByType[type] = 0;
        }
        if (!this.idleAssetCountsByType[type]) {
          this.idleAssetCountsByType[type] = 0;
        }
        if (!this.scrapAssetCountsByType[type]) {
          this.scrapAssetCountsByType[type] = 0;
        }
        if (!this.totalAssetCountsByType[type]) {
          this.totalAssetCountsByType[type] = 0;
        }

        // Increment counts based on status
        if (item.status === 'Assign') {
          this.assignAssetCountsByType[type]++;
        } else if (item.status === 'Idle') {
          this.idleAssetCountsByType[type]++;
        } else if (item.status === 'Scrap') {
          this.scrapAssetCountsByType[type]++;
        }

        // Increment total count
        this.totalAssetCountsByType[type]++;
      });

      // Set total counts for all statuses
      this.assignAssetCount = Object.values(this.assignAssetCountsByType).reduce((a, b) => a + b, 0);
      this.idleAssetCount = Object.values(this.idleAssetCountsByType).reduce((a, b) => a + b, 0);
      this.scrapAssetCount = Object.values(this.scrapAssetCountsByType).reduce((a, b) => a + b, 0);
      this.totalAssetCount = data.length;

      // Optionally set filtered data if needed
      // this.assetData = data.filter(item => item.status === 'Assign' || item.status === 'Idle');
      // this.scrapData = data.filter(item => item.status === 'Scrap');
    });
  }


  getImageUrl(type: string): string {
    switch(type) {
      case 'Laptop':
        return 'assets/images/laptop.jpg';
      case 'Keyboard':
        return 'assets/images/keyboard.png';
      case 'Mouse':
        return 'assets/images/mouse.png';
      case 'Monitor':
        return 'assets/images/monitor.png';
      case 'CPU':
        return 'assets/images/cpu.jpg';
      case 'RAM':
        return 'assets/images/ram.jpg';
      case 'Battery':
        return 'assets/images/battery.jpg';
      case 'Pen Drive':
        return 'assets/images/pendrive.jpg';
      case 'OLD RAM':
        return 'assets/images/ram.jpg';
      case 'Laptop Adapter':
        return 'assets/images/laptop_adaptor.jpg';
      case 'Laptop Hard Drive':
        return 'assets/images/harddrive.jpg';
      case 'SWITCH':
        return 'assets/images/switch.jpg';
      case 'UPS':
        return 'assets/images/ups.jpg';
      case 'Laptop Bags':
        return 'assets/images/bag.jpg';
      case 'WEBCAM':
        return 'assets/images/webcam.jpg';
      case 'Graphic Card':
        return 'assets/images/graphiccard.jpg';
      case 'C to HDMI convertor':
        return 'assets/images/ctohdmi.jpg';
      case 'Printer':
        return 'assets/images/printer.jpg';
      case 'Ethernet Cable':
        return 'assets/images/ethernet.png';
      case 'USB TO LAN CONVERTOR':
         return 'assets/images/ctohdmi.jpg';
      default:
        return 'assets/images/default.jpg';
    }
  }
}
