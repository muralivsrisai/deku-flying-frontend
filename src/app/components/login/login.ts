import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  isRegister = false;
  fullName = '';
  email = '';
  password = '';
  toast = '';
  error = '';
  showPassword = false;

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.isRegister = params['mode'] === 'signup';
      this.error = '';
      this.cdr.detectChanges();
    });
  }

  submit() {
    this.error = '';
    this.toast = '';

    if (this.isRegister) {
      this.auth.register({ fullName: this.fullName, email: this.email, password: this.password }).subscribe({
        next: () => {
          this.toast = 'Account created! Please sign in.';
          this.isRegister = false;
          this.cdr.detectChanges();
        },
        error: (err) => this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } })
      });
    } else {
      this.auth.login(this.email, this.password).subscribe({
        next: (res) => {
          this.auth.setUser(res);
          this.cdr.detectChanges();
          if (res.role === 'Admin') this.router.navigate(['/admin']);
          else this.router.navigate(['/flights']);
        },
        error: (err) => {
          if (err.status === 401) {
            this.error = err.error?.message || 'Incorrect credentials';
            this.cdr.detectChanges();
          } else {
            this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } });
          }
        }
      });
    }
  }
}
