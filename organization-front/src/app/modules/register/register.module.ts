import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { guestGuard } from '../../core/guards/guest.guard';
import { Register } from './register';

const routes: Routes = [
  { path: '', title: 'Criar conta · Organization', component: Register, canActivate: [guestGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class RegisterModule {}
