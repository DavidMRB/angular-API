import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Todo, TodoCreate, ApiResponse } from '../models/todo.model';

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  private readonly API_BASE_URL = 'https://todoapitest.juansegaliz.com';

  constructor(private http: HttpClient) {}

  getTodos(): Observable<Todo[]> {
    return this.http.get<ApiResponse<Todo[]>>(`${this.API_BASE_URL}/todos`)
      .pipe(map(response => response.data));
  }

  getTodoById(id: number): Observable<Todo> {
    return this.http.get<ApiResponse<Todo>>(`${this.API_BASE_URL}/todos/${id}`)
      .pipe(map(response => response.data));
  }

  createTodo(todo: TodoCreate): Observable<Todo> {
    return this.http.post<ApiResponse<Todo>>(`${this.API_BASE_URL}/todos`, todo)
      .pipe(map(response => response.data));
  }

  updateTodo(id: number, todo: any): Observable<Todo> {
    return this.http.put<ApiResponse<Todo>>(`${this.API_BASE_URL}/todos/${id}`, todo)
      .pipe(map(response => response.data));
  }

  deleteTodo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE_URL}/todos/${id}`);
  }
}