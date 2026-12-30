import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { Bills } from './bills';

const routes: Routes = [
  { path: '', title: 'Contas · Organization', component: Bills, canActivate: [authGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class BillsModule {}
