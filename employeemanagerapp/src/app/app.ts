import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterOutlet } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';

import { Employee } from './employee';
import { EmployeeService } from './employee-service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  private readonly employeeService = inject(EmployeeService);

  public readonly employees = signal<Employee[]>([]);
  public readonly editEmployee = signal<Employee | null>(null);
  public readonly deleteEmployee = signal<Employee | null>(null);

  public readonly searchKey = signal<string>('');

  public readonly modalMode =
    signal<'add' | 'edit' | 'delete' | null>(null);

  public readonly filteredEmployees = computed(() => {
    const key = this.searchKey().trim().toLowerCase();

    return this.employees().filter(employee =>
      employee.name.toLowerCase().includes(key) ||
      employee.email.toLowerCase().includes(key) ||
      employee.phone.toLowerCase().includes(key) ||
      employee.jobTitle.toLowerCase().includes(key)
    );
  });

  ngOnInit(): void {
    this.getEmployees();
  }

  public getEmployees(): void {
    this.employeeService.getEmployees().subscribe({
      next: (response: Employee[]) => {
        this.employees.set(response);
        console.log(this.employees());
      },
      error: (error: HttpErrorResponse) => {
        alert(error.message);
      }
    });
  }

  public onAddEmployee(addForm: NgForm): void {
    if (addForm.invalid) {
      return;
    }

    this.employeeService.addEmployee(addForm.value).subscribe({
      next: (response: Employee) => {
        console.log(response);
        this.getEmployees();
        addForm.resetForm();
        this.onCloseModal();
      },
      error: (error: HttpErrorResponse) => {
        alert(error.message);
      }
    });
  }

  public onUpdateEmployee(employee: Employee): void {
    this.employeeService.updateEmployee(employee).subscribe({
      next: (response: Employee) => {
        console.log(response);
        this.getEmployees();
        this.onCloseModal();
      },
      error: (error: HttpErrorResponse) => {
        alert(error.message);
      }
    });
  }

  public onDeleteEmployee(employeeId: number): void {
    this.employeeService.deleteEmployee(employeeId).subscribe({
      next: () => {
        this.getEmployees();
        this.onCloseModal();
      },
      error: (error: HttpErrorResponse) => {
        alert(error.message);
      }
    });
  }

  public searchEmployees(key: string): void {
    this.searchKey.set(key);
  }

  public onOpenModal(
    employee: Employee | null,
    mode: 'add' | 'edit' | 'delete'
  ): void {

    this.editEmployee.set(null);
    this.deleteEmployee.set(null);

    if (mode === 'edit' && employee) {
      this.editEmployee.set({ ...employee });
    }

    if (mode === 'delete' && employee) {
      this.deleteEmployee.set(employee);
    }

    this.modalMode.set(mode);
  }

  public onCloseModal(): void {
    this.modalMode.set(null);
    this.editEmployee.set(null);
    this.deleteEmployee.set(null);
  }
}