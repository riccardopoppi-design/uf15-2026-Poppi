import { inject, Injectable, signal } from '@angular/core';
import { PatientAdmission, PatientAdmissionRes, Paziente, PazienteDTO, PazienteDimesso, MonitorDimessiResponse, PatientSearchDTO, AnagraficaPaziente } from './Pazienti.model';
import { HttpClient } from '@angular/common/http';
import { APIResponse } from '../models/APIResponse.model';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PatientManager {
  timer_id = signal<number>(-1);
  #http = inject(HttpClient);
  readonly #router = inject(Router);
  #listaPZ = signal<Paziente[]>([]);
  #listaPZFiltered = signal<Paziente[]>(this.#listaPZ());
  listaPZ = this.#listaPZFiltered.asReadonly();

  public refreshPazienti() {
    if (this.timer_id() >= 0) return;
    let id = setInterval(() => this.fetchPazienti(), 1000);
    this.timer_id.set(id);
  }

  public stopRefreshPazienti() {
    clearInterval(this.timer_id());
    this.timer_id.set(-1);
  }

  public fetchPazienti() {
    this.#http.get<APIResponse<PazienteDTO[]>>(`/api/admissions`).subscribe({
      next: (res) => {
        const pz = res.data.map((p) => this.mapPazienteDTOToPaziente(p));
        this.#listaPZ.set(pz);
      },
      error: (err) => {
        console.error('Errore durante il fetch dei pazienti:', err);
      },
    });
  }

  public admitPatient(pz: PatientAdmission) {
    this.#http
      .post<APIResponse<PatientAdmissionRes>>(`${environment.apiUrl}/admissions`, pz)
      .subscribe({
        next: (res) => {
          this.#router.navigate([`/modifica-pz/${res.data.id}`]);
        },
        error: (err) => {
          console.error("Errore durante l'ammissione del paziente:", err);
        },
      });
  }

  public updatePatientInfo(pzId: number, residenza: Pick<PatientAdmission, 'residenza'>) {
    this.#http
      .patch<APIResponse<PatientAdmissionRes>>(`${environment.apiUrl}/patients/${pzId}`, residenza)
      .subscribe({
        next: (res) => {
          this.#router.navigate([`/lista-pz`]);
        },
        error: (err) => {
          console.error("Errore durante l'aggiornamento delle informazioni del paziente:", err);
        },
      });
  }

  public mapPazienteDTOToPaziente(pz: PazienteDTO): Paziente {
    return {
      id: pz.id.toString(),
      nome: pz.nome,
      cognome: pz.cognome,
      braccialetto: pz.braccialetto,
      codiceColore: pz.coloreCode,
      note: pz.noteTriage,
      patologia: pz.patologiaCode,
      eta: this.calcolaEta(pz.dataNascita),
    };
  }

  public calcolaEta(dataNascita: string): number {
    const today = new Date();
    const birthDate = new Date(dataNascita);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }

  public filterByName(name: string) {
    const filtered = this.#listaPZ().filter((p) => {
      const fullName = `${p.nome} ${p.cognome}`.toLowerCase();
      return fullName.includes(name.toLowerCase());
    });
    this.#listaPZFiltered.set(filtered);
  }

  /**
   * TASK 3: Recupera la lista dei pazienti dimessi nelle ultime 24 ore dal report backend
   */
  public fetchPazientiDimessi24h(): Observable<PazienteDimesso[]> {
    return this.#http.get<MonitorDimessiResponse>(`${environment.apiUrl}/admissions/reports/discharged`).pipe(
      map((res: MonitorDimessiResponse) => {
        if (!res || !res.data) return [];
        return res.data;
      }),
      catchError((error: unknown) => {
        console.error('Errore nel recupero dei pazienti dimessi:', error);
        return of([] as PazienteDimesso[]);
      })
    );
  }
  public searchPatients(filtri: PatientSearchDTO): Observable<AnagraficaPaziente[]> {
    const params: Record<string, string> = {};
    
    if (filtri.codiceFiscale) params['codiceFiscale'] = filtri.codiceFiscale;
    if (filtri.nome) params['nome'] = filtri.nome;
    if (filtri.cognome) params['cognome'] = filtri.cognome;
    if (filtri.dataNascita) params['dataNascita'] = filtri.dataNascita;

    // Utilizza il wrapper APIResponse standard del progetto per estrarre i dati
    return this.#http.get<APIResponse<AnagraficaPaziente[]>>(`${environment.apiUrl}/patients/search`, { params }).pipe(
      map(res => (res && res.data ? res.data : []))
    );
  }
}