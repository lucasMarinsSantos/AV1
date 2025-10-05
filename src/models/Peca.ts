import { TipoPeca } from './enums/TipoPeca';
import { StatusPeca } from './enums/StatusPeca';

export class Peca {
    public nome: string;
    public tipo: TipoPeca;
    public fornecedor: string;
    public status: StatusPeca;
    public dataRegistro: Date;
    public dataUltimaAtualizacao: Date;

    constructor(
        nome: string,
        tipo: TipoPeca,
        fornecedor: string,
        status: StatusPeca = StatusPeca.EM_PRODUCAO
    ) {
        this.nome = nome;
        this.tipo = tipo;
        this.fornecedor = fornecedor;
        this.status = status;
        this.dataRegistro = new Date();
        this.dataUltimaAtualizacao = new Date();
    }

    public atualizarStatus(novoStatus: StatusPeca): void {
        this.status = novoStatus;
        this.dataUltimaAtualizacao = new Date();
    }

    public exibirDetalhes(): string {
        return `
=== DETALHES DA PEÇA ===
Nome: ${this.nome}
Tipo: ${this.tipo}
Fornecedor: ${this.fornecedor}
Status: ${this.status}
Data de Registro: ${this.dataRegistro.toLocaleDateString('pt-BR')}
Última Atualização: ${this.dataUltimaAtualizacao.toLocaleDateString('pt-BR')}
        `;
    }

    public toRecord(): string {
        const dataReg = this.dataRegistro && !isNaN(this.dataRegistro.getTime()) 
            ? this.dataRegistro.toISOString() 
            : new Date().toISOString();
        
        const dataAtual = this.dataUltimaAtualizacao && !isNaN(this.dataUltimaAtualizacao.getTime()) 
            ? this.dataUltimaAtualizacao.toISOString() 
            : new Date().toISOString();

        return [
            this.nome,
            this.tipo,
            this.fornecedor,
            this.status,
            dataReg,
            dataAtual
        ].join('|');
    }

    public static fromRecord(line: string): Peca {
        const campos = line.split('|');
        const peca = new Peca(
            campos[0],
            campos[1] as TipoPeca,
            campos[2],
            campos[3] as StatusPeca
        );
        
        try {
            peca.dataRegistro = new Date(campos[4]);
            if (isNaN(peca.dataRegistro.getTime())) {
                peca.dataRegistro = new Date();
            }
        } catch (e) {
            peca.dataRegistro = new Date();
        }
        
        try {
            peca.dataUltimaAtualizacao = new Date(campos[5]);
            if (isNaN(peca.dataUltimaAtualizacao.getTime())) {
                peca.dataUltimaAtualizacao = new Date();
            }
        } catch (e) {
            peca.dataUltimaAtualizacao = new Date();
        }
        
        return peca;
    }
}
