import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

export type GalleryDialogMode = 'create' | 'edit';

export interface GalleryDialogData {
  mode: GalleryDialogMode;
  item?: any;
}

export interface GalleryDialogResult {
  mode: GalleryDialogMode;
  payload: {
    title: string;
    description: string;
    image: string;
    category: string;
    location: string;
    tourType: string;
    featured: boolean;
  };
}

@Component({
  selector: 'app-gallery-form-dialog',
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
  templateUrl: './gallery-form-dialog.component.html',
  styleUrls: ['./gallery-form-dialog.component.scss']
})
export class GalleryFormDialogComponent {
  mode: GalleryDialogMode;
  form: FormGroup;

  categories = ['destinations', 'activities', 'accommodations', 'culture', 'nature', 'adventure', 'hill-station', 'mountain', 'honeymoon', 'historical', 'heritage', 'romantic', 'spiritual'];
  tourTypes = [
    { value: 'Hill Station', label: 'Hill Station 🌄' },
    { value: 'Beach', label: 'Beach 🏖️' },
    { value: 'Adventure', label: 'Adventure 🧗' },
    { value: 'Honeymoon', label: 'Honeymoon ❤️' },
    { value: 'Cultural', label: 'Cultural 🏛️' },
    { value: 'Wildlife', label: 'Wildlife 🐅' },
    { value: 'Spiritual', label: 'Spiritual 🛕' }
  ];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<GalleryFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: GalleryDialogData
  ) {
    this.mode = data.mode;
    const item = data.item || {};

    this.form = this.fb.group({
      title: [item.title || '', [Validators.required, Validators.minLength(2)]],
      description: [item.description || '', [Validators.required, Validators.minLength(5)]],
      image: [item.image || '', [Validators.required]],
      category: [item.category || 'destinations', [Validators.required]],
      location: [item.location || '', [Validators.required, Validators.minLength(2)]],
      tourType: [item.tourType || '', [Validators.required]],
      featured: [!!item.featured]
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

    const payload = this.form.value;
    const result: GalleryDialogResult = {
      mode: this.mode,
      payload: {
        title: payload.title,
        description: payload.description,
        image: payload.image,
        category: payload.category,
        location: payload.location,
        tourType: payload.tourType,
        featured: !!payload.featured
      }
    };

    this.dialogRef.close(result);
  }
}
