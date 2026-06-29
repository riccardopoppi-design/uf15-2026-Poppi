import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AnagraficaPaziente, AccettazionePayload } from '../../core/Pazienti/Pazienti.model';
import { PatientManager } from '../../core/Pazienti/patient-manager';
import { PzSearch } from './pz-search';
import { PzForm } from './pz-form';

@Component({
  selector: 'his-accettazione-pz',
  standalone: true,
  imports: [PzSearch, PzForm],
  templateUrl: './accettazione-pz.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccettazionePz {
  readonly #patientManager = inject(PatientManager);

  protected readonly workflowState = signal<'SEARCH' | 'FORM'>('SEARCH');
  protected readonly activePatient = signal<AnagraficaPaziente | null>(null);

  protected onPatientFound(pz: AnagraficaPaziente): void {
    this.activePatient.set(pz);
    this.workflowState.set('FORM');
  }

  protected onNewPatientRequested(): void {
    this.activePatient.set(null);
    this.workflowState.set('FORM');
  }

  protected onAdmissionSubmitted(payload: AccettazionePayload): void {
    this.#patientManager.admitPatient(payload);
    this.resetWorkflow();
  }

  protected resetWorkflow(): void {
    this.activePatient.set(null);
    this.workflowState.set('SEARCH');
  }
}