import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

export type PackageDialogMode = 'create' | 'edit';

export interface PackageDialogData {
  mode: PackageDialogMode;
  item?: any;
}

export interface PackageDialogResult {
  mode: PackageDialogMode;
  payload: any;
}

@Component({
  selector: 'app-package-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule
  ],
  templateUrl: './package-form-dialog.component.html',
  styleUrls: ['./package-form-dialog.component.scss']
})
export class PackageFormDialogComponent {
  mode: PackageDialogMode;
  form: FormGroup;

  categories = ['adventure', 'cultural', 'beach', 'mountain', 'city', 'wildlife', 'hill-station', 'honeymoon', 'historical', 'heritage', 'nature', 'romantic', 'spiritual'];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<PackageFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: PackageDialogData
  ) {
    this.mode = data.mode;
    const item = data.item || {};

    this.form = this.fb.group({
      title: [item.title || '', [Validators.required, Validators.minLength(3)]],
      description: [item.description || '', [Validators.required, Validators.minLength(10)]],
      price: [item.price ?? null, [Validators.required, Validators.min(0)]],
      duration: [item.duration || '', [Validators.required]],
      category: [item.category || 'adventure', [Validators.required]],
      location: [item.location || '', [Validators.required]],
      startLocation: [item.startLocation || '', [Validators.required]],
      endLocation: [item.endLocation || '', [Validators.required]],
      image: [item.image || '', [Validators.required]],
      highlights: [this.formatHighlightsForForm(item.highlights || []), []],
      available: [item.available !== false]
    });
  }

  cancel(): void {
    this.dialogRef.close(null);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.value;
    const result: PackageDialogResult = {
      mode: this.mode,
      payload: {
        title: v.title,
        description: v.description,
        price: Number(v.price),
        duration: v.duration,
        category: v.category,
        location: v.location,
        startLocation: v.startLocation,
        endLocation: v.endLocation,
        image: v.image,
        highlights: this.parseHighlights(v.highlights),
        available: !!v.available
      }
    };

    this.dialogRef.close(result);
  }

  formatHighlightsForForm(highlights: string[]): string {
    if (!highlights || !Array.isArray(highlights)) {
      return '';
    }
    return highlights.join(', ');
  }

  parseHighlights(highlightsString: string): string[] {
    if (!highlightsString || typeof highlightsString !== 'string') {
      return [];
    }
    return highlightsString
      .split(',')
      .map(h => h.trim())
      .filter(h => h.length > 0);
  }
}
