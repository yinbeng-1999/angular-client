import { Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthApiService, CurrentUserResponse } from './auth-api.service';

type FormMode = 'register' | 'login';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authApi = inject(AuthApiService);

  mode: FormMode = 'register';
  busy = false;
  message = '';
  messageIsError = false;
  currentUser: CurrentUserResponse | null = null;
  tokenExpiresIn = 0;

  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(12)]],
  });

  constructor() {
    if (this.authApi.hasToken()) {
      this.loadCurrentUser(false);
    } else {
      this.authApi.refresh().subscribe({
        next: (response) => {
          this.tokenExpiresIn = response.expiresInSeconds;
          this.loadCurrentUser(false);
        },
        error: () => undefined,
      });
    }
  }

  setMode(mode: FormMode): void {
    this.mode = mode;
    this.message = '';
  }

  submit(): void {
    if (this.form.invalid || this.busy) {
      this.form.markAllAsTouched();
      return;
    }

    this.busy = true;
    this.message = '';
    this.currentUser = null;
    const credentials = this.form.getRawValue();

    if (this.mode === 'register') {
      this.authApi.register(credentials).subscribe({
        next: (user) => {
          this.busy = false;
          this.messageIsError = false;
          this.message = `帳號建立成功：${user.email}。切換到「登入」即可取得 token。`;
          this.mode = 'login';
        },
        error: (error: unknown) => this.showError(error),
      });
      return;
    }

    this.authApi.login(credentials).subscribe({
      next: (response) => {
        this.busy = false;
        this.tokenExpiresIn = response.expiresInSeconds;
        this.messageIsError = false;
        this.message = '登入成功，正在用 token 查詢目前使用者…';
        this.loadCurrentUser(true);
      },
      error: (error: unknown) => this.showError(error),
    });
  }

  refreshAccessToken(): void {
    this.authApi.refresh().subscribe({
      next: (response) => {
        this.tokenExpiresIn = response.expiresInSeconds;
        this.messageIsError = false;
        this.message = '更新成功：舊 refresh token 已輪替並失效。';
      },
      error: (error: unknown) => this.showError(error),
    });
  }
  loadCurrentUser(showMessage = true): void {
    this.authApi.currentUser().subscribe({
      next: (user) => {
        this.currentUser = user;
        this.messageIsError = false;
        if (showMessage) this.message = 'Token 驗證成功。';
      },
      error: (error: unknown) => {
        this.currentUser = null;
        this.authApi.logout();
        if (showMessage) this.showError(error);
      },
    });
  }

  logout(): void {
    this.authApi.logout();
    this.currentUser = null;
    this.tokenExpiresIn = 0;
    this.messageIsError = false;
    this.message = '已登出，瀏覽器中的暫存 token 已清除。';
  }

  private showError(error: unknown): void {
    this.busy = false;
    this.messageIsError = true;
    if (error instanceof HttpErrorResponse) {
      const detail = error.error?.detail ?? error.error?.message;
      this.message = detail || `請求失敗（HTTP ${error.status}）。請確認後端有在 localhost:8080 執行。`;
      return;
    }
    this.message = '請求失敗，請稍後再試。';
  }
}


