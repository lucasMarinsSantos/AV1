import inquirer from 'inquirer';
import chalk from 'chalk';
import { AeronaveService } from '../services/AeronaveService';
import { TipoAeronave } from '../models/enums/TipoAeronave';
import { Validator } from '../utils/Validator';

export class AeronaveController {
    public async cadastrarAeronave(): Promise<void> {
        console.log(chalk.blue.bold('\n=== CADASTRO DE AERONAVE ===\n'));
        
        try {
            const respostas = await inquirer.prompt([
                {
                    type: 'input',
                    name: 'codigo',
                    message: 'Código da aeronave:',
                    validate: (input) => {
                        if (!Validator.isValidCodigo(input)) {
                            return 'Código deve ter pelo menos 3 caracteres';
                        }
                        return true;
                    }
                },
                {
                    type: 'input',
                    name: 'modelo',
                    message: 'Modelo da aeronave:',
                    validate: (input) => Validator.isValidModelo(input) ? true : 'Modelo é obrigatório'
                },
                {
                    type: 'list',
                    name: 'tipo',
                    message: 'Tipo da aeronave:',
                    choices: [
                        { name: 'Comercial', value: TipoAeronave.COMERCIAL },
                        { name: 'Militar', value: TipoAeronave.MILITAR }
                    ]
                },
                {
                    type: 'input',
                    name: 'capacidade',
                    message: 'Capacidade (número de passageiros):',
                    validate: (input) => {
                        const num = parseInt(input);
                        if (!Validator.isValidCapacidade(num)) {
                            return 'Capacidade deve ser um número inteiro não negativo';
                        }
                        return true;
                    },
                    filter: (input) => parseInt(input)
                },
                {
                    type: 'input',
                    name: 'alcance',
                    message: 'Alcance (em km):',
                    validate: (input) => {
                        const num = parseInt(input);
                        if (!Validator.isValidAlcance(num)) {
                            return 'Alcance deve ser um número inteiro positivo';
                        }
                        return true;
                    },
                    filter: (input) => parseInt(input)
                }
            ]);

            const aeronave = await AeronaveService.criarAeronave(
                respostas.codigo.toUpperCase(),
                respostas.modelo,
                respostas.tipo,
                respostas.capacidade as number,
                respostas.alcance as number
            );

            console.log(chalk.green('\n[SUCESSO] Aeronave cadastrada com sucesso!'));
            console.log(aeronave.exibirDetalhes());
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao cadastrar aeronave:'), (error as Error).message);
        }
    }

    public async listarAeronaves(): Promise<void> {
        console.log(chalk.blue.bold('\n=== LISTA DE AERONAVES ===\n'));

        try {
            const aeronaves = await AeronaveService.listarTodas();

            if (aeronaves.length === 0) {
                console.log(chalk.yellow('Nenhuma aeronave cadastrada.'));
                return;
            }

            console.table(aeronaves.map(aeronave => ({
                Código: aeronave.codigo,
                Modelo: aeronave.modelo,
                Tipo: aeronave.tipo,
                Capacidade: `${aeronave.capacidade} passageiros`,
                Alcance: `${aeronave.alcance} km`,
                'Data Registro': aeronave.dataRegistro.toLocaleDateString('pt-BR')
            })));

            console.log(chalk.green(`\nTotal de aeronaves: ${aeronaves.length}`));
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao listar aeronaves:'), error);
        }
    }

    public async buscarAeronave(): Promise<void> {
        console.log(chalk.blue.bold('\n=== BUSCAR AERONAVE ===\n'));

        try {
            const resposta = await inquirer.prompt([{
                type: 'input',
                name: 'codigo',
                message: 'Digite o código da aeronave:',
                validate: (input) => input.trim() ? true : 'Código é obrigatório'
            }]);

            const aeronave = await AeronaveService.buscarPorCodigo(resposta.codigo.toUpperCase());

            if (aeronave) {
                console.log(chalk.green('\n[SUCESSO] Aeronave encontrada:'));
                console.log(aeronave.exibirDetalhes());
            } else {
                console.log(chalk.yellow(`\n[AVISO] Aeronave com código '${resposta.codigo}' não encontrada.`));
            }
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao buscar aeronave:'), error);
        }
    }

    public async excluirAeronave(): Promise<void> {
        console.log(chalk.blue.bold('\n=== EXCLUIR AERONAVE ===\n'));

        try {
            const aeronaves = await AeronaveService.listarTodas();
            
            if (aeronaves.length === 0) {
                console.log(chalk.yellow('Nenhuma aeronave cadastrada.'));
                return;
            }

            const resposta = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'aeronave',
                    message: 'Selecione a aeronave para excluir:',
                    choices: aeronaves.map(a => ({
                        name: `${a.codigo} - ${a.modelo} (${a.tipo})`,
                        value: a.codigo
                    }))
                },
                {
                    type: 'confirm',
                    name: 'confirmar',
                    message: 'Tem certeza que deseja excluir esta aeronave?',
                    default: false
                }
            ]);

            if (resposta.confirmar) {
                const sucesso = await AeronaveService.excluirAeronave(resposta.aeronave);
                
                if (sucesso) {
                    console.log(chalk.green('\n[SUCESSO] Aeronave excluída com sucesso!'));
                } else {
                    console.log(chalk.red('\n[ERRO] Erro ao excluir aeronave.'));
                }
            } else {
                console.log(chalk.yellow('\n[INFO] Operação cancelada.'));
            }
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao excluir aeronave:'), error);
        }
    }

    public async obterEstatisticas(): Promise<any> {
        return await AeronaveService.obterEstatisticas();
    }
}
