import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterTestingHarness } from '@angular/router/testing';
import { cond } from 'lodash';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from 'src/app/services/auth.service';
import { NavigationService } from 'src/app/services/navigationService';
import { RoleService } from 'src/app/services/roleService';
import { SharedModule } from 'src/app/theme/shared/shared.module';


interface RoleDataItem {
  id: number;
  role: string;
  
}
@Component({
  selector: 'app-role-master',
  standalone: true,
  imports:[CommonModule, SharedModule],
  templateUrl: './role-master.component.html',
  styleUrls: ['./role-master.component.scss']
})
export default class RoleMasterComponent {
  roleForm!: FormGroup;
  roles: any[] = [];
  rawNav:any=[]
  roleData:any;
  roleId: string | null = null;
  filteredData: RoleDataItem[] = [];
  searchQuery: string = '';
  sortColumn: string = ''; 
  sortDirection: string = 'asc'; 
  page = 1;
  pageSize = 10;
 // navData:any;
  selectedItems: any[] = [];
  navData: any[] = [];
  constructor(private fb:FormBuilder,
    private roleService:RoleService, 
    private toastr:ToastrService,
    private navigationService:NavigationService,
    private authService:AuthService
  ){

  }

  ngOnInit(): void {
    this.roleForm = this.fb.group({
      role: ['', Validators.required],
      //navigationData:[]
    });

    this. getAllRoles();
    this.getAllNavigations();
   
  }

  onPageChange(event: any) {
    this.page = event;
  }
  
  getAllNavigations(){
    this.navigationService.getRoleNavigation().subscribe((data) => {
      this.navData = data;
     //console.log(this.navData,'nav')
    })
  }

  getAllRoles(){
    this.roleService.getAllRoles().subscribe((data:any) => {
      this.roleData = data;
      this.filteredData = [...this.roleData]; 
     // console.log(data)
    })
  }
  
  getRoleNav(id){
    const userid=this.authService.getUserIdFromToken()
    this.getAllNavigations();
    this.navigationService.getRawNavigationItems(id,userid).subscribe((data)=>{
      this.rawNav=data
      const normalData=this.navData
     // console.log(this.navData)
      const text=[]
      normalData.map((item,index)=>{
          const exist=this.rawNav.filter((items)=>items.mainmenu_id==item.mainmenu_id)
          if(exist.length>0){
              //console.log(exist,"existData")
              if (exist.length<=1){
                if(exist[0].submenu_id!=null){
                  item.children[0].map((i)=>{
                    if(i.submenu_id==exist[0].submenu_id){
                      i.checked=exist[0].status==undefined?false:exist[0].status
                    }
                  })
                }
                  normalData[index].checked=exist[0].status!=undefined?exist[0].status:false
              }
              else{
                const child=item.children[0]
                exist.map((filter,fildex)=>{
                  const checkChild=child.filter((items)=>items.submenu_id==filter.submenu_id)
                  if(checkChild.length>0){
                    //console.log(checkChild,"child")
                    if(filter.status==true){
                      //console.log("status",filter)
                      normalData[index].checked=filter.status==undefined?false:filter.status
                    }
                    child[fildex].checked=filter.status!=undefined?filter.status:false
                  }
                })
                normalData[index].children[0]=child
              }
          }
      })
     // console.log(normalData)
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

    this.filteredData.sort((a, b) => {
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
    if (!this.searchQuery.trim()) {
      this.filteredData = [...this.roleData];
    } else {
      this.filteredData = this.roleData.filter((item:any) => {
        return Object.values(item).some(value => {
          if (value !== null && value !== undefined) {
            return value.toString().toLowerCase().includes(this.searchQuery.toLowerCase());
          }
          return false;
        });
      });
    }
  }

onSubmit(): void {
  if (this.roleForm.valid) {
    const navigationData = this.prepareNavigationData();
    const userIDString = this.authService.getUserIdFromToken();

    if (!userIDString) {
      this.toastr.warning('User ID not found in local storage.');
      console.error('UserIDFromSQL is not found in local storage.');
      return;
    }

    const userID = Number(userIDString);


    if (isNaN(userID)) {
      this.toastr.warning('Invalid User ID retrieved from local storage.');
      console.error('UserIDFromSQL is not a valid number.');
      return;
    }

    if (this.roleId) {
      // Update role
      this.roleService.updateRole(this.roleId, this.roleForm.value).subscribe(
        response => {
          // Update role navigation
          this.roleService.updateRoleNavigation(Number(this.roleId), userID, navigationData).subscribe(
            navResponse => {
              this.toastr.success('Role and navigation updated successfully.');
              this.roleForm.reset();
              this.getAllRoles();
            },
            navError => {
              this.toastr.warning(navError.error.message);
              console.error('Error updating navigation:', navError);
            }
          );
        },
        error => {
          this.toastr.warning(error.error.message);
          console.error('Error updating role:', error);
        }
      );
    } else {
      // Create new role
      this.roleService.createRole(this.roleForm.value).subscribe(
        response => {
          const newRoleId = response.role; 
          console.log(response, 'response')
          this.roleId = newRoleId;
          // Create role navigation
          this.roleService.updateRoleNavigation(Number(newRoleId), userID, navigationData).subscribe(
            navResponse => {
              this.toastr.success('Role created and navigation set successfully.');
              this.roleForm.reset();
              this.getAllRoles();
            },
            navError => {
              this.toastr.warning(navError.error.message);
              console.error('Error creating navigation:', navError);
            }
          );
        },
        error => {
          this.toastr.warning(error.error.message);
          console.error('Error creating role:', error);
        }
      );
    }
  }
}

onSelect(event: Event, item: any) {
  const checkbox = event.target as HTMLInputElement;
  item.checked = checkbox.checked; 
  //console.log( checkbox.checked,'test')
  if (item.children && item.children.length) {
    item.children.forEach(childGroup => {
      childGroup.forEach(child => {
        child.checked = checkbox.checked;
      });
    });
  }
}

prepareNavigationData(): any[] {
  return this.navData.map(item => ({
    mainmenu_id: item.mainmenu_id,
    checked: item.checked,
    children: item.children ? item.children.flat().map(child => ({
      submenu_id: child.submenu_id,
      checked: child.checked
    })) : []
  }));
}

  
  updateRole(id:any,data: any,role:any): void {
    if(role=="Add"){
      this.roleId = null;
      this.patchRoleForm(this.roleForm)
      this.getAllNavigations()
    }else{
      this.roleId=id
      this.patchRoleForm(data);
      this.getRoleNav(id)
    }
  }

    patchRoleForm(data: any): void {
      this.roleForm.patchValue({
        role: data.role,
      });
  }

  deleteRole(id:any) {
    this.roleService.deleteRole(id).subscribe(
      response => {
        this.toastr.success('Role deleted successfully')
        this.getAllRoles();
      },
      error => {
        console.error('Error deleting Type:', error);
      }
    );
  }

  get role() { return this.roleForm.get('role'); }
 
}
