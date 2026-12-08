import { Routes } from '@angular/router';
import { guestGuard } from '@/app/core/guards/auth.guard';
import { Access } from './access/access.component';
import { Login } from './login/login.component';
import { Error } from './error/error.component';
import { Register } from './register/register.component';
import { ForgotPassword } from './forgot-password/forgot-password.component';

import { Verification } from './verification/verification.component';
import { LockScreen } from './lockscreen/lockscreen.component';
import { SessionConflictError } from './session-conflict-error/session-conflict-error.component';

import { LoginComponent as CygnusLoginComponent } from '../../poc/Auth/login/login.component';
import { ResetPasswordPageComponent } from '../../poc/Auth/reset-password/reset-password.component';
import { ForgotPasswordComponent } from '../../poc/Auth/forgot-password/forgot-password.component';
import { NewPassword } from './reset-password/reset-password.component';


export default [
    { path: 'access', component: Access },
    { path: 'error', component: Error },
    // Sign in uses the Cygnus-branded page (poc/Auth/login) with the real auditor login.
    { path: 'login', component: CygnusLoginComponent, canActivate: [guestGuard] },
    // The previous (template) login page, kept reachable for reference.
    { path: 'login-classic', component: Login },
    { path: 'register', component: Register },
    { path: 'forgotpassword', component: ForgotPassword },
    
    { path: 'resetpassword', component: NewPassword },
    { path: 'verification', component: Verification },
    { path: 'lockscreen', component: LockScreen },
    { path: 'session-conflict', component: SessionConflictError },
    // Cygnus-branded auth pages (poc/Auth, shared <app-auth-layout> with the Cygnus logo + background).
    { path: 'cygnus-login', redirectTo: 'login', pathMatch: 'full' },
    { path: 'reset-password', component: ResetPasswordPageComponent },
    { path: 'forgot-password', component: ForgotPasswordComponent },
] as Routes;
