import inquirer from 'inquirer';
import chalk from 'chalk';
import { FuncionarioService } from '../services/FuncionarioService';
import { NivelPermissao } from '../models/enums/NivelPermissao';
import { AeronaveController } from '../controllers/AeronaveController';
import { FuncionarioController } from '../controllers/FuncionarioController';
import { AuthController } from '../controllers/AuthController';
import { PecaController } from '../controllers/PecaController';
import { EtapaController } from '../controllers/EtapaController';
import { TesteController } from '../controllers/TesteController';
import { RelatorioController } from '../controllers/RelatorioController';


export class CLIMenu {
    private readonly aeronaveController: AeronaveController;
    private readonly funcionarioController: FuncionarioController;
    private readonly authController: AuthController;
    private readonly pecaController: PecaController;
    private readonly etapaController: EtapaController;
    private readonly testeController: TesteController;
    private readonly relatorioController: RelatorioController;


    constructor() {
        this.aeronaveController = new AeronaveController();
        this.funcionarioController = new FuncionarioController();
        this.authController = new AuthController();
        this.pecaController = new PecaController();
        this.etapaController = new EtapaController();
        this.testeController = new TesteController();
        this.relatorioController = new RelatorioController();
    }


    public async iniciar(): Promise<void> {
        const usuarioLogado = await this.authController.realizarLogin();
        if (!usuarioLogado) {
            console.log(chalk.red('Falha na autenticação. Encerrando sistema.'));
            return;
        }


        console.log(chalk.green(`\nBem-vindo, ${usuarioLogado.nome}!`));
        console.log(chalk.blue(`Nível de acesso: ${usuarioLogado.nivelPermissao}\n`));


        await this.exibirMenuPrincipal();
    }


    private async exibirMenuPrincipal(): Promise<void> {
        while (true) {
            console.clear();
            console.log(chalk.blue.bold('=== MENU PRINCIPAL - AEROCODE CLI ===\n'));


            const funcionarioLogado = FuncionarioService.getFuncionarioLogado();
            if (funcionarioLogado) {
                console.log(chalk.green(`Usuário: ${funcionarioLogado.nome} (${funcionarioLogado.nivelPermissao})\n`));
            }


            const opcoes = [
                { name: 'Gestão de Aeronaves', value: 'aeronaves' },
                { name: 'Gestão de Peças', value: 'pecas' },
                { name: 'Gestão de Etapas', value: 'etapas' },
                { name: 'Gestão de Testes', value: 'testes' },
                { name: 'Relatórios', value: 'relatorios' },
                { name: 'Gestão de Funcionários', value: 'funcionarios' },
                { name: 'Estatísticas', value: 'estatisticas' },
                { name: 'Alterar Senha', value: 'alterar-senha' },
                { name: 'Logout', value: 'logout' },
                { name: 'Sair', value: 'sair' }
            ];


            const resposta = await inquirer.prompt([{
                type: 'list',
                name: 'opcao',
                message: 'Selecione uma opção:',
                choices: opcoes
            }]);


            switch (resposta.opcao) {
                case 'aeronaves':
                    await this.menuAeronaves();
                    break;


                case 'pecas':
                    await this.menuPecas();
                    break;


                case 'etapas':
                    if (FuncionarioService.verificarPermissao(NivelPermissao.ENGENHEIRO)) {
                        await this.menuEtapas();
                    } else {
                        console.log(chalk.red('Acesso negado. Requer Engenheiro ou Administrador.'));
                        await this.pausar();
                    }
                    break;


                case 'testes':
                    if (FuncionarioService.verificarPermissao(NivelPermissao.OPERADOR)) {
                        await this.menuTestes();
                    } else {
                        console.log(chalk.red('Acesso negado.'));
                        await this.pausar();
                    }
                    break;


                case 'relatorios':
                    if (FuncionarioService.verificarPermissao(NivelPermissao.ENGENHEIRO)) {
                        await this.menuRelatorios();
                    } else {
                        console.log(chalk.red('Acesso negado. Requer Engenheiro ou Administrador.'));
                        await this.pausar();
                    }
                    break;


                case 'funcionarios':
                    if (FuncionarioService.verificarPermissao(NivelPermissao.ADMINISTRADOR)) {
                        await this.menuFuncionarios();
                    } else {
                        console.log(chalk.red('Acesso negado. Apenas administradores podem gerenciar funcionários.'));
                        await this.pausar();
                    }
                    break;


                case 'estatisticas':
                    await this.exibirEstatisticas();
                    break;


                case 'alterar-senha':
                    await this.authController.alterarSenha();
                    await this.pausar();
                    break;


                case 'logout':
                    await this.authController.logout();
                    await this.iniciar();
                    return;


                case 'sair':
                    console.log(chalk.green('Obrigado por usar o Aerocode CLI!'));
                    process.exit(0);
            }
        }
    }


    private async menuAeronaves(): Promise<void> {
        const opcoes = [
            { name: 'Listar Aeronaves', value: 'listar' },
            { name: 'Buscar Aeronave', value: 'buscar' },
            { name: 'Voltar', value: 'voltar' }
        ];
        
        if (FuncionarioService.verificarPermissao(NivelPermissao.ENGENHEIRO)) {
            opcoes.splice(0, 0, { name: 'Cadastrar Nova Aeronave', value: 'cadastrar' });
            opcoes.splice(-1, 0, { name: 'Excluir Aeronave', value: 'excluir' });
        }


        const resposta = await inquirer.prompt([{
            type: 'list',
            name: 'opcao',
            message: 'Gestão de Aeronaves - Selecione uma opção:',
            choices: opcoes
        }]);


        switch (resposta.opcao) {
            case 'cadastrar':
                await this.aeronaveController.cadastrarAeronave();
                break;
            case 'listar':
                await this.aeronaveController.listarAeronaves();
                break;
            case 'buscar':
                await this.aeronaveController.buscarAeronave();
                break;
            case 'excluir':
                if (FuncionarioService.verificarPermissao(NivelPermissao.ADMINISTRADOR)) {
                    await this.aeronaveController.excluirAeronave();
                } else {
                    console.log(chalk.red('Acesso negado. Apenas administradores podem excluir aeronaves.'));
                }
                break;
            case 'voltar':
                return;
        }


        if (resposta.opcao !== 'voltar') {
            await this.pausar();
            await this.menuAeronaves();
        }
    }


    private async menuPecas(): Promise<void> {
        const opcoes = [
            { name: 'Cadastrar Peça', value: 'cadastrar' },
            { name: 'Listar Peças por Aeronave', value: 'listar-por-aeronave' },
            { name: 'Atualizar Status de Peça', value: 'atualizar-status' },
            { name: 'Voltar', value: 'voltar' }
        ];


        const { opcao } = await inquirer.prompt([{ type: 'list', name: 'opcao', message: 'Gestão de Peças:', choices: opcoes }]);


        switch (opcao) {
            case 'cadastrar': await this.pecaController.cadastrarPeca(); break;
            case 'listar-por-aeronave': await this.pecaController.listarPorAeronave(); break;
            case 'atualizar-status': await this.pecaController.atualizarStatus(); break;
            case 'voltar': return;
        }


        if (opcao !== 'voltar') { await this.pausar(); await this.menuPecas(); }
    }


    private async menuEtapas(): Promise<void> {
        const opcoes = [
            { name: 'Criar Etapa', value: 'criar' },
            { name: 'Listar Etapas por Aeronave', value: 'listar' },
            { name: 'Iniciar Etapa', value: 'iniciar' },
            { name: 'Finalizar Etapa', value: 'finalizar' },
            { name: 'Associar Funcionário', value: 'associar-funcionario' },
            { name: 'Remover Funcionário', value: 'remover-funcionario' },
            { name: 'Listar Funcionários da Etapa', value: 'listar-funcionarios' },
            { name: 'Voltar', value: 'voltar' }
        ];


        const { opcao } = await inquirer.prompt([{ type: 'list', name: 'opcao', message: 'Gestão de Etapas:', choices: opcoes }]);


        switch (opcao) {
            case 'criar': await this.etapaController.criarEtapa(); break;
            case 'listar': await this.etapaController.listarEtapas(); break;
            case 'iniciar': await this.etapaController.iniciarEtapa(); break;
            case 'finalizar': await this.etapaController.finalizarEtapa(); break;
            case 'associar-funcionario': await this.etapaController.associarFuncionarioEtapa(); break;
            case 'remover-funcionario': await this.etapaController.removerFuncionarioEtapa(); break;
            case 'listar-funcionarios': await this.etapaController.listarFuncionariosEtapa(); break;
            case 'voltar': return;
        }


        if (opcao !== 'voltar') { await this.pausar(); await this.menuEtapas(); }
    }


    private async menuTestes(): Promise<void> {
        const opcoes = [
            { name: 'Cadastrar Teste', value: 'cadastrar' },
            { name: 'Listar Testes por Aeronave', value: 'listar' },
            { name: 'Voltar', value: 'voltar' }
        ];


        const { opcao } = await inquirer.prompt([{ type: 'list', name: 'opcao', message: 'Gestão de Testes:', choices: opcoes }]);


        switch (opcao) {
            case 'cadastrar': await this.testeController.cadastrarTeste(); break;
            case 'listar': await this.testeController.listarPorAeronave(); break;
            case 'voltar': return;
        }


        if (opcao !== 'voltar') { await this.pausar(); await this.menuTestes(); }
    }


    private async menuRelatorios(): Promise<void> {
        const opcoes = [
            { name: 'Gerar Relatório Final', value: 'gerar' },
            { name: 'Listar Relatórios Salvos', value: 'listar' },
            { name: 'Visualizar Relatório', value: 'visualizar' },
            { name: 'Excluir Relatório', value: 'excluir' },
            { name: 'Voltar', value: 'voltar' }
        ];


        const { opcao } = await inquirer.prompt([{ type: 'list', name: 'opcao', message: 'Relatórios:', choices: opcoes }]);


        switch (opcao) {
            case 'gerar': await this.relatorioController.gerarRelatorio(); break;
            case 'listar': await this.relatorioController.listarRelatorios(); break;
            case 'visualizar': await this.relatorioController.visualizarRelatorio(); break;
            case 'excluir': await this.relatorioController.excluirRelatorio(); break;
            case 'voltar': return;
        }


        if (opcao !== 'voltar') { await this.pausar(); await this.menuRelatorios(); }
    }


    private async menuFuncionarios(): Promise<void> {
        const opcoes = [
            { name: 'Cadastrar Funcionário', value: 'cadastrar' },
            { name: 'Listar Funcionários', value: 'listar' },
            { name: 'Buscar Funcionário', value: 'buscar' },
            { name: 'Desativar Funcionário', value: 'desativar' },
            { name: 'Reativar Funcionário', value: 'reativar' },
            { name: 'Voltar', value: 'voltar' }
        ];


        const resposta = await inquirer.prompt([{
            type: 'list',
            name: 'opcao',
            message: 'Gestão de Funcionários - Selecione uma opção:',
            choices: opcoes
        }]);


        switch (resposta.opcao) {
            case 'cadastrar':
                await this.funcionarioController.cadastrarFuncionario();
                break;
            case 'listar':
                await this.funcionarioController.listarFuncionarios();
                break;
            case 'buscar':
                await this.funcionarioController.buscarFuncionario();
                break;
            case 'desativar':
                await this.funcionarioController.desativarFuncionario();
                break;
            case 'reativar':
                await this.funcionarioController.reativarFuncionario();
                break;
            case 'voltar':
                return;
        }


        if (resposta.opcao !== 'voltar') {
            await this.pausar();
            await this.menuFuncionarios();
        }
    }


    private async exibirEstatisticas(): Promise<void> {
        console.log(chalk.blue.bold('\n=== ESTATÍSTICAS DO SISTEMA ===\n'));
        try {
            const statsAeronaves = await this.aeronaveController.obterEstatisticas();
            const statsFuncionarios = await this.funcionarioController.obterEstatisticas();
            console.log(chalk.green('AERONAVES:'));
            console.log(`   Total: ${statsAeronaves.total}`);
            console.log(`   Comerciais: ${statsAeronaves.comerciais}`);
            console.log(`   Militares: ${statsAeronaves.militares}`);
            console.log(`   Capacidade Média: ${statsAeronaves.capacidadeMedia} passageiros`);
            console.log(`   Alcance Médio: ${statsAeronaves.alcanceMedio} km\n`);
            console.log(chalk.green('FUNCIONÁRIOS:'));
            console.log(`   Total: ${statsFuncionarios.total}`);
            console.log(`   Ativos: ${statsFuncionarios.ativos}`);
            console.log(`   Inativos: ${statsFuncionarios.inativos}`);
            console.log(`   Administradores: ${statsFuncionarios.administradores}`);
            console.log(`   Engenheiros: ${statsFuncionarios.engenheiros}`);
            console.log(`   Operadores: ${statsFuncionarios.operadores}\n`);
        } catch (error) {
            console.error(chalk.red('Erro ao obter estatísticas:'), error);
        }
        await this.pausar();
    }


    private async pausar(): Promise<void> {
        await inquirer.prompt([{ type: 'input', name: 'continuar', message: 'Pressione ENTER para continuar...' }]);
    }
}
