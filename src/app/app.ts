import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService } from './services/todo.service';
import { Todo } from './models/todo.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  // Estado de la aplicación
  todos: Todo[] = [];
  loading = true;
  
  // Mensajes
  errorMessage = '';
  successMessage = '';
  showError = false;
  showSuccess = false;
  
  // Búsqueda
  searchId: number | null = null;
  searchResult: Todo | null = null;
  searchError = '';
  showSearchResult = false;
  
  // Formulario de creación
  createForm = {
    title: '',
    description: '',
    priority: 1,
    dueAt: ''
  };
  
  // Modal de edición
  showEditModal = false;
  editForm = {
    id: 0,
    title: '',
    description: '',
    isCompleted: false,
    priority: 1,
    dueAt: ''
  };
  
  // Modal de vista
  showViewModal = false;
  viewTodo: Todo | null = null;

  constructor(private todoService: TodoService) {}

  ngOnInit(): void {
    this.loadTodos();
  }

  // Cargar todos
  loadTodos(): void {
    this.loading = true;
    this.todoService.getTodos().subscribe({
      next: (data) => {
        this.todos = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.showErrorMessage('Error al cargar los todos');
        this.loading = false;
      }
    });
  }

  // Buscar por ID
  searchTodo(): void {
    if (!this.searchId) return;

    this.todoService.getTodoById(this.searchId).subscribe({
      next: (data) => {
        this.searchResult = data;
        this.searchError = '';
        this.showSearchResult = true;
        this.showSuccessMessage(`Todo con ID ${this.searchId} encontrado exitosamente`);
      },
      error: (error) => {
        this.searchResult = null;
        this.searchError = `No se encontró ningún todo con el ID ${this.searchId}`;
        this.showSearchResult = true;
        this.showErrorMessage(this.searchError);
      }
    });
  }

  // Crear todo
  createTodo(): void {
    if (!this.createForm.title.trim()) {
      this.showErrorMessage('El título es requerido');
      return;
    }

    const todoData = {
      title: this.createForm.title.trim(),
      description: this.createForm.description.trim(),
      priority: this.createForm.priority,
      dueAt: this.createForm.dueAt || new Date().toISOString()
    };

    this.todoService.createTodo(todoData).subscribe({
      next: (data) => {
        this.showSuccessMessage(`✅ Todo creado exitosamente con ID: ${data.id}`);
        this.loadTodos();
        this.resetCreateForm();
      },
      error: (error) => {
        console.error('Error:', error);
        this.showErrorMessage('Error al crear el todo');
      }
    });
  }

  // Abrir modal de edición
  openEditModal(todo: Todo): void {
    this.editForm = {
      id: todo.id,
      title: todo.title,
      description: todo.description,
      isCompleted: todo.isCompleted,
      priority: todo.priority,
      dueAt: this.toLocalDateTime(todo.dueAt)
    };
    this.showEditModal = true;
  }

  // Actualizar todo
  updateTodo(): void {
    const todoData = {
      title: this.editForm.title.trim(),
      description: this.editForm.description.trim(),
      isCompleted: this.editForm.isCompleted,
      priority: this.editForm.priority,
      dueAt: new Date(this.editForm.dueAt).toISOString()
    };

    this.todoService.updateTodo(this.editForm.id, todoData).subscribe({
      next: () => {
        this.showSuccessMessage('✅ Todo actualizado exitosamente');
        this.loadTodos();
        this.closeEditModal();
      },
      error: (error) => {
        console.error('Error:', error);
        this.showErrorMessage('Error al actualizar el todo');
      }
    });
  }

  // Eliminar todo
  deleteTodo(id: number): void {
    if (!confirm('¿Estás seguro de eliminar este todo?')) return;

    this.todoService.deleteTodo(id).subscribe({
      next: () => {
        this.showSuccessMessage('✅ Todo eliminado exitosamente');
        this.loadTodos();
      },
      error: (error) => {
        console.error('Error:', error);
        this.showErrorMessage('Error al eliminar el todo');
      }
    });
  }

  // Toggle completado
  toggleComplete(todo: Todo): void {
    const updateData = {
      title: todo.title,
      description: todo.description,
      isCompleted: !todo.isCompleted,
      priority: todo.priority,
      dueAt: todo.dueAt
    };

    this.todoService.updateTodo(todo.id, updateData).subscribe({
      next: () => {
        this.loadTodos();
      },
      error: (error) => {
        console.error('Error:', error);
        this.showErrorMessage('Error al actualizar el todo');
      }
    });
  }

  // Ver detalle
  viewTodoDetail(id: number): void {
    this.todoService.getTodoById(id).subscribe({
      next: (data) => {
        this.viewTodo = data;
        this.showViewModal = true;
      },
      error: (error) => {
        console.error('Error:', error);
        this.showErrorMessage('Error al cargar el detalle del todo');
      }
    });
  }

  // Cerrar modales
  closeEditModal(): void {
    this.showEditModal = false;
  }

  closeViewModal(): void {
    this.showViewModal = false;
    this.viewTodo = null;
  }

  // Reset formulario de creación
  resetCreateForm(): void {
    this.createForm = {
      title: '',
      description: '',
      priority: 1,
      dueAt: ''
    };
  }

  // Utilidades
  getPriorityColor(priority: number): string {
    switch (priority) {
      case 3: return 'bg-red-100 text-red-800';
      case 2: return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-green-100 text-green-800';
    }
  }

  getPriorityLabel(priority: number): string {
    switch (priority) {
      case 3: return 'Alta';
      case 2: return 'Media';
      default: return 'Baja';
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  toLocalDateTime(dateString: string): string {
    const date = new Date(dateString);
    const offset = date.getTimezoneOffset() * 60000;
    const localDate = new Date(date.getTime() - offset);
    return localDate.toISOString().slice(0, 16);
  }

  // Mensajes
  showErrorMessage(message: string): void {
    this.errorMessage = message;
    this.showError = true;
    setTimeout(() => {
      this.showError = false;
    }, 5000);
  }

  showSuccessMessage(message: string): void {
    this.successMessage = message;
    this.showSuccess = true;
    setTimeout(() => {
      this.showSuccess = false;
    }, 3000);
  }
}