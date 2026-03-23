import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {

  // ✅ User Model
  user = {
    name: '',
    email: '',
    password: ''
  };

  // ✅ Error Message
  error: string = '';

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  // ✅ Register Function
  register() {

    // 🔴 Validation
    if (!this.user.name || !this.user.email || !this.user.password) {
      this.error = "All fields are required!";
      return;
    }

    // 🔴 Email Validation
    if (!this.user.email.includes('@')) {
      this.error = "Invalid email format!";
      return;
    }

    // 🔴 Password Validation
    if (this.user.password.length < 6) {
      this.error = "Password must be at least 6 characters!";
      return;
    }

    // ✅ Clear error before API call
    this.error = '';

    // ✅ API Call
    this.auth.register(this.user).subscribe({
      next: (res) => {
        alert("Registered Successfully ✅");
        this.router.navigate(['/']);
      },
      error: (err) => {
        console.error(err);
        this.error = err.error?.message || "Registration failed!";
      }
    });
  }
}