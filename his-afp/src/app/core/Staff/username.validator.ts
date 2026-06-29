import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { StaffManager } from './staff-manager';
import { catchError, map, Observable, of, switchMap, timer } from 'rxjs';

export class UsernameValidators {
  static checkUnique(staffManager: StaffManager): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) {
        return of(null);
      }
      // Debounce di 300ms per preservare le prestazioni del backend
      return timer(300).pipe(
        switchMap(() => staffManager.checkUsernameAvailability(control.value)),
        map((res) => (res.data && !res.data.available ? { usernameTaken: true } : null)),
        catchError(() => of(null))
      );
    };
  }
}