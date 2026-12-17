import { TestBed } from '@angular/core/testing';

import { IProduct } from '../models/product.model';
import { ProductDataService } from './product-data.service';

describe('ProductDataService', () => {
  let service: ProductDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should expose empty initial state', () => {
    expect(service.productToEdit()).toBeNull();
    expect(service.productWasDeleted()).toBe(false);
  });

  it('should set and expose the product to edit', () => {
    const product: IProduct = {
      id: '1',
      name: 'Product 1',
      description: 'Product description',
      logo: 'logo.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    };

    service.setProductToEdit(product);

    expect(service.productToEdit()).toBe(product);
  });

  it('should clear the product to edit', () => {
    const product: IProduct = {
      id: '1',
      name: 'Product 1',
      description: 'Product description',
      logo: 'logo.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    };
    service.setProductToEdit(product);

    service.clearProductToEdit();

    expect(service.productToEdit()).toBeNull();
  });

  it('should set and expose whether a product was deleted', () => {
    service.setProductWasDeleted(true);
    expect(service.productWasDeleted()).toBe(true);

    service.setProductWasDeleted(false);
    expect(service.productWasDeleted()).toBe(false);
  });

  it('should clear all state', () => {
    const product: IProduct = {
      id: '1',
      name: 'Product 1',
      description: 'Product description',
      logo: 'logo.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    };
    service.setProductToEdit(product);
    service.setProductWasDeleted(true);

    service.clear();

    expect(service.productToEdit()).toBeNull();
    expect(service.productWasDeleted()).toBe(false);
  });
});
