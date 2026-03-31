import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/services/auth.service';
import { BehaviorSubject } from 'rxjs';
import { EmployeeService } from 'src/app/services/employeeService';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [CommonModule, SharedModule, RouterModule],
  templateUrl: './sign-in.component.html',
  styleUrls: ['./sign-in.component.scss']
})
export default class SignInComponent implements OnInit {
  loginForm: FormGroup;
  errorMessage: string | null = null;
  showPassword: boolean = false;
  //userId:any;

  private userRoleSubject = new BehaviorSubject<string | null>(null);
  userRole$ = this.userRoleSubject.asObservable();

  
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private empService:EmployeeService
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }


  ngOnInit(): void {
    // this.userId = this.authService.getIdFromToken();
    // console.log(this.userId,'user idd')
  }

    togglePasswordVisibility() {
  this.showPassword = !this.showPassword;
}

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.authService.login(this.loginForm.value).subscribe(
        (res) => {
          console.log(res)
          localStorage.setItem('authToken', res.token);
          this.router.navigate(['/user-dashboard']);

         

        },
        (error) => {
          console.log(error.error.message)
          this.errorMessage = error.error.message || 'Login failed';
        }
      );
    }
  }
}
