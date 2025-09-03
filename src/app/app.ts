import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { Rag } from './src/app/rag/rag';

@Component({
  selector: 'app-root',
  imports: [Rag],
  templateUrl: './app.html',
  styleUrl: './app.css',
  providers: [HttpClient]
})
export class App {
  protected readonly title = signal('rag-frontend');
}
