import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ProductService } from './product.service';
import { IProduct, IProductUpdate } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;
  const apiUrl = '/api/bp/products';
  const product: IProduct = {
    id: '1',
    name: 'Product 1',
    description: 'Product description',
    logo: 'logo.png',
    date_release: '2024-01-01',
    date_revision: '2025-01-01'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get products', () => {
    const response = { data: [product] };

    service.getProducts().subscribe(result => expect(result).toEqual(response));

    const request = httpMock.expectOne(apiUrl);
    expect(request.request.method).toBe('GET');
    request.flush(response);
  });

  it('should propagate errors when getting products', () => {
    const error = { message: 'Request failed' };

    service.getProducts().subscribe({
      error: result => expect(result).toBe(error)
    });

    httpMock.expectOne(apiUrl).flush(error, { status: 500, statusText: 'Server Error' });
  });

  it('should create a product', () => {
    service.createProduct(product).subscribe(result => expect(result).toEqual(product));

    const request = httpMock.expectOne(apiUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(product);
    request.flush(product);
  });

  it('should update a product', () => {
    const response: IProductUpdate = { message: 'Updated', data: product };

    service.updateProduct(product).subscribe(result => expect(result).toEqual(response));

    const request = httpMock.expectOne(`${apiUrl}/${product.id}`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(product);
    request.flush(response);
  });

  it('should delete a product', () => {
    const response = { message: 'Deleted' };

    service.deleteProduct(product.id).subscribe(result => expect(result).toEqual(response));

    const request = httpMock.expectOne(`${apiUrl}/${product.id}`);
    expect(request.request.method).toBe('DELETE');
    request.flush(response);
  });

  it('should verify whether a product exists', () => {
    service.verifyProduct(product.id).subscribe(result => expect(result).toBe(true));

    const request = httpMock.expectOne(`${apiUrl}/verification/${product.id}`);
    expect(request.request.method).toBe('GET');
    request.flush(true);
  });

  it('should return an exists false error when verification fails', () => {
    service.verifyProduct(product.id).subscribe({
      error: error => expect(error).toEqual({ exists: false })
    });

    httpMock.expectOne(`${apiUrl}/verification/${product.id}`)
      .flush('Request failed', { status: 500, statusText: 'Server Error' });
  });
});
