import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { guestGuard } from '../../core/guards/guest.guard';
import { Login } from './login';

const routes: Routes = [
  { path: '', title: 'Entrar · Organization', component: Login, canActivate: [guestGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class LoginModule {}
