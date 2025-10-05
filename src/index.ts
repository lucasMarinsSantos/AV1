import { CLIMenu as ExternalCLIMenu } from './cli/CLIMenu';
import { FileService } from './services/FileService';
import { AeronaveService } from './services/AeronaveService';
import { FuncionarioService } from './services/FuncionarioService';
import { PecaService } from './services/PecaService';
import { EtapaService } from './services/EtapaService';
import { TesteService } from './services/TesteService';
import chalk from 'chalk';
import boxen from 'boxen';

async function inicializarSistema(): Promise<void> {
    console.log(boxen(
        chalk.blue.bold('AEROCODE CLI v1.0.0\n') +
        chalk.green('Sistema de Gestão de Produção de Aeronaves'),
        {
            padding: 1,
            margin: 1,
            borderStyle: 'double',
            borderColor: 'blue'
        }
    ));

    const initTimeout = setTimeout(() => {
        console.error(chalk.red('Timeout na inicialização do sistema'));
        process.exit(1);
    }, 30000);

    try {
        console.log(chalk.yellow('Inicializando sistema...'));
        
        await FileService.inicializar();
        await AeronaveService.inicializar();
        await FuncionarioService.inicializar();
        await PecaService.inicializar();
        await EtapaService.inicializar();
        await TesteService.inicializar();
        
        clearTimeout(initTimeout);
        console.log(chalk.green('✓ Sistema inicializado com sucesso!\n'));
        
        const cli = new ExternalCLIMenu();
        await cli.iniciar();
    } catch (error) {
        clearTimeout(initTimeout);
        console.error(chalk.red('Erro ao inicializar o sistema:'), error);
        process.exit(1);
    }
}

const gracefulShutdown = async () => {
    console.log(chalk.yellow('\n\nEncerrando sistema...'));
    
    try {
        await new Promise(resolve => setTimeout(resolve, 100));
        console.log(chalk.green('Obrigado por usar o Aerocode CLI!'));
        process.exit(0);
    } catch (error) {
        console.error(chalk.red('Erro durante encerramento:'), error);
        process.exit(1);
    }
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

inicializarSistema();
