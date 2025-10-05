import inquirer from 'inquirer';
import chalk from 'chalk';
import { FuncionarioService } from '../services/FuncionarioService';
import { NivelPermissao } from '../models/enums/NivelPermissao';
import { Validator } from '../utils/Validator';

export class FuncionarioController {
    public async cadastrarFuncionario(): Promise<void> {
        console.log(chalk.blue.bold('\n=== CADASTRO DE FUNCIONÁRIO ===\n'));
        
        try {
            const respostas = await inquirer.prompt([
                {
                    type: 'input',
                    name: 'nome',
                    message: 'Nome completo:',
                    validate: (input) => Validator.isValidNome(input) ? true : 'Nome é obrigatório'
                },
                {
                    type: 'input',
                    name: 'telefone',
                    message: 'Telefone:',
                    validate: (input) => Validator.isValidTelefone(input) ? true : 'Telefone deve ter pelo menos 10 dígitos'
                },
                {
                    type: 'input',
                    name: 'endereco',
                    message: 'Endereço:',
                    validate: (input) => input.trim() ? true : 'Endereço é obrigatório'
                },
                {
                    type: 'input',
                    name: 'usuario',
                    message: 'Nome de usuário:',
                    validate: (input) => Validator.isValidUsuario(input) ? true : 'Usuário deve ter pelo menos 3 caracteres'
                },
                {
                    type: 'password',
                    name: 'senha',
                    message: 'Senha:',
                    mask: '*',
                    validate: (input) => Validator.isValidSenha(input) ? true : 'Senha deve ter pelo menos 6 caracteres'
                },
                {
                    type: 'list',
                    name: 'nivelPermissao',
                    message: 'Nível de permissão:',
                    choices: [
                        { name: 'Operador', value: NivelPermissao.OPERADOR },
                        { name: 'Engenheiro', value: NivelPermissao.ENGENHEIRO },
                        { name: 'Administrador', value: NivelPermissao.ADMINISTRADOR }
                    ]
                }
            ]);

            const funcionario = await FuncionarioService.criarFuncionario(
                respostas.nome,
                respostas.telefone,
                respostas.endereco,
                respostas.usuario,
                respostas.senha,
                respostas.nivelPermissao
            );

            console.log(chalk.green('\n[SUCESSO] Funcionário cadastrado com sucesso!'));
            console.log(funcionario.exibirDetalhes());
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao cadastrar funcionário:'), (error as Error).message);
        }
    }

    public async listarFuncionarios(): Promise<void> {
        console.log(chalk.blue.bold('\n=== LISTA DE FUNCIONÁRIOS ===\n'));

        try {
            const funcionarios = await FuncionarioService.listarTodos();

            if (funcionarios.length === 0) {
                console.log(chalk.yellow('Nenhum funcionário cadastrado.'));
                return;
            }

            console.table(funcionarios.map(funcionario => ({
                ID: funcionario.id,
                Nome: funcionario.nome,
                Usuário: funcionario.usuario,
                Nível: funcionario.nivelPermissao,
                Telefone: funcionario.telefone,
                Status: funcionario.ativo ? 'Ativo' : 'Inativo'
            })));

            console.log(chalk.green(`\nTotal de funcionários: ${funcionarios.length}`));
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao listar funcionários:'), error);
        }
    }

    public async buscarFuncionario(): Promise<void> {
        console.log(chalk.blue.bold('\n=== BUSCAR FUNCIONÁRIO ===\n'));

        try {
            const resposta = await inquirer.prompt([{
                type: 'input',
                name: 'usuario',
                message: 'Digite o nome de usuário:',
                validate: (input) => input.trim() ? true : 'Nome de usuário é obrigatório'
            }]);

            const funcionario = await FuncionarioService.buscarPorUsuario(resposta.usuario);

            if (funcionario) {
                console.log(chalk.green('\n[SUCESSO] Funcionário encontrado:'));
                console.log(funcionario.exibirDetalhes());
            } else {
                console.log(chalk.yellow(`\n[AVISO] Funcionário com usuário '${resposta.usuario}' não encontrado.`));
            }
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao buscar funcionário:'), error);
        }
    }

    public async desativarFuncionario(): Promise<void> {
        console.log(chalk.blue.bold('\n=== DESATIVAR FUNCIONÁRIO ===\n'));

        try {
            const funcionarios = await FuncionarioService.listarAtivos();
            
            if (funcionarios.length === 0) {
                console.log(chalk.yellow('Nenhum funcionário ativo encontrado.'));
                return;
            }

            const resposta = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'funcionario',
                    message: 'Selecione o funcionário para desativar:',
                    choices: funcionarios.map(f => ({
                        name: `${f.nome} (${f.usuario}) - ${f.nivelPermissao}`,
                        value: f.id
                    }))
                },
                {
                    type: 'confirm',
                    name: 'confirmar',
                    message: 'Tem certeza que deseja desativar este funcionário?',
                    default: false
                }
            ]);

            if (resposta.confirmar) {
                const sucesso = await FuncionarioService.desativarFuncionario(resposta.funcionario);
                
                if (sucesso) {
                    console.log(chalk.green('\n[SUCESSO] Funcionário desativado com sucesso!'));
                } else {
                    console.log(chalk.red('\n[ERRO] Erro ao desativar funcionário.'));
                }
            } else {
                console.log(chalk.yellow('\n[INFO] Operação cancelada.'));
            }
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao desativar funcionário:'), error);
        }
    }

    public async reativarFuncionario(): Promise<void> {
        console.log(chalk.blue.bold('\n=== REATIVAR FUNCIONÁRIO ===\n'));

        try {
            const todosFunc = await FuncionarioService.listarTodos();
            const funcionarios = todosFunc.filter(f => !f.ativo);
            
            if (funcionarios.length === 0) {
                console.log(chalk.yellow('Nenhum funcionário inativo encontrado.'));
                return;
            }

            const resposta = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'funcionario',
                    message: 'Selecione o funcionário para reativar:',
                    choices: funcionarios.map(f => ({
                        name: `${f.nome} (${f.usuario}) - ${f.nivelPermissao}`,
                        value: f.id
                    }))
                },
                {
                    type: 'confirm',
                    name: 'confirmar',
                    message: 'Tem certeza que deseja reativar este funcionário?',
                    default: false
                }
            ]);

            if (resposta.confirmar) {
                const sucesso = await FuncionarioService.reativarFuncionario(resposta.funcionario);
                
                if (sucesso) {
                    console.log(chalk.green('\n[SUCESSO] Funcionário reativado com sucesso!'));
                } else {
                    console.log(chalk.red('\n[ERRO] Erro ao reativar funcionário.'));
                }
            } else {
                console.log(chalk.yellow('\n[INFO] Operação cancelada.'));
            }
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao reativar funcionário:'), error);
        }
    }

    public async obterEstatisticas(): Promise<any> {
        return await FuncionarioService.obterEstatisticas();
    }
}
