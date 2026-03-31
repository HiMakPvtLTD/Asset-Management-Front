import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface NavigationItem {
    id: string;
    title: string;
    type: 'item' | 'collapse' | 'group';
    translate?: string;
    icon?: string;
    hidden?: boolean;
    url?: string;
    classes?: string;
    exactMatch?: boolean;
    external?: boolean;
    target?: boolean;
    breadcrumbs?: boolean;
    badge?: {
      title?: string;
      type?: string;
    };
    children?: NavigationItem[];
  }
  
@Injectable({
  providedIn: 'root'
})
export class NavigationService {

  private baseUrl =  environment.apiUrl + 'navigations'

  constructor(private http: HttpClient) { }

  // getNavigation(): Observable<NavigationItem[]> {
  //   return this.http.get<NavigationItem[]>(`${this.baseUrl}/navigation`);
  // }

  getNavigation(userid:number): Observable<NavigationItem[]> {
    return this.http.get<NavigationItem[]>(`${this.baseUrl}/navigation/${userid}`);
  }


  getRoleNavigation(): Observable<NavigationItem[]> {
    return this.http.get<NavigationItem[]>(`${this.baseUrl}/roleNav`);
  }
 
  getNavigationItems(): Observable<NavigationItem[]> {
    return this.http.get<NavigationItem[]>(this.baseUrl);
  }

  getRawNavigationItems(roleId, userId): Observable<NavigationItem[]> {
    return this.http.get<NavigationItem[]>(`${this.baseUrl}/rawNav/${roleId}/${userId}`);
  }

  createNavPages(pages: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/`, { pages:pages });
  }

  updateNavPages(id:any,pages: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/${id}`, { pages:pages });
  }

  deleteNavPage(id:any) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  getAllGroups(): Observable<NavigationItem[]> {
    return this.http.get<NavigationItem[]>(`${this.baseUrl}/groups`);
  }

  getMainMenus(): Observable<NavigationItem[]> {
    return this.http.get<NavigationItem[]>(`${this.baseUrl}/mainmenus`);
  }

  createGroup(groupData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/group`, groupData);
  }

  createMainMenu(mainMenuData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/mainmenu`, mainMenuData);
  }

  createSubMenu(subMenuData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/submenu`, subMenuData);
  }

  getNavigationByRole(roleId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/navigation/${roleId}`);
  }

}
