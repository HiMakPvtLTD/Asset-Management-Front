import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NavigationItem, NavigationService } from 'src/app/services/navigationService';
import { SharedModule } from 'src/app/theme/shared/shared.module';

@Component({
  selector: 'app-pages',
  standalone: true,
  imports: [SharedModule, CommonModule],
  templateUrl: './pages.component.html',
  styleUrls: ['./pages.component.scss']
})
export default class PagesComponent implements OnInit{
  
  navigationForm: FormGroup;
  mainMenus: any[] = [];
  groupdata:any=[]
  showTitleControl = false;
  showUrlIconControls = false;
  showMainMenuControl = false;
  showGroupControl=false

  constructor(private fb: FormBuilder, private navigationService: NavigationService) {
    this.navigationForm = this.fb.group({
      type: ['', Validators.required],
      title: [''],
      url: [''],
      icon: [''],
      mainMenuId: ['']
    });
  }

  ngOnInit(): void {
    this.loadMainMenus();
  }

  loadMainMenus(): void {
    this.navigationService.getMainMenus().subscribe(
      data => {
        this.mainMenus = data;
      },
      error => {
        console.error('Error fetching main menus:', error);
      }
    );
    this.navigationService.getAllGroups().subscribe((data)=>{
      this.groupdata=data
    })

    
  }
onchange(event){
  console.log(event.target.checked)
  
}
  onTypeChange(event:any): void {
    // const type = this.navigationForm.get('type')?.value;
    const type = event.target.value
    console.log(type)
    if (type === 'group'){
      this.showTitleControl = true;
      this.showGroupControl = false;
      this.showUrlIconControls = false
      this.showMainMenuControl = false
    } else if(type === 'item'){
      this.showTitleControl = true;
      this.showGroupControl = false;
      this.showUrlIconControls = true;
      this.showMainMenuControl = false
    } else if(type === 'submenu'){
      this.showGroupControl = false;
      this.showUrlIconControls = true;
      this.showTitleControl = true
      this.showMainMenuControl = true
     }

  }

  onSubmit(): void {
    if (this.navigationForm.invalid) {
      return;
    }

    const formData = this.navigationForm.value;

    if (formData.type === 'group') {
      this.createGroup(formData);
    } else if (formData.type === 'item') {
      this.createMainMenu(formData);
    } else if (formData.type === 'submenu') {
      this.createSubMenu(formData);
    }
  }

  createGroup(formData: any): void {
    const groupData = {
      title: formData.title,
      icon: 'icon-group'
    };
    this.navigationService.createGroup(groupData).subscribe(
      response => {
        console.log('Group created successfully:', response);
        this.navigationForm.reset();
      },
      error => {
        console.error('Error creating group:', error);
      }
    );
  }

  createMainMenu(formData: any): void {
    const mainMenuData = {
      title: formData.title,
      url: formData.url,
      icon: formData.icon,
      group_id: formData.mainMenuId
    };
    this.navigationService.createMainMenu(mainMenuData).subscribe(
      response => {
        console.log('Main menu item created successfully:', response);
        this.navigationForm.reset();
      },
      error => {
        console.error('Error creating main menu item:', error);
      }
    );
  }

  createSubMenu(formData: any): void {
    const submenuData = {
      title: formData.title,
      url: formData.url,
      icon: formData.icon,
      mainmenu_id: formData.mainMenuId
    };
    this.navigationService.createSubMenu(submenuData).subscribe(
      response => {
        console.log('Submenu item created successfully:', response);
        this.navigationForm.reset();
      },
      error => {
        console.error('Error creating submenu item:', error);
      }
    );
  }
}

//   pageForm!: FormGroup;
//   roles: any[] = [];
//   roleData:any;
//   roleId: string | null = null;
//   filteredData: string[] = [];
//   searchQuery: string = '';
//   sortColumn: string = ''; 
//   sortDirection: string = 'asc'; 
//   page = 1;
//   isgroup:boolean=false
//   isall:boolean=false
//   selectedType:string
//   groupData=[]
//   alldata=[]
//   pageSize = 10;
//   typeData: string[] = ['group', 'item', 'collapse'];
//   navPageData:any

  
//   constructor(private fb:FormBuilder,
//    // private roleService:RoleService, 
//     private toastr:ToastrService,
//     private navigationService: NavigationService
//   ){

//   }

//   ngOnInit(): void {
//     this.pageForm = this.fb.group({
//       title: ['', Validators.required],
//       type: ['group', Validators.required],
//       group:[''],
//       all:[''],
//       icon:[null],
//       url:[null]
//     });

//     this. getAllPages();
//   }

//   onPageChange(event: any) {
//     this.page = event;
//   }
//   onTypeChange(event:any){
//     this.selectedType=event.target.value
//     if(this.selectedType=='item'){
//       this.isall=true
//       this.isgroup=false
//     }
//     else if (this.selectedType=='collapse'){
//       this.isgroup=true
//       this.isall=false
//     }
//     else{
//       this.isall=false
//       this.isgroup=false
//     }
//   }


//   getAllPages(){
//     this.navigationService.getRawNavigationItems().subscribe((data:any) => {
//       console.log(data)
//       this.navPageData = data;
//       this.filteredData = [...this.navPageData]; 
//       this.alldata=data.filter((item)=>item.type!='item')
//       this.groupData=data.filter((item)=>item.type=='group')
//     })
//   }
  

//   // for sorting data
//   sortData(column: string) {
//     if (this.sortColumn === column) {
//       this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
//     } else {
//       this.sortDirection = 'asc';
//     }
//     this.sortColumn = column;

//     this.filteredData.sort((a, b) => {
//       const valueA = this.getValue(a, column);
//       const valueB = this.getValue(b, column);

//       let comparison = 0;
//       if (valueA > valueB) {
//         comparison = 1;
//       } else if (valueA < valueB) {
//         comparison = -1;
//       }

//       return this.sortDirection === 'asc' ? comparison : -comparison;
//     });
//   }

//   getValue(obj: any, column: string): any {
//     return column.split('.').reduce((o, i) => o[i], obj);
//   }

//   // for sort data arrow
//   getSortIcon(column: string): string {
//     if (this.sortColumn === column) {
//       return this.sortDirection === 'asc' ? '↑' : '↓';
//     }
//     return '';
//   }
  
//   filterData(): void {
//     if (!this.searchQuery.trim()) {
//       this.filteredData = [...this.navPageData];
//     } else {
//       this.filteredData = this.navPageData.filter((item:any) => {
//         return Object.values(item).some(value => {
//           if (value !== null && value !== undefined) {
//             return value.toString().toLowerCase().includes(this.searchQuery.toLowerCase());
//           }
//           return false;
//         });
//       });
//     }
//   }

//   onSubmit(): void {
//     if (this.pageForm.valid) {
//       if (this.roleId) {
//         // Update type
//         this.navigationService.updateNavPages(this.roleId, this.pageForm.value).subscribe(
//           response => {
//             this.toastr.success('Nav Page updated successfully.');
//             this.pageForm.reset();
//             this.getAllPages();
//           },
//           error => {
//             this.toastr.warning(error.error.message);
//             console.error('Error updating type:', error);
//           }
//         );
//       } else {
//         if(this.pageForm.value.type=='group'){
//           this.pageForm.value.parent_id=null
//         }
//         else if(this.pageForm.value.type=='collapse') {
//           this.pageForm.value.parent_id=this.pageForm.value.group

//         }
//         else if(this.pageForm.value.type=='item'){
//           this.pageForm.value.parent_id=this.pageForm.value.all
//         }
//         console.log(this.pageForm.value)
//         //Create new type
//         this.navigationService.createNavPages(this.pageForm.value).subscribe(
//           response => {
//             this.toastr.success('Nav Page created successfully.');
//             this.pageForm.reset();
//             this.getAllPages
//           },
//           error => {
//             this.toastr.warning(error.error.message);
//             console.error('Error creating type:', error);
//           }
//         );
       
//       }
//     }
//   }

//   updateRole(id:any,data: any,role:any): void {
//     if(role=="Add"){
//       this.roleId=id
//       this.patchpageForm(this.pageForm)
//     }else{
//       this.roleId=id
//       this.patchpageForm(data);
//     }
//     }

//     patchpageForm(data: any): void {
//       this.pageForm.patchValue({
//         title: data.role,
        
//       });
//   }

//   deleteNav(id:any) {
//     this.navigationService.deleteNavPage(id).subscribe(
//       response => {
//         this.toastr.success('Nav Page deleted successfully')
//         this.getAllPages();
//       },
//       error => {
//         console.error('Error deleting Type:', error);
//       }
//     );
//   }

//   get title() { return this.pageForm.get('title'); }
//   get type() { return this.pageForm.get('type'); }
//   get icon() { return this.pageForm.get('icon'); }
//   get url() { return this.pageForm.get('url'); }


// }
