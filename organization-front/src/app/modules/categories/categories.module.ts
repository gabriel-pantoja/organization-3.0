import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { Categories } from './categories';

const routes: Routes = [
  { path: '', title: 'Categorias · Organization', component: Categories, canActivate: [authGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class CategoriesModule {}
