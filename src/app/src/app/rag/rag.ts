import { Component, HostListener } from '@angular/core';
import { RagService } from '../../../rag.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-rag',
  imports: [FormsModule, CommonModule],
  templateUrl: './rag.html',
  standalone: true,
  styleUrls: ['./rag.css'],
})
export class Rag {
  selectedFiles: File[] = [];
  queryText = '';
  answer = '';
  sources: any[] = [];
  loading = false;
  ingestResult: any = null;
  selectedModel: string = 'rag'; // default
  uploading = false;
  isDragging = false; // for drag & drop styling

  constructor(private rag: RagService) {}

  /**
   * Handle file selection (multiple allowed via input)
   */
  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.addFiles(Array.from(input.files));
    }
  }

  /**
   * Drag over event (prevent browser from opening files)
   */
  @HostListener('dragover', ['$event'])
  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  /**
   * Drag leave event
   */
  @HostListener('dragleave', ['$event'])
  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  /**
   * Handle drop event
   */
  @HostListener('drop', ['$event'])
  onFilesDropped(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    if (event.dataTransfer?.files) {
      this.addFiles(Array.from(event.dataTransfer.files));
    }
  }

  /**
   * Add files to selection (merge without duplicates)
   */
  private addFiles(files: File[]) {
    const newFiles = files.filter(
      (f) => !this.selectedFiles.some((sf) => sf.name === f.name && sf.size === f.size)
    );
    this.selectedFiles = [...this.selectedFiles, ...newFiles];
  }

  /**
   * Upload selected files to backend
   */
  upload() {
    if (!this.selectedFiles.length) {
      alert('Please select or drop at least one file.');
      return;
    }

    this.uploading = true;
    const formData = new FormData();

    this.selectedFiles.forEach((file) => {
      formData.append('files', file, file.name);
    });

    this.rag.uploadFile(formData).subscribe({
      next: (res) => {
        this.ingestResult = res;
        this.uploading = false;
        console.log(`✅ Ingested ${res.ingested} docs (mode: ${res.mode})`);
      },
      error: (err) => {
        console.error(err);
        alert('❌ Upload error: ' + (err?.error?.error || err.message));
        this.uploading = false;
      },
    });
  }

  /**
   * Ask a question to the AI
   */
  ask() {
    if (!this.queryText.trim()) return;

    this.loading = true;
    this.answer = '';
    this.sources = [];

    this.rag.query(this.queryText, this.selectedModel).subscribe({
      next: (res) => {
        this.answer = res.answer;
        this.sources = res.sources || [];
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.answer = 'Error: ' + (err?.error?.error || err.message);
        this.loading = false;
      },
    });
  }

  /**
   * Remove a file from selection
   */
  removeFile(file: File) {
    this.selectedFiles = this.selectedFiles.filter((f) => f !== file);
  }
}
