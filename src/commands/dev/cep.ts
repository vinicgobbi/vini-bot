import { fetchJson } from '../../lib/http.js';
import { defineCommand } from '../types.js';

interface BrasilApiCep {
  street?: string;
  neighborhood?: string;
  city: string;
  state: string;
  service: string;
}

export default defineCommand({
  name: 'cep',
  description: 'Mostra informações básicas de um local pelo CEP',
  category: 'Dev',
  options: [{ type: 'string', name: 'cep', description: 'CEP com 8 dígitos', required: true, rest: true }],
  async execute(ctx, args) {
    const numeros = args.requiredString('cep').replace(/\D/g, '');
    if (numeros.length !== 8) {
      await ctx.reply({ content: 'CEP inválido, ele precisa ter 8 dígitos.', ephemeral: true });
      return;
    }

    await ctx.deferReply();
    const dados = await fetchJson<BrasilApiCep>(`https://brasilapi.com.br/api/cep/v2/${numeros}`, {
      errorMessages: { 404: 'CEP não encontrado.' },
    });

    const linhas = [`**CEP**: ${numeros.slice(0, 5)}-${numeros.slice(5)}`];
    if (dados.street) linhas.push(`**Logradouro**: ${dados.street}`);
    if (dados.neighborhood) linhas.push(`**Bairro**: ${dados.neighborhood}`);
    linhas.push(`**Cidade**: ${dados.city} - ${dados.state}`);
    linhas.push(`-# Disponibilizado por: ${dados.service}`);
    await ctx.reply(linhas.join('\n'));
  },
});
