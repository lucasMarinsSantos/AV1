import inquirer from 'inquirer';
import chalk from 'chalk';
import { EtapaService } from '../services/EtapaService';
import { AeronaveService } from '../services/AeronaveService';
import { FuncionarioService } from '../services/FuncionarioService';
import { StatusEtapa } from '../models/enums/StatusEtapa';
import { Etapa } from '../models/Etapa';
import { Funcionario } from '../models/Funcionario';

export class EtapaController {
    public async criarEtapa(): Promise<void> {
        const aeronaves = await AeronaveService.listarTodas();
        if (aeronaves.length === 0) {
            console.log(chalk.yellow('Nenhuma aeronave cadastrada.'));
            return;
        }
        
        const respostas = await inquirer.prompt([
            { 
                type: 'list', 
                name: 'aeronave', 
                message: 'Selecione a aeronave:', 
                choices: aeronaves.map(a => ({ name: `${a.codigo} - ${a.modelo}`, value: a.codigo })) 
            },
            { 
                type: 'input', 
                name: 'nome', 
                message: 'Nome da etapa:' 
            },
            { 
                type: 'number', 
                name: 'ordem', 
                message: 'Ordem (número inteiro):', 
                validate: (n: number | undefined) => (n !== undefined && Number.isInteger(n) && n > 0) ? true : 'Informe inteiro > 0' 
            },
            { 
                type: 'input', 
                name: 'prazo', 
                message: 'Prazo (YYYY-MM-DD):', 
                validate: (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) ? true : 'Formato YYYY-MM-DD' 
            },
            { 
                type: 'input', 
                name: 'observacoes', 
                message: 'Observações (opcional):' 
            }
        ]);
        
        const prazo = new Date(respostas.prazo + 'T00:00:00.000Z');
        const etapa = await EtapaService.criarEtapa(respostas.nome, prazo, respostas.ordem, respostas.observacoes, respostas.aeronave);
        console.log(chalk.green('\n[SUCESSO] Etapa criada.'));
        console.log(etapa.exibirDetalhes());
    }

    public async listarEtapas(): Promise<void> {
        const aeronaves = await AeronaveService.listarTodas();
        if (aeronaves.length === 0) {
            console.log(chalk.yellow('Nenhuma aeronave cadastrada.'));
            return;
        }
        
        const { aeronave } = await inquirer.prompt([
            { 
                type: 'list', 
                name: 'aeronave', 
                message: 'Selecione a aeronave:', 
                choices: aeronaves.map(a => ({ name: `${a.codigo} - ${a.modelo}`, value: a.codigo })) 
            }
        ]);
        
        const etapas = await EtapaService.listarPorAeronave(aeronave);
        if (etapas.length === 0) {
            console.log(chalk.yellow('Nenhuma etapa cadastrada.'));
            return;
        }
        
        console.table(etapas.map(e => ({
            Nome: e.nome,
            Ordem: e.ordem,
            Status: e.status,
            Prazo: e.prazo.toLocaleDateString('pt-BR')
        })));
    }

    public async iniciarEtapa(): Promise<void> {
        const aeronaves = await AeronaveService.listarTodas();
        if (aeronaves.length === 0) {
            console.log(chalk.yellow('Nenhuma aeronave cadastrada.'));
            return;
        }
        
        const { aeronave, ordem } = await inquirer.prompt([
            { 
                type: 'list', 
                name: 'aeronave', 
                message: 'Selecione a aeronave:', 
                choices: aeronaves.map(a => ({ name: `${a.codigo} - ${a.modelo}`, value: a.codigo })) 
            },
            { 
                type: 'number', 
                name: 'ordem', 
                message: 'Ordem da etapa a iniciar:', 
                validate: (n: number | undefined) => (n !== undefined && Number.isInteger(n) && n > 0) ? true : 'Informe inteiro > 0' 
            }
        ]);
        
        try {
            const ok = await EtapaService.iniciarEtapa(aeronave, ordem);
            console.log(ok ? chalk.green('[SUCESSO] Etapa iniciada.') : chalk.red('[ERRO] Não foi possível iniciar.'));
        } catch (e: any) {
            console.log(chalk.red(`[ERRO] ${e.message}`));
        }
    }

    public async finalizarEtapa(): Promise<void> {
        const aeronaves = await AeronaveService.listarTodas();
        if (aeronaves.length === 0) {
            console.log(chalk.yellow('Nenhuma aeronave cadastrada.'));
            return;
        }
        
        const { aeronave, ordem } = await inquirer.prompt([
            { 
                type: 'list', 
                name: 'aeronave', 
                message: 'Selecione a aeronave:', 
                choices: aeronaves.map(a => ({ name: `${a.codigo} - ${a.modelo}`, value: a.codigo })) 
            },
            { 
                type: 'number', 
                name: 'ordem', 
                message: 'Ordem da etapa a finalizar:', 
                validate: (n: number | undefined) => (n !== undefined && Number.isInteger(n) && n > 0) ? true : 'Informe inteiro > 0' 
            }
        ]);
        
        const ok = await EtapaService.finalizarEtapa(aeronave, ordem);
        console.log(ok ? chalk.green('[SUCESSO] Etapa finalizada.') : chalk.red('[ERRO] Não foi possível finalizar.'));
    }

    public async associarFuncionarioEtapa(): Promise<void> {
        console.log(chalk.blue.bold('\n=== ASSOCIAR FUNCIONÁRIO À ETAPA ===\n'));
        
        try {
            const aeronaves = await AeronaveService.listarTodas();
            if (aeronaves.length === 0) {
                console.log(chalk.yellow('Nenhuma aeronave cadastrada.'));
                return;
            }
            
            const funcionarios = await FuncionarioService.listarAtivos();
            if (funcionarios.length === 0) {
                console.log(chalk.yellow('Nenhum funcionário ativo encontrado.'));
                return;
            }
            
            const aeronaveEscolha = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'aeronave',
                    message: 'Selecione a aeronave:',
                    choices: aeronaves.map(a => ({ name: `${a.codigo} - ${a.modelo}`, value: a.codigo }))
                }
            ]);
            
            const etapas = await EtapaService.listarPorAeronave(aeronaveEscolha.aeronave);
            if (etapas.length === 0) {
                console.log(chalk.yellow('Nenhuma etapa cadastrada para esta aeronave.'));
                return;
            }
            
            const respostas = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'etapa',
                    message: 'Selecione a etapa:',
                    choices: etapas.map((e: Etapa) => ({ name: `${e.nome} (Ordem: ${e.ordem})`, value: e.ordem }))
                },
                {
                    type: 'list',
                    name: 'funcionario',
                    message: 'Selecione o funcionário:',
                    choices: funcionarios.map(f => ({ name: `${f.nome} - ${f.nivelPermissao}`, value: f.id }))
                }
            ]);
            
            const sucesso = await EtapaService.associarFuncionario(aeronaveEscolha.aeronave, respostas.etapa, respostas.funcionario);
            
            if (sucesso) {
                console.log(chalk.green('\n[SUCESSO] Funcionário associado à etapa com sucesso!'));
            } else {
                console.log(chalk.yellow('\n[AVISO] Funcionário já estava associado à etapa.'));
            }
            
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao associar funcionário:'), (error as Error).message);
        }
    }

    public async removerFuncionarioEtapa(): Promise<void> {
        console.log(chalk.blue.bold('\n=== REMOVER FUNCIONÁRIO DA ETAPA ===\n'));
        
        try {
            const aeronaves = await AeronaveService.listarTodas();
            if (aeronaves.length === 0) {
                console.log(chalk.yellow('Nenhuma aeronave cadastrada.'));
                return;
            }
            
            const aeronaveEscolha = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'aeronave',
                    message: 'Selecione a aeronave:',
                    choices: aeronaves.map(a => ({ name: `${a.codigo} - ${a.modelo}`, value: a.codigo }))
                }
            ]);
            
            const etapas = await EtapaService.listarPorAeronave(aeronaveEscolha.aeronave);
            if (etapas.length === 0) {
                console.log(chalk.yellow('Nenhuma etapa cadastrada para esta aeronave.'));
                return;
            }
            
            const etapaEscolha = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'etapa',
                    message: 'Selecione a etapa:',
                    choices: etapas.map((e: Etapa) => ({ name: `${e.nome} (Ordem: ${e.ordem})`, value: e.ordem }))
                }
            ]);
            
            const funcionariosNaEtapa = await EtapaService.listarFuncionarios(aeronaveEscolha.aeronave, etapaEscolha.etapa);
            
            if (funcionariosNaEtapa.length === 0) {
                console.log(chalk.yellow('Nenhum funcionário associado a esta etapa.'));
                return;
            }
            
            const funcionarioEscolha = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'funcionario',
                    message: 'Selecione o funcionário para remover:',
                    choices: funcionariosNaEtapa.map((f: Funcionario) => ({ name: `${f.nome} - ${f.nivelPermissao}`, value: f.id }))
                }
            ]);
            
            const sucesso = await EtapaService.removerFuncionario(aeronaveEscolha.aeronave, etapaEscolha.etapa, funcionarioEscolha.funcionario);
            
            if (sucesso) {
                console.log(chalk.green('\n[SUCESSO] Funcionário removido da etapa com sucesso!'));
            } else {
                console.log(chalk.red('\n[ERRO] Não foi possível remover o funcionário.'));
            }
            
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao remover funcionário:'), (error as Error).message);
        }
    }

    public async listarFuncionariosEtapa(): Promise<void> {
        console.log(chalk.blue.bold('\n=== FUNCIONÁRIOS DA ETAPA ===\n'));
        
        try {
            const aeronaves = await AeronaveService.listarTodas();
            if (aeronaves.length === 0) {
                console.log(chalk.yellow('Nenhuma aeronave cadastrada.'));
                return;
            }
            
            const aeronaveEscolha = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'aeronave',
                    message: 'Selecione a aeronave:',
                    choices: aeronaves.map(a => ({ name: `${a.codigo} - ${a.modelo}`, value: a.codigo }))
                }
            ]);
            
            const etapas = await EtapaService.listarPorAeronave(aeronaveEscolha.aeronave);
            if (etapas.length === 0) {
                console.log(chalk.yellow('Nenhuma etapa cadastrada para esta aeronave.'));
                return;
            }
            
            const etapaEscolha = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'etapa',
                    message: 'Selecione a etapa:',
                    choices: etapas.map((e: Etapa) => ({ name: `${e.nome} (Ordem: ${e.ordem})`, value: e.ordem }))
                }
            ]);
            
            const funcionarios = await EtapaService.listarFuncionarios(aeronaveEscolha.aeronave, etapaEscolha.etapa);
            
            if (funcionarios.length === 0) {
                console.log(chalk.yellow('Nenhum funcionário associado a esta etapa.'));
                return;
            }
            
            console.table(funcionarios.map((funcionario: Funcionario) => ({
                ID: funcionario.id,
                Nome: funcionario.nome,
                'Nível': funcionario.nivelPermissao,
                Telefone: funcionario.telefone,
                Status: funcionario.ativo ? 'Ativo' : 'Inativo'
            })));
            
            console.log(chalk.green(`\nTotal de funcionários: ${funcionarios.length}`));
            
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao listar funcionários:'), (error as Error).message);
        }
    }
}
