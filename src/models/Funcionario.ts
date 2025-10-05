import { NivelPermissao } from './enums/NivelPermissao';
import * as crypto from 'crypto';

export class Funcionario {
    public id: string;
    public nome: string;
    public telefone: string;
    public endereco: string;
    public usuario: string;
    private senhaHash: string;
    public nivelPermissao: NivelPermissao;
    public dataRegistro: Date;
    public ativo: boolean;

    constructor(
        nome: string,
        telefone: string,
        endereco: string,
        usuario: string,
        senha: string,
        nivelPermissao: NivelPermissao
    ) {
        this.id = this.gerarId();
        this.nome = nome;
        this.telefone = telefone;
        this.endereco = endereco;
        this.usuario = usuario;
        this.senhaHash = this.hashSenha(senha);
        this.nivelPermissao = nivelPermissao;
        this.dataRegistro = new Date();
        this.ativo = true;
    }

    private gerarId(): string {
        return 'FUNC_' + Date.now().toString() + '_' + Math.random().toString(36).substr(2, 5);
    }

    private hashSenha(senha: string): string {
        return crypto.createHash('sha256').update(senha).digest('hex');
    }

    public autenticar(usuario: string, senha: string): boolean {
        return this.usuario === usuario && this.senhaHash === this.hashSenha(senha) && this.ativo;
    }

    public alterarSenha(senhaAtual: string, novaSenha: string): boolean {
        if (this.senhaHash === this.hashSenha(senhaAtual)) {
            this.senhaHash = this.hashSenha(novaSenha);
            return true;
        }
        return false;
    }

    public desativar(): void {
        this.ativo = false;
    }

    public reativar(): void {
        this.ativo = true;
    }

    public exibirDetalhes(): string {
        return `
=== DETALHES DO FUNCIONÁRIO ===
ID: ${this.id}
Nome: ${this.nome}
Telefone: ${this.telefone}
Endereço: ${this.endereco}
Usuário: ${this.usuario}
Nível de Permissão: ${this.nivelPermissao}
Data de Registro: ${this.dataRegistro.toLocaleDateString('pt-BR')}
Status: ${this.ativo ? 'Ativo' : 'Inativo'}
        `;
    }

    public toRecord(): string {
        const dataStr = this.dataRegistro && !isNaN(this.dataRegistro.getTime()) 
            ? this.dataRegistro.toISOString() 
            : new Date().toISOString();

        return [
            this.id,
            this.nome,
            this.telefone,
            this.endereco,
            this.usuario,
            this.senhaHash,
            this.nivelPermissao,
            dataStr,
            this.ativo.toString()
        ].join('|');
    }

    public static fromRecord(line: string): Funcionario {
        const campos = line.split('|');
        const funcionario = Object.create(Funcionario.prototype);
        
        let dataRegistro: Date;
        try {
            dataRegistro = new Date(campos[7]);
            if (isNaN(dataRegistro.getTime())) dataRegistro = new Date();
        } catch (e) {
            dataRegistro = new Date();
        }

        Object.assign(funcionario, {
            id: campos[0] || '',
            nome: campos[1] || '',
            telefone: campos[2] || '',
            endereco: campos[3] || '',
            usuario: campos[4] || '',
            senhaHash: campos[5] || '',
            nivelPermissao: (campos[6] as NivelPermissao) || 'OPERADOR',
            dataRegistro: dataRegistro,
            ativo: campos[8] === 'true'
        });
        return funcionario;
    }
}
