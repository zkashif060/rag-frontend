import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";

@Injectable({ providedIn: 'root' })
export class RagService {
  private base = 'http://localhost:5001/api';

  constructor(private http: HttpClient) {}

  uploadFile(formData: FormData): Observable<any> {
  return this.http.post(`${this.base}/ingest`, formData);
}


  query(q: string, model: string = 'rag', topK: number = 4): Observable<any> {
    return this.http.post(`${this.base}/query`, { query: q, topK, model });
  }
}
