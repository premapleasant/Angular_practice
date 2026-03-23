import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {

  // ✅ User Model
  user = {
    email: '',
    password: ''
  };

  // ✅ Error Message
  error: string = '';

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  // ✅ Login Function
  login() {

    // 🔴 Validation
    if (!this.user.email || !this.user.password) {
      this.error = "Email and Password are required!";
      return;
    }

    // 🔴 Email format check
    if (!this.user.email.includes('@')) {
      this.error = "Invalid email format!";
      return;
    }

    // ✅ Clear error
    this.error = '';

    // ✅ API Call
    this.auth.login(this.user).subscribe({
      next: (res: any) => {
        // Save token
        localStorage.setItem('token', res.token);

        alert("Login Successful ✅");
        localStorage.setItem('user', JSON.stringify(res.user));
        // Redirect
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        console.error(err);
        this.error = err.error?.message || "Login failed!";
      }
    });
  }

  
}