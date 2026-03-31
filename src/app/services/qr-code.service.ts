// qr-code.service.ts
import { Injectable } from '@angular/core';
import * as QRCode from 'qrcode';

@Injectable({
  providedIn: 'root'
})
export class QRCodeService {

  generateQRCode(data: string,width: number = 300, height: number = 300): Promise<string> {
    return QRCode.toDataURL(data, { width, height });
  }
  
}
