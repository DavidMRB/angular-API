export interface Todo {
  id: number;
  title: string;
  description: string;
  isCompleted: boolean;
  priority: 1 | 2 | 3;
  dueAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface TodoCreate {
  title: string;
  description: string;
  priority: number;
  dueAt: string;
}

export interface ApiResponse<T> {
  data: T;
}