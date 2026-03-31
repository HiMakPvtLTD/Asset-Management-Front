import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private assetDataSubject = new Subject<any[]>();
  assetData$ = this.assetDataSubject.asObservable();

  sendAssetData(data: any[]) {
    this.assetDataSubject.next(data);
    console.log( this.assetDataSubject)
  }
}
