import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { passwordTokenGuard } from '../../core/guards/password-token.guard';
import { NewPassword } from './new-password';

const routes: Routes = [
  {
    path: '',
    title: 'Nova senha · Organization',
    component: NewPassword,
    canActivate: [passwordTokenGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class NewPasswordModule {}
