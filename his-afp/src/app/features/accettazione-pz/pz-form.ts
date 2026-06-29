import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AnagraficaPaziente, AccettazionePayload } from '../../core/Pazienti/Pazienti.model';

import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';

@Component({
  selector: 'his-pz-form',
  standalone: true,
  imports: [ReactiveFormsModule, Button, InputText],
  templateUrl: './pz-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PzForm {
  readonly #fb = inject(FormBuilder);

  readonly prefillPatient = input<AnagraficaPaziente | null>(null);
  
  readonly formSubmitted = output<AccettazionePayload>();
  readonly cancelForm = output<void>();

  protected readonly form: FormGroup = this.#fb.group({
    anagrafica: this.#fb.group({
      nome: ['', Validators.required],
      cognome: ['', Validators.required],
      codiceFiscale: ['', [Validators.required, Validators.pattern(/^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$/i)]],
      dataNascita: ['', Validators.required],
      sesso: ['M', Validators.required]
    }),
    sanitaria: this.#fb.group({
      patologia: ['', Validators.required],
      codiceColore: ['VERDE', Validators.required],
      modArrivo: ['AMB', Validators.required],
      noteTriage: ['']
    })
  });

  constructor() {
    effect(() => {
      const pz = this.prefillPatient();
      const anagraficaGroup = this.form.get('anagrafica');

      if (pz) {
        anagraficaGroup?.patchValue({
          nome: pz.nome,
          cognome: pz.cognome,
          codiceFiscale: pz.codiceFiscale,
          dataNascita: pz.dataNascita,
          sesso: pz.sesso
        });
        anagraficaGroup?.disable();
      } else {
        this.form.reset({
          anagrafica: { sesso: 'M', nome: '', cognome: '', codiceFiscale: '', dataNascita: '' },
          sanitaria: { codiceColore: 'VERDE', modArrivo: 'AMB', patologia: '', noteTriage: '' }
        });
        anagraficaGroup?.enable();
      }
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    
    const rawValues = this.form.getRawValue();
    
    // Genera l'oggetto completo richiesto dal PatientManager senza esporre campi inutili nel form HTML
    const payload: AccettazionePayload = {
      anagrafica: rawValues.anagrafica,
      sanitaria: rawValues.sanitaria,
      residenza: { via: '', civico: '', comune: '', provincia: '' }
    };

    this.formSubmitted.emit(payload); 
  }
}