import { Funcionario } from '../models/Funcionario';
import { NivelPermissao } from '../models/enums/NivelPermissao';
import { FileService } from './FileService';

export class FuncionarioService {
    private static funcionarios: Funcionario[] = [];
    private static readonly ARQUIVO = 'funcionarios.txt';
    private static funcionarioLogado: Funcionario | null = null;

    public static async inicializar(): Promise<void> {
        await this.carregarDados();
        
        if (this.funcionarios.length === 0) {
            await this.criarFuncionario(
                'Administrador Sistema',
                '(11) 99999-9999',
                'Sede Aerocode',
                'admin',
                'admin123',
                NivelPermissao.ADMINISTRADOR
            );
        }
    }

    public static async criarFuncionario(
        nome: string,
        telefone: string,
        endereco: string,
        usuario: string,
        senha: string,
        nivelPermissao: NivelPermissao
    ): Promise<Funcionario> {
        if (this.funcionarios.find(f => f.usuario === usuario)) {
            throw new Error(`Usuário ${usuario} já existe`);
        }

        const funcionario = new Funcionario(nome, telefone, endereco, usuario, senha, nivelPermissao);
        this.funcionarios.push(funcionario);
        await this.salvarDados();
        
        return funcionario;
    }

    public static async autenticar(usuario: string, senha: string): Promise<Funcionario | null> {
        const funcionario = this.funcionarios.find(f => f.autenticar(usuario, senha));
        if (funcionario) {
            this.funcionarioLogado = funcionario;
            return funcionario;
        }
        return null;
    }

    public static logout(): void {
        this.funcionarioLogado = null;
    }

    public static getFuncionarioLogado(): Funcionario | null {
        return this.funcionarioLogado;
    }

    public static verificarPermissao(permissaoNecessaria: NivelPermissao): boolean {
        if (!this.funcionarioLogado) return false;

        const nivelAtual = this.funcionarioLogado.nivelPermissao;
        
        switch (permissaoNecessaria) {
            case NivelPermissao.OPERADOR:
                return true;
            case NivelPermissao.ENGENHEIRO:
                return nivelAtual === NivelPermissao.ENGENHEIRO || nivelAtual === NivelPermissao.ADMINISTRADOR;
            case NivelPermissao.ADMINISTRADOR:
                return nivelAtual === NivelPermissao.ADMINISTRADOR;
            default:
                return false;
        }
    }

    public static async buscarPorId(id: string): Promise<Funcionario | null> {
        return this.funcionarios.find(f => f.id === id) || null;
    }

    public static async buscarPorUsuario(usuario: string): Promise<Funcionario | null> {
        return this.funcionarios.find(f => f.usuario === usuario) || null;
    }

    public static async listarTodos(): Promise<Funcionario[]> {
        return [...this.funcionarios];
    }

    public static async listarAtivos(): Promise<Funcionario[]> {
        return this.funcionarios.filter(f => f.ativo);
    }

    public static async desativarFuncionario(id: string): Promise<boolean> {
        const funcionario = await this.buscarPorId(id);
        if (funcionario) {
            funcionario.desativar();
            await this.salvarDados();
            return true;
        }
        return false;
    }

    public static async reativarFuncionario(id: string): Promise<boolean> {
        const funcionario = await this.buscarPorId(id);
        if (funcionario) {
            funcionario.reativar();
            await this.salvarDados();
            return true;
        }
        return false;
    }

    private static async salvarDados(): Promise<void> {
        const linhas = this.funcionarios.map(funcionario => funcionario.toRecord());
        await FileService.salvarDados(this.ARQUIVO, linhas);
    }

    private static async carregarDados(): Promise<void> {
        const linhas = await FileService.carregarDados(this.ARQUIVO);
        this.funcionarios = linhas.map(linha => Funcionario.fromRecord(linha));
    }

    public static async obterEstatisticas(): Promise<any> {
        const total = this.funcionarios.length;
        const ativos = this.funcionarios.filter(f => f.ativo).length;
        const administradores = this.funcionarios.filter(f => f.nivelPermissao === NivelPermissao.ADMINISTRADOR).length;
        const engenheiros = this.funcionarios.filter(f => f.nivelPermissao === NivelPermissao.ENGENHEIRO).length;
        const operadores = this.funcionarios.filter(f => f.nivelPermissao === NivelPermissao.OPERADOR).length;

        return {
            total,
            ativos,
            inativos: total - ativos,
            administradores,
            engenheiros,
            operadores
        };
    }
}
