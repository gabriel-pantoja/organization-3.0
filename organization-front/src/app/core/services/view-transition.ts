import { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';

/**
 * Para `withViewTransitions`: troca sem animação quando o usuário pede menos movimento (a regra
 * global de CSS não alcança a transição) ou quando a tela é a mesma e só o endereço muda, como o
 * mês em Contas.
 */
export function skipUnwantedTransition({ transition, from, to }: ViewTransitionInfo): void {
  const sameScreen = screenOf(from) === screenOf(to);

  if (sameScreen || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    transition.skipTransition();
  }
}

/** Configuração da rota mais profunda, que identifica a tela aberta. */
function screenOf(snapshot: ActivatedRouteSnapshot): ActivatedRouteSnapshot['routeConfig'] {
  return snapshot.firstChild ? screenOf(snapshot.firstChild) : snapshot.routeConfig;
}
