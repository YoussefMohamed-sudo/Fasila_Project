import { Component, AfterViewInit, ElementRef, ViewChild, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import QRCode from 'qrcode';

@Component({
  selector: 'qr-code',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="qr-container" [style.width.px]="size" [style.height.px]="size">
      <canvas #canvas></canvas>
      @if (showLogo) {
        <div class="qr-logo-overlay">
          <img src="assets/logo/logo.png" alt="Logo">
        </div>
      }
    </div>
  `,
  styles: [`
    .qr-container {
      position: relative;
      background: white;
      padding: 15px;
      border-radius: 20px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(255,255,255,0.2);
      backdrop-filter: blur(10px);
    }
    
    canvas {
      width: 100% !important;
      height: 100% !important;
    }

    .qr-logo-overlay {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 22%;
      height: 22%;
      background: white;
      border-radius: 12px;
      padding: 5px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 10px rgba(0,0,0,0.1);
    }

    .qr-logo-overlay img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  `]
})
export class QrCodeComponent implements AfterViewInit {
  @ViewChild('canvas') canvas!: ElementRef<HTMLCanvasElement>;
  
  @Input() value: string = 'https://www.transfernow.net/en/cld?utm_source=20260314U5imAfha&utm_medium=UembN7Te';
  @Input() size: number = 400;
  @Input() showLogo: boolean = true;

  ngAfterViewInit(): void {
    this.generateQR();
  }

  async generateQR() {
    try {
      await QRCode.toCanvas(this.canvas.nativeElement, this.value, {
        width: this.size,
        margin: 1,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'H' // High error correction for logo overlay
      });
    } catch (err) {
      console.error(err);
    }
  }
}
