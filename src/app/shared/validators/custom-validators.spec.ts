import {TestBed} from '@angular/core/testing';
import {FormControl, FormGroup, ValidationErrors} from '@angular/forms';
import {firstValueFrom, Observable, of} from 'rxjs';
import {CustomValidators} from './custom-validators';
import {ProductService} from '../../core/services/product.service';

describe('CustomValidators', () => {
  let customValidators: CustomValidators;
  let mockProductService: ProductService;

  beforeEach(() => {
    mockProductService = {
      verifyProduct: jest.fn()
    } as unknown as ProductService;

    TestBed.configureTestingModule({
      providers: [
        CustomValidators,
        {provide: ProductService, useValue: mockProductService}
      ]
    });

    customValidators = TestBed.inject(CustomValidators);
  });

  describe('idAlreadyExists', () => {
    it('should return null if the control value is empty', async () => {
      const control = new FormControl('');
      const validatorFn = customValidators.idAlreadyExists();

      const result = await firstValueFrom(validatorFn(control) as Observable<ValidationErrors | null>);
      expect(result).toBeNull();
    });

    it('should return null if product does not exist', async () => {
      jest.spyOn(mockProductService, 'verifyProduct').mockReturnValue(of(false));
      const control = new FormControl('test-id');
      const validatorFn = customValidators.idAlreadyExists();

      const result = await firstValueFrom(validatorFn(control) as Observable<ValidationErrors | null>);
      expect(result).toBeNull();
    });

    it('should return validation error if product exists', async () => {
      jest.spyOn(mockProductService, 'verifyProduct').mockReturnValue(of(true));
      const control = new FormControl('test-id');
      const validatorFn = customValidators.idAlreadyExists();

      const result = await firstValueFrom(validatorFn(control) as Observable<ValidationErrors | null>);
      expect(result).toEqual({idAlreadyExists: true});
    });
  });

  describe('dateRange', () => {
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const addYears = (date: Date, years: number): Date => {
      const result = new Date(date);
      result.setFullYear(result.getFullYear() + years);
      return result;
    };

    const makeGroup = (release: string | null, revision: string | null) =>
      new FormGroup({
        date_release: new FormControl(release),
        date_revision: new FormControl(revision)
      }, { validators: customValidators.dateRange() });

    it('should return null if one of the fields is not set', () => {
      const group = makeGroup(null, '2027-12-01');
      const validatorFn = customValidators.dateRange();

      const result = validatorFn(group);
      expect(result).toBeNull();
    });

    it('should return a validation error if release date is before today', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const group = makeGroup(formatDate(yesterday), formatDate(addYears(yesterday, 1)));
      const validatorFn = customValidators.dateRange();

      const result = validatorFn(group);
      expect(result).toEqual({dateRange: true});
    });

    it('should accept today when revision is exactly one year later', () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const group = makeGroup(formatDate(today), formatDate(addYears(today, 1)));
      const validatorFn = customValidators.dateRange();

      const result = validatorFn(group);
      expect(result).toBeNull();
    });

    it('should return a validation error if revision date is not exactly one year after release date', () => {
      const release = new Date();
      release.setHours(0, 0, 0, 0);
      release.setDate(release.getDate() + 1);
      const wrongRevision = addYears(release, 1);
      wrongRevision.setDate(wrongRevision.getDate() + 1);
      const group = makeGroup(formatDate(release), formatDate(wrongRevision));
      const validatorFn = customValidators.dateRange();

      const result = validatorFn(group);
      expect(result).toEqual({dateRange: true});
    });

    it('should reject invalid calendar dates', () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const release = formatDate(today);
      const group = makeGroup(release, '2027-02-30');

      expect(customValidators.dateRange()(group)).toEqual({dateRange: true});
    });

    it('should revalidate when either date changes', () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const release = new Date(today);
      release.setDate(release.getDate() + 1);
      const revision = addYears(release, 1);
      const group = makeGroup(formatDate(release), formatDate(revision));

      expect(group.valid).toBe(true);

      group.get('date_release')?.setValue(formatDate(today));
      expect(group.valid).toBe(false);

      group.get('date_release')?.setValue(formatDate(release));
      expect(group.valid).toBe(true);

      const wrongRevision = addYears(revision, 1);
      group.get('date_revision')?.setValue(formatDate(wrongRevision));
      expect(group.valid).toBe(false);
    });
  });
});
