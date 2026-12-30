/** O `whenStable` não espera o que um envio de formulário faz depois da resposta. */
export function afterResponse(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve));
}
