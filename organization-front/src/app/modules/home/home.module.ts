import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { Home } from './home';

const routes: Routes = [
  { path: '', title: 'Dashboard · Organization', component: Home, canActivate: [authGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class HomeModule {}
