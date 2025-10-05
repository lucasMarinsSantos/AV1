import inquirer from 'inquirer';
import chalk from 'chalk';
import { PecaService } from '../services/PecaService';
import { TipoPeca } from '../models/enums/TipoPeca';
import { StatusPeca } from '../models/enums/StatusPeca';
import { Validator } from '../utils/Validator';
import { AeronaveService } from '../services/AeronaveService';

export class PecaController {
  public async cadastrarPeca(): Promise<void> {
    console.log(chalk.blue.bold('\n=== CADASTRO DE PECA ===\n'));
    const aeronaves = await AeronaveService.listarTodas();
    if (aeronaves.length === 0) {
      console.log(chalk.yellow('Nenhuma aeronave cadastrada. Cadastre uma aeronave antes.'));
      return;
    }
    const respostas = await inquirer.prompt([
      { type: 'list', name: 'aeronave', message: 'Selecione a aeronave:', choices: aeronaves.map(a => ({ name: `${a.codigo} - ${a.modelo}`, value: a.codigo })) },
      { type: 'input', name: 'nome', message: 'Nome da peça:', validate: (i)=> Validator.isValidNome(i) ? true : 'Nome é obrigatório' },
      { type: 'list', name: 'tipo', message: 'Tipo da peça:', choices: [
        { name: 'Nacional', value: TipoPeca.NACIONAL },
        { name: 'Importada', value: TipoPeca.IMPORTADA }
      ]},
      { type: 'input', name: 'fornecedor', message: 'Fornecedor:', validate: (i)=> i.trim() ? true : 'Fornecedor é obrigatório' },
      { type: 'list', name: 'status', message: 'Status:', choices: [
        { name: 'Em produção', value: StatusPeca.EM_PRODUCAO },
        { name: 'Em transporte', value: StatusPeca.EM_TRANSPORTE },
        { name: 'Pronta', value: StatusPeca.PRONTA }
      ]}
    ]);
    const peca = await PecaService.criarPeca(respostas.nome, respostas.tipo, respostas.fornecedor, respostas.status, respostas.aeronave);
    console.log(chalk.green('\n[SUCESSO] Peça cadastrada e vinculada à aeronave.'));
    console.log(peca.exibirDetalhes());
  }

  public async listarPorAeronave(): Promise<void> {
    const aeronaves = await AeronaveService.listarTodas();
    if (aeronaves.length === 0) {
      console.log(chalk.yellow('Nenhuma aeronave cadastrada.'));
      return;
    }
    const { aeronave } = await inquirer.prompt([
      { type: 'list', name: 'aeronave', message: 'Selecione a aeronave:', choices: aeronaves.map(a => ({ name: `${a.codigo} - ${a.modelo}`, value: a.codigo })) }
    ]);
    const pecas = await PecaService.listarPorAeronave(aeronave);
    if (pecas.length === 0) {
      console.log(chalk.yellow('Nenhuma peça vinculada.'));
      return;
    }
    console.table(pecas.map(p => ({
      Nome: p.nome,
      Tipo: p.tipo,
      Fornecedor: p.fornecedor,
      Status: p.status,
      Registro: p.dataRegistro.toLocaleDateString('pt-BR'),
      Atualizacao: p.dataUltimaAtualizacao.toLocaleDateString('pt-BR')
    })));
  }

  public async atualizarStatus(): Promise<void> {
    const aeronaves = await AeronaveService.listarTodas();
    if (aeronaves.length === 0) {
      console.log(chalk.yellow('Nenhuma aeronave cadastrada.'));
      return;
    }
    const { aeronave } = await inquirer.prompt([
      { type: 'list', name: 'aeronave', message: 'Selecione a aeronave:', choices: aeronaves.map(a => ({ name: `${a.codigo} - ${a.modelo}`, value: a.codigo })) }
    ]);
    const pecas = await PecaService.listarPorAeronave(aeronave);
    if (pecas.length === 0) {
      console.log(chalk.yellow('Nenhuma peça vinculada.'));
      return;
    }
    const { nomePeca, novoStatus } = await inquirer.prompt([
      { type: 'list', name: 'nomePeca', message: 'Selecione a peça:', choices: pecas.map(p => ({ name: p.nome, value: p.nome })) },
      { type: 'list', name: 'novoStatus', message: 'Novo status:', choices: [
        { name: 'Em produção', value: StatusPeca.EM_PRODUCAO },
        { name: 'Em transporte', value: StatusPeca.EM_TRANSPORTE },
        { name: 'Pronta', value: StatusPeca.PRONTA }
      ] }
    ]);
    const ok = await PecaService.atualizarStatusPeca(nomePeca, novoStatus, aeronave);
    console.log(ok ? chalk.green('[SUCESSO] Status atualizado.') : chalk.red('[ERRO] Não foi possível atualizar o status.'));
  }
}
