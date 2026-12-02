
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi, afterEach } from 'vitest';
import { of, Subject, throwError } from 'rxjs';

import { Login } from './login';
import { AuthService } from '../../../core/auth/auth.service';
import { LoginResponse } from '../../../core/auth/auth.models';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;

  let authServiceMock: {
    login: ReturnType<typeof vi.fn>;
  };

  let routerMock: {
    navigate: ReturnType<typeof vi.fn>;
  };

  const loginResponse: LoginResponse = {
    token: 'test-token',
    role: 'Administrator',
    name: 'Test User',
    email: 'test@example.com',
    expiresAt: '2026-12-31T00:00:00',
  };

  beforeEach(async () => {
    authServiceMock = {
      login: vi.fn(),
    };

    routerMock = {
      navigate: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        {
          provide: AuthService,
          useValue: authServiceMock,
        },
        {
          provide: Router,
          useValue: routerMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // L01: Component creation
  it('should create the Login component', () => {
    expect(component).toBeTruthy();
  });

  // L02: Initial values
  it('should initialize login fields with empty values', () => {
    expect(component.loginRequest.email).toBe('');
    expect(component.loginRequest.password).toBe('');
    expect(component.isLoading).toBe(false);
    expect(component.errorMessage).toBe('');
  });

  // L03: Submit login credentials
  it('should call AuthService login with entered credentials', () => {
    authServiceMock.login.mockReturnValue(of(loginResponse));

    component.loginRequest = {
      email: 'test@example.com',
      password: 'Password123',
    };

    component.onLogin();

    expect(authServiceMock.login).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'Password123',
    });
  });

  // L04: Administrator login
  it('should navigate to admin dashboard after administrator login', () => {
    authServiceMock.login.mockReturnValue(
      of({
        ...loginResponse,
        role: 'Administrator',
      }),
    );

    component.onLogin();

    expect(routerMock.navigate).toHaveBeenCalledWith([
      '/admin/dashboard',
    ]);
    expect(component.isLoading).toBe(false);
  });

  // L05: Student login
  it('should navigate to student dashboard after student login', () => {
    authServiceMock.login.mockReturnValue(
      of({
        ...loginResponse,
        role: 'Student',
      }),
    );

    component.onLogin();

    expect(routerMock.navigate).toHaveBeenCalledWith([
      '/student/dashboard',
    ]);
    expect(component.isLoading).toBe(false);
  });

  // L06: API error
  it('should display API error message when login fails', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    authServiceMock.login.mockReturnValue(
      throwError(() => ({
        error: {
          detail: 'Invalid email or password.',
        },
      })),
    );

    component.onLogin();

    expect(component.errorMessage).toBe(
      'Invalid email or password.',
    );
    expect(component.isLoading).toBe(false);
  });

  // L07: Generic error
  it('should display fallback message when API error has no message', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    authServiceMock.login.mockReturnValue(
      throwError(() => ({
        error: {},
      })),
    );

    component.onLogin();

    expect(component.errorMessage).toBe(
      'Something went wrong. Please try again.',
    );
  });

  // L08: Loading state
  it('should maintain loading state until login request completes', () => {
    const loginSubject = new Subject<LoginResponse>();

    authServiceMock.login.mockReturnValue(loginSubject);

    component.onLogin();

    expect(component.isLoading).toBe(true);

    loginSubject.next(loginResponse);
    loginSubject.complete();

    expect(component.isLoading).toBe(false);
  });

  // L09: Invalid form
  it('should disable login button when form is invalid', () => {
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');

    expect(button.disabled).toBeTruthy
  });

  // L10: Error message rendering
  it('should display error message in the template', () => {
    component.errorMessage = 'Invalid credentials';

    fixture.detectChanges();

    const errorElement: HTMLElement =
      fixture.nativeElement.querySelector('.alert-danger');

    expect(errorElement).toBeTruthy();
    expect(errorElement.textContent).toContain(
      'Invalid credentials',
    );
  });
});
