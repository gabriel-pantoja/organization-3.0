import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { BillForm } from './bill-form';

const routes: Routes = [
  { path: '', title: 'Débito · Organization', component: BillForm, canActivate: [authGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class BillFormModule {}
