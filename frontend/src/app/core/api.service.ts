import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from './environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  get<T>(ruta: string, parametros?: Record<string, string>) {
    let params = new HttpParams();
    Object.entries(parametros || {}).forEach(([clave, valor]) => {
      if (valor) params = params.set(clave, valor);
    });
    return this.http.get<T>(`${environment.apiUrl}${ruta}`, { params });
  }

  post<T>(ruta: string, datos: unknown) {
    return this.http.post<T>(`${environment.apiUrl}${ruta}`, datos);
  }

  patch<T>(ruta: string, datos: unknown) {
    return this.http.patch<T>(`${environment.apiUrl}${ruta}`, datos);
  }

  put<T>(ruta: string, datos: unknown) {
    return this.http.put<T>(`${environment.apiUrl}${ruta}`, datos);
  }

  delete<T>(ruta: string) {
    return this.http.delete<T>(`${environment.apiUrl}${ruta}`);
  }
}
