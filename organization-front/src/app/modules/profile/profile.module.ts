import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { Profile } from './profile';

const routes: Routes = [
  { path: '', title: 'Meu perfil · Organization', component: Profile, canActivate: [authGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class ProfileModule {}
