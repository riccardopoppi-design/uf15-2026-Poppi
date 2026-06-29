import { inject, Injectable, signal } from '@angular/core'; 
import { PatientAdmission, PatientAdmissionRes, Paziente, PazienteDTO, BackendPatientRow, AnagraficaPaziente, PatientSearchDTO } from './Pazienti.model';
import { HttpClient } from '@angular/common/http'; 
import { APIResponse } from '../models/APIResponse.model'; 
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router'; 
import { Observable, map } from 'rxjs';

@Injectable({ providedIn: 'root', }) 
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
    this.#http.get<APIResponse<PazienteDTO[]>>(`/api/admissions`).subscribe ({ 
      next: (res) => { 
        const pz = res.data.map((p) => this.mapPazienteDTOToPaziente(p)); 
        this.#listaPZ.set(pz); 
      }, 
      error: (err) => { console.error('Errore durante il fetch dei pazienti:', err); }, 
    });
  } 
  
  public admitPatient(pz: PatientAdmission) { 
    this.#http.post<APIResponse<PatientAdmissionRes>>(`${environment.apiUrl}/admissions`, pz) .subscribe({ 
      next: (res) => { this.#router.navigate([`/modifica-pz/${res.data.id}`]); }, 
      error: (err) => { console.error("Errore durante l'ammissione del paziente:", err); }, 
    });
  } 
  
  public updatePatientInfo(pzId: number, residenza: Pick<PatientAdmission, 'residenza'>) { 
    this.#http.patch<APIResponse<PatientAdmissionRes>>(`${environment.apiUrl}/patients/${pzId}`, residenza) .subscribe({ 
      next: (res) => { this.#router.navigate([`/lista-pz`]); }, 
      error: (err) => { console.error("Errore durante l'aggiornamento delle informazioni del paziente:", err); }, 
    });
  }  
  
  // METODO AGGIORNATO: Mappa i parametri sulle chiavi snake_case richieste dal backend
  public searchPatients(dto: PatientSearchDTO): Observable<AnagraficaPaziente[]> {
    const queryParams: Record<string, string> = {};
    if (dto.codiceFiscale) queryParams['cf'] = dto.codiceFiscale.toUpperCase();
    if (dto.nome) queryParams['nome'] = dto.nome;
    if (dto.cognome) queryParams['cognome'] = dto.cognome;
    if (dto.dataNascita) queryParams['data_nascita'] = dto.dataNascita;

    return this.#http.get<APIResponse<BackendPatientRow[]>>(`${environment.apiUrl}/patients/search`, { params: queryParams })
      .pipe(
        map((res: APIResponse<BackendPatientRow[]>) => (res.data || []).map((item: BackendPatientRow) => ({
          id: item.id,
          codiceFiscale: item.codice_fiscale,
          nome: item.nome,
          cognome: item.cognome,
          dataNascita: item.data_nascita,
          sesso: item.sex
        })))
      );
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
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) { age--; } 
    return age;
  } 
  
  public filterByName(name: string) { 
    const filtered = this.#listaPZ().filter((p) => { 
      const fullName = `${p.nome} ${p.cognome}`.toLowerCase(); 
      return fullName.includes(name.toLowerCase()); 
    }); 
    this.#listaPZFiltered.set(filtered);
  } 
}