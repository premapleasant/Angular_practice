import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  api = 'http://localhost:5000';

  constructor(private http: HttpClient) {}

  // ✅ Attach JWT token
  getHeaders() {
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      }),
    };
  }

  // ✅ Get all tasks
  getTasks() {
    return this.http.get(`${this.api}/tasks`, this.getHeaders());
  }

  // ✅ Add new task
  addTask(data: any) {
    return this.http.post(`${this.api}/tasks`, data, this.getHeaders());
  }

  // ✅ Update task
  updateTask(id: number, data: any) {
    return this.http.put(`${this.api}/tasks/${id}`, data, this.getHeaders());
  }

  // ✅ Delete task
  deleteTask(id: number) {
    return this.http.delete(`${this.api}/tasks/${id}`, this.getHeaders());
  }
}
