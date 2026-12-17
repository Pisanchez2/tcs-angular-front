import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { ProductDeleteModalComponent } from './product-delete-modal.component';
import { ModalService } from '../../../../core/services/modal.service';
import { IProduct } from '../../../../core/models/product.model';

describe('ProductDeleteModalComponent', () => {
  let component: ProductDeleteModalComponent;
  let fixture: ComponentFixture<ProductDeleteModalComponent>;
  let modalService: {
    isOpenDelete: ReturnType<typeof signal<boolean>>;
    productToDelete: ReturnType<typeof signal<IProduct | null>>;
    acceptDelete: jest.Mock;
    cancelDelete: jest.Mock;
  };

  const product: IProduct = {
    id: '1',
    name: 'Product 1',
    description: 'Product description',
    logo: 'logo.png',
    date_release: '2024-01-01',
    date_revision: '2025-01-01'
  };

  beforeEach(async () => {
    modalService = {
      isOpenDelete: signal(false),
      productToDelete: signal<IProduct | null>(null),
      acceptDelete: jest.fn(),
      cancelDelete: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ProductDeleteModalComponent],
      providers: [{ provide: ModalService, useValue: modalService }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reflect the modal service state', () => {
    expect(component.isOpen()).toBe(false);
    expect(component.product()).toBeNull();

    modalService.isOpenDelete.set(true);
    modalService.productToDelete.set(product);

    expect(component.isOpen()).toBe(true);
    expect(component.product()).toBe(product);
  });

  it('should render the product and actions when open', () => {
    modalService.isOpenDelete.set(true);
    modalService.productToDelete.set(product);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(product.name);
    expect(fixture.nativeElement.textContent).toContain('Cancelar');
    expect(fixture.nativeElement.textContent).toContain('Confirmar');
  });

  it('should not render the modal when closed', () => {
    expect(fixture.nativeElement.querySelector('.modal-overlay')).toBeNull();
  });

  it('should accept deletion and emit confirmation', () => {
    const emitSpy = jest.spyOn(component.confirmed, 'emit');

    component.onConfirm();

    expect(modalService.acceptDelete).toHaveBeenCalledTimes(1);
    expect(emitSpy).toHaveBeenCalledTimes(1);
  });

  it('should cancel deletion', () => {
    component.onCancel();

    expect(modalService.cancelDelete).toHaveBeenCalledTimes(1);
  });

  it('should cancel deletion when the overlay is clicked', () => {
    modalService.isOpenDelete.set(true);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.modal-overlay').click();

    expect(modalService.cancelDelete).toHaveBeenCalledTimes(1);
  });

  it('should stop overlay click propagation from the modal content', () => {
    modalService.isOpenDelete.set(true);
    fixture.detectChanges();
    const event = new MouseEvent('click', { bubbles: true });
    const content = fixture.nativeElement.querySelector('.modal-content') as HTMLElement;
    content.dispatchEvent(event);

    expect(modalService.cancelDelete).not.toHaveBeenCalled();
  });

  it('should handle the cancel button', () => {
    modalService.isOpenDelete.set(true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.secondary') as HTMLButtonElement;
    button.click();

    expect(modalService.cancelDelete).toHaveBeenCalledTimes(1);
  });

  it('should handle the confirm button', () => {
    modalService.isOpenDelete.set(true);
    fixture.detectChanges();
    const emitSpy = jest.spyOn(component.confirmed, 'emit');

    const button = fixture.nativeElement.querySelector('.primary') as HTMLButtonElement;
    button.click();

    expect(modalService.acceptDelete).toHaveBeenCalledTimes(1);
    expect(emitSpy).toHaveBeenCalledTimes(1);
  });
});
