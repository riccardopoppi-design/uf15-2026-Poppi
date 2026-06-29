import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { StaffManager } from '../../core/Staff/staff-manager';
import { UsernameValidators } from '../../core/Staff/username.validator';
import { StaffMember } from '../../core/Staff/staff.model';

// Componenti Standalone nativi di PrimeNG v19/v20
import { Table } from 'primeng/table';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Message } from 'primeng/message';

@Component({
  selector: 'his-gestione-staff',
  imports: [
    ReactiveFormsModule,
    Table,
    Button,
    InputText,
    Select,
    Message
  ],
  templateUrl: './gestione-staff.html',
  styleUrl: './gestione-staff.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GestioneStaff implements OnInit {
  readonly #fb = inject(FormBuilder);
  protected readonly staffManager = inject(StaffManager);

  protected readonly isEditing = signal<boolean>(false);
  protected readonly selectedMemberId = signal<number | null>(null);

  protected staffForm!: FormGroup;

  protected readonly roleOptions = [
    { label: 'Medico', value: 'DOC' },
    { label: 'Infermiere', value: 'INF' },
    { label: 'Amministrativo', value: 'AMM' }
  ];

  ngOnInit(): void {
    this.staffManager.fetchAllStaff();
    this.initForm();
  }

  private initForm(): void {
    this.staffForm = this.#fb.group({
      username: [
        '',
        [Validators.required, Validators.minLength(3)],
        [UsernameValidators.checkUnique(this.staffManager)]
      ],
      password: ['', [Validators.required, Validators.minLength(4)]],
      role: ['', [Validators.required]]
    });
  }

  protected checkFormControlError(controlName: string, errorName: string): boolean {
    const control = this.staffForm.get(controlName);
    return !!(control && control.hasError(errorName) && (control.dirty || control.touched));
  }

  protected isUsernameChecking(): boolean {
    return this.staffForm.get('username')?.status === 'PENDING';
  }

  protected onSave(): void {
    if (this.staffForm.invalid) {
      this.staffForm.markAllAsTouched();
      return;
    }

    const formData = this.staffForm.getRawValue();

    if (this.isEditing() && this.selectedMemberId() !== null) {
      this.staffManager.updateStaffRole(this.selectedMemberId()!, formData.role).subscribe({
        next: () => {
          this.staffManager.fetchAllStaff();
          this.resetPage();
        }
      });
    } else {
      this.staffManager.createStaffMember(formData).subscribe({
        next: () => {
          this.staffManager.fetchAllStaff();
          this.resetPage();
        }
      });
    }
  }

  protected onEditStart(member: StaffMember): void {
    this.isEditing.set(true);
    this.selectedMemberId.set(member.id);

    this.staffForm.get('username')?.setValue(member.username);
    this.staffForm.get('username')?.disable(); 
    this.staffForm.get('password')?.clearValidators();
    this.staffForm.get('password')?.updateValueAndValidity();
    this.staffForm.get('role')?.setValue(member.role);
  }

  protected onToggleStatus(member: StaffMember): void {
    this.staffManager.toggleStaffStatus(member.id, member.isActive).subscribe({
      next: () => this.staffManager.fetchAllStaff()
    });
  }

  protected resetPage(): void {
    this.isEditing.set(false);
    this.selectedMemberId.set(null);
    this.staffForm.reset();
    this.staffForm.get('username')?.enable();
    this.staffForm.get('password')?.setValidators([Validators.required, Validators.minLength(4)]);
    this.staffForm.get('password')?.updateValueAndValidity();
  }
}