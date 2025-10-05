import inquirer from 'inquirer';
import chalk from 'chalk';
import { TesteService } from '../services/TesteService';
import { AeronaveService } from '../services/AeronaveService';
import { TipoTeste } from '../models/enums/TipoTeste';
import { ResultadoTeste } from '../models/enums/ResultadoTeste';
import { Validator } from '../utils/Validator';

export class TesteController {
    public async cadastrarTeste(): Promise<void> {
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
                type: 'list', 
                name: 'tipo', 
                message: 'Tipo de teste:', 
                choices: [
                    { name: 'Elétrico', value: TipoTeste.ELETRICO },
                    { name: 'Hidráulico', value: TipoTeste.HIDRAULICO },
                    { name: 'Aerodinâmico', value: TipoTeste.AERODINAMICO }
                ]
            },
            { 
                type: 'list', 
                name: 'resultado', 
                message: 'Resultado:', 
                choices: [
                    { name: 'Aprovado', value: ResultadoTeste.APROVADO },
                    { name: 'Reprovado', value: ResultadoTeste.REPROVADO }
                ]
            },
            { 
                type: 'input', 
                name: 'responsavel', 
                message: 'Responsável:', 
                validate: (i: string) => Validator.isValidNome(i) ? true : 'Responsável é obrigatório' 
            },
            { 
                type: 'number', 
                name: 'duracao', 
                message: 'Duração (minutos):', 
                validate: (n: number | undefined) => (n !== undefined && Validator.isValidDuracao(n)) ? true : 'Informe inteiro >= 0' 
            },
            { 
                type: 'input', 
                name: 'observacoes', 
                message: 'Observações (opcional):' 
            },
            { 
                type: 'input', 
                name: 'equipamentos', 
                message: 'Equipamentos separados por ; (opcional):' 
            }
        ]);
        
        const equipamentos = respostas.equipamentos ? respostas.equipamentos.split(';').map((s: string) => s.trim()).filter(Boolean) : [];
        const teste = await TesteService.criarTeste(respostas.aeronave, respostas.tipo, respostas.resultado, respostas.responsavel, respostas.duracao, respostas.observacoes, equipamentos);
        console.log(chalk.green('\n[SUCESSO] Teste registrado.'));
        console.log(teste.exibirDetalhes());
    }

    public async listarPorAeronave(): Promise<void> {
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
        
        const testes = await TesteService.listarPorAeronave(aeronave);
        if (testes.length === 0) {
            console.log(chalk.yellow('Nenhum teste registrado.'));
            return;
        }
        
        console.table(testes.map(t => ({
            Tipo: t.tipo,
            Resultado: t.resultado,
            Data: t.dataExecucao.toLocaleDateString('pt-BR'),
            Responsavel: t.responsavel,
            DuracaoMin: t.duracaoMinutos
        })));
    }
}
