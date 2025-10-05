import inquirer from 'inquirer';
import chalk from 'chalk';

export class CLIHelper {
    public static async pausar(): Promise<void> {
        await inquirer.prompt([{
            type: 'input',
            name: 'continuar',
            message: 'Pressione ENTER para continuar...'
        }]);
    }

    public static async confirmarAcao(mensagem: string): Promise<boolean> {
        const resposta = await inquirer.prompt([{
            type: 'confirm',
            name: 'confirmar',
            message: mensagem,
            default: false
        }]);
        return resposta.confirmar;
    }

    public static async selecionarOpcao(titulo: string, opcoes: Array<{name: string, value: any}>): Promise<any> {
        const resposta = await inquirer.prompt([{
            type: 'list',
            name: 'opcao',
            message: titulo,
            choices: opcoes
        }]);
        return resposta.opcao;
    }

    public static async obterTexto(mensagem: string, validacao?: (input: string) => boolean | string): Promise<string> {
        const resposta = await inquirer.prompt([{
            type: 'input',
            name: 'valor',
            message: mensagem,
            validate: validacao
        }]);
        return resposta.valor;
    }

    public static async obterNumero(mensagem: string, validacao?: (input: number) => boolean | string): Promise<number> {
        const resposta = await inquirer.prompt([{
            type: 'input',
            name: 'valor',
            message: mensagem,
            validate: (input: string) => {
                const num = parseFloat(input);
                if (isNaN(num)) {
                    return 'Por favor, digite um número válido';
                }
                if (validacao) {
                    return validacao(num);
                }
                return true;
            },
            filter: (input: string) => parseFloat(input)
        }]);
        return resposta.valor as number;
    }

    public static async obterSenha(mensagem: string, validacao?: (input: string) => boolean | string): Promise<string> {
        const resposta = await inquirer.prompt([{
            type: 'password',
            name: 'senha',
            message: mensagem,
            mask: '*',
            validate: validacao
        }]);
        return resposta.senha;
    }

    public static exibirSucesso(mensagem: string): void {
        console.log(chalk.green(`\n[SUCESSO] ${mensagem}`));
    }

    public static exibirErro(mensagem: string): void {
        console.log(chalk.red(`\n[ERRO] ${mensagem}`));
    }

    public static exibirAviso(mensagem: string): void {
        console.log(chalk.yellow(`\n[AVISO] ${mensagem}`));
    }

    public static exibirInfo(mensagem: string): void {
        console.log(chalk.blue(`\n[INFO] ${mensagem}`));
    }

    public static exibirTitulo(titulo: string): void {
        console.log(chalk.blue.bold(`\n=== ${titulo.toUpperCase()} ===\n`));
    }

    public static exibirSeparador(): void {
        console.log(chalk.gray('-'.repeat(80)));
    }

    public static limparTela(): void {
        console.clear();
    }

    public static formatarData(data: Date): string {
        return data.toLocaleDateString('pt-BR');
    }

    public static formatarDataHora(data: Date): string {
        return `${data.toLocaleDateString('pt-BR')} às ${data.toLocaleTimeString('pt-BR')}`;
    }

    public static criarTabela(dados: any[], titulo?: string): void {
        if (titulo) {
            console.log(chalk.blue.bold(`\n${titulo}:`));
        }
        
        if (dados.length === 0) {
            console.log(chalk.yellow('Nenhum dado encontrado.'));
        } else {
            console.table(dados);
            console.log(chalk.green(`\nTotal de registros: ${dados.length}`));
        }
    }
}
