import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PatientManager } from '../../core/Pazienti/patient-manager';
import { AnagraficaPaziente, PatientSearchDTO } from '../../core/Pazienti/Pazienti.model';

import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'his-pz-search',
  standalone: true,
  imports: [ReactiveFormsModule, Button, InputText, TableModule],
  templateUrl: './pz-search.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PzSearch {
  readonly #fb = inject(FormBuilder);
  readonly #patientManager = inject(PatientManager);

  readonly patientSelected = output<AnagraficaPaziente>();
  readonly createNewPatient = output<void>();

  protected readonly searchMode = signal<'CF' | 'ANAGRAFICA'>('CF');
  protected readonly searchResults = signal<AnagraficaPaziente[]>([]);
  protected readonly hasSearched = signal<boolean>(false);
  protected readonly isSearching = signal<boolean>(false);

  protected readonly searchForm: FormGroup = this.#fb.group({
    codiceFiscale: ['', Validators.required],
    nome: [''],
    cognome: [''],
    dataNascita: ['']
  });

  protected switchMode(mode: 'CF' | 'ANAGRAFICA'): void {
    this.searchMode.set(mode);
    this.searchForm.reset();
    this.searchResults.set([]);
    this.hasSearched.set(false);

    const cfControl = this.searchForm.get('codiceFiscale');
    const nomeControl = this.searchForm.get('nome');
    const cognomeControl = this.searchForm.get('cognome');
    const dataNascitaControl = this.searchForm.get('dataNascita');

    if (mode === 'CF') {
      cfControl?.setValidators([Validators.required]);
      nomeControl?.clearValidators();
      cognomeControl?.clearValidators();
      dataNascitaControl?.clearValidators();
    } else {
      cfControl?.clearValidators();
      nomeControl?.setValidators([Validators.required]);
      cognomeControl?.setValidators([Validators.required]);
      dataNascitaControl?.setValidators([Validators.required]);
    }

    cfControl?.updateValueAndValidity();
    nomeControl?.updateValueAndValidity();
    cognomeControl?.updateValueAndValidity();
    dataNascitaControl?.updateValueAndValidity();
  }

  protected executeSearch(): void {
    if (this.searchForm.invalid) {
      this.searchForm.markAllAsTouched();
      return;
    }

    this.isSearching.set(true);
    this.hasSearched.set(false);

    const formValues = this.searchForm.value;
    const payload: PatientSearchDTO = {};

    if (this.searchMode() === 'CF') {
      payload.codiceFiscale = formValues.codiceFiscale;
    } else {
      payload.nome = formValues.nome;
      payload.cognome = formValues.cognome;
      payload.dataNascita = formValues.dataNascita;
    }

    this.#patientManager.searchPatients(payload).subscribe({
      next: (res: AnagraficaPaziente[]) => { 
        this.searchResults.set(res);
        this.hasSearched.set(true);
        this.isSearching.set(false);
      },
      error: (err: unknown) => {
        console.error('Errore di ricerca:', err);
        this.isSearching.set(false);
      }
    });
  }
}