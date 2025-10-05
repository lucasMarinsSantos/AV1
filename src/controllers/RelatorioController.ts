import inquirer from 'inquirer';
import chalk from 'chalk';
import { AeronaveService } from '../services/AeronaveService';
import { RelatorioService } from '../services/RelatorioService';
import { FileService } from '../services/FileService';

export class RelatorioController {
    public async gerarRelatorio(): Promise<void> {
        console.log(chalk.blue.bold('\n=== GERAR RELATORIO FINAL ===\n'));
        
        const aeronaves = await AeronaveService.listarTodas();
        if (aeronaves.length === 0) {
            console.log(chalk.yellow('Nenhuma aeronave cadastrada.'));
            return;
        }
        
        try {
            const respostas = await inquirer.prompt([
                { 
                    type: 'list', 
                    name: 'aeronave', 
                    message: 'Selecione a aeronave:', 
                    choices: aeronaves.map(a => ({ name: `${a.codigo} - ${a.modelo}`, value: a.codigo })) 
                },
                { type: 'input', name: 'cliente', message: 'Cliente:', validate: (i) => i.trim() ? true : 'Cliente é obrigatório' },
                { 
                    type: 'input', 
                    name: 'dataEntrega', 
                    message: 'Data de entrega (YYYY-MM-DD):', 
                    validate: (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) ? true : 'Formato YYYY-MM-DD' 
                },
                { type: 'input', name: 'observacoes', message: 'Observações (opcional):' },
                { type: 'input', name: 'certificacoes', message: 'Certificações separadas por ; (opcional):' }
            ]);
            
            const aeronave = await AeronaveService.buscarPorCodigo(respostas.aeronave);
            if (!aeronave) {
                console.log(chalk.red('[ERRO] Aeronave não encontrada.'));
                return;
            }
            
            const certificacoes = respostas.certificacoes ? respostas.certificacoes.split(';').map((s: string) => s.trim()).filter(Boolean) : [];
            const dataEntrega = new Date(respostas.dataEntrega + 'T00:00:00.000Z');
            
            const nomeArquivo = await RelatorioService.gerarRelatorioFinal(aeronave, respostas.cliente, dataEntrega, respostas.observacoes, certificacoes);
            
            console.log(chalk.green(`\n[SUCESSO] Relatório gerado: ${nomeArquivo}`));
            
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao gerar relatório:'), error);
        }
    }

    public async listarRelatorios(): Promise<void> {
        console.log(chalk.blue.bold('\n=== RELATORIOS SALVOS ===\n'));
        
        try {
            const relatorios = FileService.listarRelatorios();
            
            if (relatorios.length === 0) {
                console.log(chalk.yellow('Nenhum relatório encontrado.'));
                return;
            }
            
            console.table(relatorios.map((arquivo, index) => ({
                '#': index + 1,
                'Nome do Arquivo': arquivo,
                'Tamanho': this.obterTamanhoArquivo(arquivo)
            })));
            
            console.log(chalk.green(`\nTotal de relatórios: ${relatorios.length}`));
            
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao listar relatórios:'), error);
        }
    }

    public async visualizarRelatorio(): Promise<void> {
        console.log(chalk.blue.bold('\n=== VISUALIZAR RELATORIO ===\n'));
        
        try {
            const relatorios = FileService.listarRelatorios();
            
            if (relatorios.length === 0) {
                console.log(chalk.yellow('Nenhum relatório encontrado.'));
                return;
            }
            
            const resposta = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'arquivo',
                    message: 'Selecione o relatório para visualizar:',
                    choices: relatorios.map(arquivo => ({ name: arquivo, value: arquivo }))
                }
            ]);
            
            const conteudo = await FileService.lerRelatorio(resposta.arquivo);
            
            console.log(chalk.blue.bold('\n=== CONTEUDO DO RELATORIO ===\n'));
            console.log(chalk.white(conteudo));
            console.log(chalk.blue.bold('\n=== FIM DO RELATORIO ===\n'));
            
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao visualizar relatório:'), error);
        }
    }

    public async excluirRelatorio(): Promise<void> {
        console.log(chalk.blue.bold('\n=== EXCLUIR RELATORIO ===\n'));
        
        try {
            const relatorios = FileService.listarRelatorios();
            
            if (relatorios.length === 0) {
                console.log(chalk.yellow('Nenhum relatório encontrado.'));
                return;
            }
            
            const respostas = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'arquivo',
                    message: 'Selecione o relatório para excluir:',
                    choices: relatorios.map(arquivo => ({ name: arquivo, value: arquivo }))
                },
                {
                    type: 'confirm',
                    name: 'confirmar',
                    message: 'Tem certeza que deseja excluir este relatório?',
                    default: false
                }
            ]);
            
            if (respostas.confirmar) {
                const sucesso = await FileService.excluirRelatorio(respostas.arquivo);
                
                if (sucesso) {
                    console.log(chalk.green('\n[SUCESSO] Relatório excluído com sucesso!'));
                } else {
                    console.log(chalk.red('\n[ERRO] Erro ao excluir relatório.'));
                }
            } else {
                console.log(chalk.yellow('\n[INFO] Operação cancelada.'));
            }
            
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao excluir relatório:'), error);
        }
    }

    private obterTamanhoArquivo(nomeArquivo: string): string {
        try {
            const fs = require('fs');
            const path = require('path');
            const caminhoCompleto = path.resolve(process.cwd(), 'src/data/relatorios', nomeArquivo);
            const stats = fs.statSync(caminhoCompleto);
            const tamanhoKB = (stats.size / 1024).toFixed(2);
            return `${tamanhoKB} KB`;
        } catch (error) {
            return 'N/A';
        }
    }
}
