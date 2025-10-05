import inquirer from 'inquirer';
import chalk from 'chalk';
import { FuncionarioService } from '../services/FuncionarioService';
import { Funcionario } from '../models/Funcionario';

export class AuthController {
    public async realizarLogin(): Promise<Funcionario | null> {
        console.log(chalk.blue.bold('\n=== LOGIN - AEROCODE CLI ===\n'));
        
        let tentativas = 0;
        const maxTentativas = 3;

        while (tentativas < maxTentativas) {
            try {
                const resposta = await inquirer.prompt([
                    {
                        type: 'input',
                        name: 'usuario',
                        message: 'Usuário:',
                        validate: (input: string) => input.trim() ? true : 'Usuário é obrigatório'
                    },
                    {
                        type: 'password',
                        name: 'senha',
                        message: 'Senha:',
                        mask: '*',
                        validate: (input: string) => input.trim() ? true : 'Senha é obrigatória'
                    }
                ]);

                const funcionario = await FuncionarioService.autenticar(resposta.usuario, resposta.senha);

                if (funcionario) {
                    console.log(chalk.green('\n[SUCESSO] Login realizado com sucesso!'));
                    return funcionario;
                } else {
                    tentativas++;
                    const tentativasRestantes = maxTentativas - tentativas;
                    
                    if (tentativasRestantes > 0) {
                        console.log(chalk.red(`\n[ERRO] Usuário ou senha inválidos. Tentativas restantes: ${tentativasRestantes}`));
                    } else {
                        console.log(chalk.red('\n[ERRO] Máximo de tentativas excedido. Acesso bloqueado.'));
                        return null;
                    }
                }
            } catch (error) {
                console.error(chalk.red('[ERRO] Erro durante o login:'), error);
                tentativas++;
            }
        }

        return null;
    }

    public async alterarSenha(): Promise<boolean> {
        const funcionarioLogado = FuncionarioService.getFuncionarioLogado();
        
        if (!funcionarioLogado) {
            console.log(chalk.red('[ERRO] Nenhum usuário logado.'));
            return false;
        }

        console.log(chalk.blue.bold('\n=== ALTERAR SENHA ===\n'));

        try {
            const resposta = await inquirer.prompt([
                {
                    type: 'password',
                    name: 'senhaAtual',
                    message: 'Senha atual:',
                    mask: '*',
                    validate: (input: string) => input.trim() ? true : 'Senha atual é obrigatória'
                },
                {
                    type: 'password',
                    name: 'novaSenha',
                    message: 'Nova senha:',
                    mask: '*',
                    validate: (input: string) => {
                        if (!input.trim()) return 'Nova senha é obrigatória';
                        if (input.length < 6) return 'Nova senha deve ter pelo menos 6 caracteres';
                        return true;
                    }
                },
                {
                    type: 'password',
                    name: 'confirmarSenha',
                    message: 'Confirmar nova senha:',
                    mask: '*',
                    validate: (input: string, answers?: any) => {
                        if (!input.trim()) return 'Confirmação de senha é obrigatória';
                        if (input !== answers?.novaSenha) return 'Senhas não coincidem';
                        return true;
                    }
                }
            ]);

            const sucesso = funcionarioLogado.alterarSenha(resposta.senhaAtual, resposta.novaSenha);

            if (sucesso) {
                console.log(chalk.green('\n[SUCESSO] Senha alterada com sucesso!'));
                return true;
            } else {
                console.log(chalk.red('\n[ERRO] Senha atual incorreta.'));
                return false;
            }
        } catch (error) {
            console.error(chalk.red('[ERRO] Erro ao alterar senha:'), error);
            return false;
        }
    }

    public async logout(): Promise<void> {
        FuncionarioService.logout();
        console.log(chalk.yellow('\n[INFO] Logout realizado com sucesso.'));
    }
}
