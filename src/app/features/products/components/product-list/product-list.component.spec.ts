import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IProduct } from '../../../../core/models/product.model';
import { ProductActionsComponent } from '../product-actions/product-actions.component';
import { ProductListComponent } from './product-list.component';

@Component({
  selector: 'app-product-actions',
  standalone: true,
  template: '',
})
class ProductActionsStubComponent {
  product = input<IProduct>();
}

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;

  const product: IProduct = {
    id: 'test-id',
    name: 'Test Product',
    description: 'A product used in component tests',
    logo: 'https://example.com/logo.png',
    date_release: '2026-12-16',
    date_revision: '2027-12-16',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
    })
      .overrideComponent(ProductListComponent, {
        remove: { imports: [ProductActionsComponent] },
        add: { imports: [ProductActionsStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show an empty state when there are no products', () => {
    expect(fixture.nativeElement.querySelector('.empty-state p').textContent)
      .toContain('No hay productos disponibles');
    expect(fixture.nativeElement.querySelector('table')).toBeNull();
  });

  it('should render product details and a valid logo', () => {
    fixture.componentRef.setInput('products', [product]);
    fixture.detectChanges();

    const row: HTMLElement = fixture.nativeElement.querySelector('tbody tr');
    expect(row.textContent).toContain(product.name);
    expect(row.textContent).toContain(product.description);
    expect(row.querySelector('.product-logo')?.getAttribute('src')).toBe(product.logo);
    expect(row.querySelector('.logo-placeholder')?.hasAttribute('hidden')).toBe(true);
    expect(row.querySelector('app-product-actions')).not.toBeNull();
  });

  it.each([
    ['missing URL', ''],
    ['relative URL', '/assets/logo.png'],
    ['unsupported protocol', 'ftp://example.com/logo.png'],
    ['malformed URL', 'not a url'],
  ])('should show the logo placeholder for a %s', (_description, logo) => {
    fixture.componentRef.setInput('products', [{ ...product, logo }]);
    fixture.detectChanges();

    const row: HTMLElement = fixture.nativeElement.querySelector('tbody tr');
    expect(row.querySelector('.product-logo')).toBeNull();
    expect(row.querySelector('.logo-placeholder')?.hasAttribute('hidden')).toBe(false);
  });

  it.each(['http://example.com/logo.png', 'https://example.com/logo.png'])(
    'should accept %s image URLs', (url) => {
      expect(component.isValidImageUrl(url)).toBe(true);
    },
  );

  it('should hide a failed image and reveal its placeholder', () => {
    const container = document.createElement('span');
    const image = document.createElement('img');
    const placeholder = document.createElement('span');
    placeholder.setAttribute('hidden', '');
    container.append(image, placeholder);

    component.onImageError({ target: image } as unknown as Event);

    expect(image.hidden).toBe(true);
    expect(placeholder.hasAttribute('hidden')).toBe(false);
  });
});
