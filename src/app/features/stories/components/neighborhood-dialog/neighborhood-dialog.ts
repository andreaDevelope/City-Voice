import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DistrictSelect } from '../../../districts/components/district-select/district-select';
import { NeighborhoodDto } from '../../../profile/models/neighborhood.dto';
import { UserProfileDto } from '../../../profile/models/user-profile.dto';
import { ProfileService } from '../../../profile/services/profile.service';
import { httpErrorMessage } from '../../../../shared/utils/http-error-message';

@Component({
  selector: 'app-neighborhood-dialog',
  imports: [ReactiveFormsModule, DistrictSelect],
  templateUrl: './neighborhood-dialog.html',
  styleUrl: './neighborhood-dialog.scss',
})
export class NeighborhoodDialog implements OnInit {
  private readonly profileService = inject(ProfileService);
  private readonly destroyRef = inject(DestroyRef);

  readonly current = input<NeighborhoodDto | null>(null);
  readonly saved = output<UserProfileDto>();
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly control = new FormControl<number | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  ngOnInit(): void {
    this.control.setValue(this.current()?.id ?? null);
  }

  // Plain method: the control value is not a signal
  protected isUnchanged(): boolean {
    return this.control.value === (this.current()?.id ?? null);
  }

  protected save(): void {
    this.persist(this.control.value);
  }

  protected remove(): void {
    this.persist(null);
  }

  protected close(): void {
    if (this.saving()) {
      return;
    }
    this.dialog().nativeElement.close();
  }

  // Esc fires cancel before close: blocked while saving.
  protected onCancel(event: Event): void {
    if (this.saving()) {
      event.preventDefault();
    }
  }

  protected onClose(): void {
    this.closed.emit();
  }

  private persist(districtId: number | null): void {
    this.saving.set(true);
    this.error.set(null);
    this.profileService
      .updateNeighborhood(districtId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (profile) => {
          this.saving.set(false);
          this.saved.emit(profile);
          this.close();
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          this.error.set(httpErrorMessage(err, 'Non è stato possibile salvare. Riprova.'));
        },
      });
  }
}
