/** Erro com mensagem amigável, que pode ser mostrada direto para o usuário. */
export class UserError extends Error {
  override name = 'UserError';
}

/** Falha ao falar com um serviço externo (rede, timeout ou resposta inesperada). */
export class NetworkError extends Error {
  override name = 'NetworkError';

  constructor(url: string, options?: ErrorOptions) {
    super(`Falha na requisição para ${url}`, options);
  }
}
