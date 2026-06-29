import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { APIResponse } from '../models/APIResponse.model';
import { StaffMember, CreateStaffDTO, UsernameAvailabilityRes, UserRole } from './staff.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class StaffManager {
  readonly #http = inject(HttpClient);
  readonly #apiUrl = `${environment.apiUrl}/staff`;

  // Gestione dello stato dell'elenco tramite Signals
  readonly #staffList = signal<StaffMember[]>([]);
  readonly staffList = this.#staffList.asReadonly();

  public fetchAllStaff(): void {
    this.#http.get<APIResponse<StaffMember[]>>(this.#apiUrl).subscribe({
      next: (res) => {
        if (res.status === 'success') {
          this.#staffList.set(res.data);
        }
      },
      error: (err) => console.error('Errore caricamento staff:', err),
    });
  }

  public checkUsernameAvailability(username: string): Observable<APIResponse<UsernameAvailabilityRes>> {
    return this.#http.get<APIResponse<UsernameAvailabilityRes>>(`${this.#apiUrl}/check-username/${username}`);
  }

  public createStaffMember(dto: CreateStaffDTO): Observable<APIResponse<StaffMember>> {
    return this.#http.post<APIResponse<StaffMember>>(this.#apiUrl, dto);
  }

  public updateStaffRole(id: number, role: UserRole): Observable<APIResponse<StaffMember>> {
    return this.#http.patch<APIResponse<StaffMember>>(`${this.#apiUrl}/${id}/role`, { role });
  }

  // Estensione coerente con le funzioni activate/deactivate presenti nel backend staff.js
  public toggleStaffStatus(id: number, currentStatus: boolean): Observable<APIResponse<void>> {
    const action = currentStatus ? 'deactivate' : 'activate';
    return this.#http.patch<APIResponse<void>>(`${this.#apiUrl}/${id}/${action}`, {});
  }
}