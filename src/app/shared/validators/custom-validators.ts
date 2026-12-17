import { inject, Injectable } from '@angular/core';
import { ProductService } from '../../core/services/product.service';
import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { catchError, debounceTime, map, Observable, of, switchMap } from 'rxjs';
import { APP_CONSTANTS } from '../constants/app.constants';

@Injectable({
  providedIn: 'root'
})
export class CustomValidators {
  private readonly productService = inject(ProductService);

  idAlreadyExists(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      const value = control.value?.trim();
      if (!value) return of(null);

      return of(value).pipe(
        debounceTime(APP_CONSTANTS.DEBOUNCE_TIME_MS),
        switchMap((id) =>
          this.productService.verifyProduct(id).pipe(
            map((exists) => (exists ? { idAlreadyExists: true } : null)),
            catchError(() => of(null))
          )
        )
      );
    };
  }

  dateRange(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const releaseValue = group.get('date_release')?.value;
      const revisionValue = group.get('date_revision')?.value;

      if (!releaseValue || !revisionValue) {
        return null;
      }

      const releaseDate = this.parseDateOnly(releaseValue);
      const revisionDate = this.parseDateOnly(revisionValue);
      if (!releaseDate || !revisionDate) {
        return { dateRange: true };
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (releaseDate < today) {
        return { dateRange: true };
      }

      const expectedRevision = new Date(releaseDate);
      expectedRevision.setFullYear(expectedRevision.getFullYear() + 1);

      return revisionDate.getTime() === expectedRevision.getTime()
        ? null
        : { dateRange: true };
    };
  }

  private parseDateOnly(value: unknown): Date | null {
    if (typeof value !== 'string') return null;

    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return null;

    const [, year, month, day] = match;
    const parsed = new Date(Number(year), Number(month) - 1, Number(day));

    if (
      parsed.getFullYear() !== Number(year) ||
      parsed.getMonth() !== Number(month) - 1 ||
      parsed.getDate() !== Number(day)
    ) {
      return null;
    }

    return parsed;
  }
}
