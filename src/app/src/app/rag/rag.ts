import { Component } from '@angular/core';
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
  uploading: boolean = false;

  constructor(private rag: RagService) {}

  /**
   * Handle file selection (multiple allowed)
   */
  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.selectedFiles = Array.from(input.files);
    }
  }

  /**
   * Upload selected files to backend
   */
  upload() {
    if (!this.selectedFiles.length) {
      alert('Please select at least one file.');
      return;
    }

    const formData = new FormData(); // ✅ create FormData first

    this.selectedFiles.forEach((file) => {
      formData.append('files', file, file.name); // ✅ matches backend "files"
    });
    this.rag.uploadFile(formData).subscribe({
      next: (res) => {
        this.ingestResult = res;
        console.log(`✅ Ingested ${res.ingested} chunks (mode: ${res.mode})`);
      },
      error: (err) => {
        console.error(err);
        alert('❌ Upload error: ' + (err?.error?.error || err.message));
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
}
