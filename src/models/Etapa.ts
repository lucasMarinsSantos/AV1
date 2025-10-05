import { StatusEtapa } from './enums/StatusEtapa';

export class Etapa {
    public nome: string;
    public prazo: Date;
    public status: StatusEtapa;
    public funcionariosIds: string[];
    public ordem: number;
    public dataInicio?: Date;
    public dataConclusao?: Date;
    public observacoes: string;

    constructor(
        nome: string,
        prazo: Date,
        ordem: number,
        observacoes: string = ''
    ) {
        this.nome = nome;
        this.prazo = prazo;
        this.ordem = ordem;
        this.status = StatusEtapa.PENDENTE;
        this.funcionariosIds = [];
        this.observacoes = observacoes;
    }

    public iniciarEtapa(): boolean {
        if (this.status === StatusEtapa.PENDENTE) {
            this.status = StatusEtapa.ANDAMENTO;
            this.dataInicio = new Date();
            return true;
        }
        return false;
    }

    public finalizarEtapa(): boolean {
        if (this.status === StatusEtapa.ANDAMENTO) {
            this.status = StatusEtapa.CONCLUIDA;
            this.dataConclusao = new Date();
            return true;
        }
        return false;
    }

    public associarFuncionario(funcionarioId: string): boolean {
        if (!this.funcionariosIds.includes(funcionarioId)) {
            this.funcionariosIds.push(funcionarioId);
            return true;
        }
        return false;
    }

    public removerFuncionario(funcionarioId: string): boolean {
        const index = this.funcionariosIds.indexOf(funcionarioId);
        if (index !== -1) {
            this.funcionariosIds.splice(index, 1);
            return true;
        }
        return false;
    }

    public exibirDetalhes(): string {
        const statusInfo = this.status === StatusEtapa.CONCLUIDA && this.dataConclusao
            ? `${this.status} em ${this.dataConclusao.toLocaleDateString('pt-BR')}`
            : this.status === StatusEtapa.ANDAMENTO && this.dataInicio
            ? `${this.status} desde ${this.dataInicio.toLocaleDateString('pt-BR')}`
            : this.status;

        return `
=== DETALHES DA ETAPA ===
Nome: ${this.nome}
Ordem: ${this.ordem}
Prazo: ${this.prazo.toLocaleDateString('pt-BR')}
Status: ${statusInfo}
Funcionários: ${this.funcionariosIds.length}
Observações: ${this.observacoes || 'Nenhuma observação'}
        `;
    }

    public toRecord(): string {
        const prazoStr = this.prazo && !isNaN(this.prazo.getTime()) 
            ? this.prazo.toISOString() 
            : new Date().toISOString();
        
        const inicioStr = this.dataInicio && !isNaN(this.dataInicio.getTime()) 
            ? this.dataInicio.toISOString() 
            : '';
        
        const conclusaoStr = this.dataConclusao && !isNaN(this.dataConclusao.getTime()) 
            ? this.dataConclusao.toISOString() 
            : '';

        return [
            this.nome,
            prazoStr,
            this.status,
            this.funcionariosIds.join(';'),
            this.ordem.toString(),
            inicioStr,
            conclusaoStr,
            this.observacoes
        ].join('|');
    }

    public static fromRecord(line: string): Etapa {
        const campos = line.split('|');
        
        let prazo: Date;
        try {
            prazo = new Date(campos[1]);
            if (isNaN(prazo.getTime())) prazo = new Date();
        } catch (e) {
            prazo = new Date();
        }
        
        const ordem = parseInt(campos[4]) || 1;
        
        const etapa = new Etapa(
            campos[0] || '',
            prazo,
            ordem,
            campos[7] || ''
        );
        
        etapa.status = (campos[2] as StatusEtapa) || StatusEtapa.PENDENTE;
        etapa.funcionariosIds = campos[3] ? campos[3].split(';').filter(Boolean) : [];
        
        if (campos[5]) {
            try {
                etapa.dataInicio = new Date(campos[5]);
                if (isNaN(etapa.dataInicio.getTime())) etapa.dataInicio = undefined;
            } catch (e) {
                etapa.dataInicio = undefined;
            }
        }
        
        if (campos[6]) {
            try {
                etapa.dataConclusao = new Date(campos[6]);
                if (isNaN(etapa.dataConclusao.getTime())) etapa.dataConclusao = undefined;
            } catch (e) {
                etapa.dataConclusao = undefined;
            }
        }
        
        return etapa;
    }
}
