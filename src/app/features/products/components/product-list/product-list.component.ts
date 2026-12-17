import { Component, input } from '@angular/core';
import { IProduct } from '../../../../core/models/product.model';
import { ProductActionsComponent } from '../product-actions/product-actions.component';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-product-list',
  imports: [
    ProductActionsComponent,
    DatePipe
  ],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss'
})
export class ProductListComponent {
  products = input<IProduct[]>([]);

  isValidImageUrl(value: string | null | undefined): value is string {
    if (!value) return false;

    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }

  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.hidden = true;
    image.nextElementSibling?.removeAttribute('hidden');
  }
}
