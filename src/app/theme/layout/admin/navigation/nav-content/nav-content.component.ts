import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
// import { NavigationItem, NavigationItems } from '../navigation';
import { Location, LocationStrategy } from '@angular/common';
import { environment } from 'src/environments/environment';
import { NavigationItem, NavigationService } from 'src/app/services/navigationService';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-nav-content',
  templateUrl: './nav-content.component.html',
  styleUrls: ['./nav-content.component.scss']
})
export class NavContentComponent implements OnInit {

  // version
  title = 'Demo application for version numbering';
  currentApplicationVersion = environment.appVersion;
  roleid:any
  userid:any
  // public pops
  navigations: NavigationItem[];
  wrapperWidth!: number;
  windowWidth: number;

  @Output() NavMobCollapse = new EventEmitter();
  // constructor
  constructor(
    private location: Location,
    private locationStrategy: LocationStrategy,
    private navigationService: NavigationService,
    private authService:AuthService
  ) {
    this.windowWidth = window.innerWidth;
   // this.navigations = NavigationItems;
   //localStorage.getItem('authToken');
   const data=this.authService.decodedToken()
   //console.log(data)
   this.roleid=data.role
   this.userid=data.id

  }

  // life cycle event
  ngOnInit() {
    if (this.windowWidth < 992) {
      document.querySelector('.pcoded-navbar')?.classList.add('menupos-static');
    }

    // this.navigationService.getNavigationItems().subscribe(
    //   (items: NavigationItem[]) => {
    //     this.navigations = items;
    //   },
    //   (error) => {
    //     console.error('Error fetching navigation items', error);
    //   }
    // );
    this.loadNavigation();
  }


  loadNavigation(): void {
    const roleId = localStorage.getItem('userRole');
  //  console.log(roleId)
    this.navigationService.getNavigation(Number(this.userid)).subscribe(
      data => {
        this.navigations = data;
        localStorage.getItem('userRole');
      },
      error => {
        console.error('Error fetching navigation:', error);
      }
    );
  }

  // public method
  navMob() {
    if (this.windowWidth < 992 && document.querySelector('app-navigation.pcoded-navbar')?.classList.contains('mob-open')) {
      this.NavMobCollapse.emit();
    }
  }

  fireOutClick() {
    let current_url = this.location.path();
    const baseHref = this.locationStrategy.getBaseHref();
    if (baseHref) {
      current_url = baseHref + this.location.path();
    }
    const link = "a.nav-link[ href='" + current_url + "' ]";
    const ele = document.querySelector(link);
    if (ele !== null && ele !== undefined) {
      const parent = ele.parentElement;
      const up_parent = parent?.parentElement?.parentElement;
      const last_parent = up_parent?.parentElement;
      if (parent?.classList.contains('pcoded-hasmenu')) {
        parent.classList.add('pcoded-trigger');
        parent.classList.add('active');
      } else if (up_parent?.classList.contains('pcoded-hasmenu')) {
        up_parent.classList.add('pcoded-trigger');
        up_parent.classList.add('active');
      } else if (last_parent?.classList.contains('pcoded-hasmenu')) {
        last_parent.classList.add('pcoded-trigger');
        last_parent.classList.add('active');
      }
    }
  }
}
