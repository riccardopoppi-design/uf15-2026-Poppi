import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { PatientManager } from '../../core/Pazienti/patient-manager';
import { PazienteDimesso } from '../../core/Pazienti/Pazienti.model';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'his-monitor-dimessi',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, InputTextModule, DatePipe],
  templateUrl: './monitor-dimessi.html',
  styleUrl: './monitor-dimessi.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MonitorDimessi implements OnInit {
  readonly #patientManager = inject(PatientManager);

  protected readonly pazientiDimessi = signal<PazienteDimesso[]>([]);
  protected readonly loading = signal<boolean>(false);
  protected readonly filtroTesto = signal<string>('');

  protected readonly sortField = signal<keyof PazienteDimesso>('dataOraDimissione');
  protected readonly sortOrder = signal<number>(-1);

  protected readonly pazientiFiltrati = computed(() => {
    const testo = this.filtroTesto().toLowerCase().trim();
    const lista = this.pazientiDimessi();

    if (!testo) {
      return this.ordinaLista(lista);
    }

    const filtrata = lista.filter(p => 
      p.nome.toLowerCase().includes(testo) ||
      p.cognome.toLowerCase().includes(testo) ||
      p.braccialetto.toLowerCase().includes(testo)
    );

    return this.ordinaLista(filtrata);
  });

  ngOnInit(): void {
    this.caricaDati();
  }

  protected caricaDati(): void {
    this.loading.set(true);
    this.#patientManager.fetchPazientiDimessi24h().subscribe({
      next: (dati: PazienteDimesso[]) => {
        this.pazientiDimessi.set(dati);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  protected cambiaOrdinamento(campo: keyof PazienteDimesso): void {
    if (this.sortField() === campo) {
      this.sortOrder.update(ordine => (ordine === 1 ? -1 : 1));
    } else {
      this.sortField.set(campo);
      this.sortOrder.set(-1);
    }
  }

  private ordinaLista(lista: PazienteDimesso[]): PazienteDimesso[] {
    const campo = this.sortField();
    const ordine = this.sortOrder();

    return [...lista].sort((a, b) => {
      const valA = a[campo] ?? '';
      const valB = b[campo] ?? '';

      if (valA < valB) return -1 * ordine;
      if (valA > valB) return 1 * ordine;
      return 0;
    });
  }

  protected aggiornaFiltro(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.filtroTesto.set(input.value);
  }
}