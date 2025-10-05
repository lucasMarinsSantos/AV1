import { TipoTeste } from './enums/TipoTeste';
import { ResultadoTeste } from './enums/ResultadoTeste';

export class Teste {
    public tipo: TipoTeste;
    public resultado: ResultadoTeste;
    public dataExecucao: Date;
    public observacoes: string;
    public responsavel: string;
    public duracaoMinutos: number;
    public equipamentosUtilizados: string[];

    constructor(
        tipo: TipoTeste,
        resultado: ResultadoTeste,
        responsavel: string,
        duracaoMinutos: number = 0,
        observacoes: string = '',
        equipamentosUtilizados: string[] = []
    ) {
        this.tipo = tipo;
        this.resultado = resultado;
        this.responsavel = responsavel;
        this.duracaoMinutos = duracaoMinutos;
        this.observacoes = observacoes;
        this.equipamentosUtilizados = equipamentosUtilizados;
        this.dataExecucao = new Date();
    }

    public adicionarEquipamento(equipamento: string): void {
        if (!this.equipamentosUtilizados.includes(equipamento)) {
            this.equipamentosUtilizados.push(equipamento);
        }
    }

    public removerEquipamento(equipamento: string): void {
        const index = this.equipamentosUtilizados.indexOf(equipamento);
        if (index !== -1) {
            this.equipamentosUtilizados.splice(index, 1);
        }
    }

    public exibirDetalhes(): string {
        const equipamentos = this.equipamentosUtilizados.length > 0
            ? this.equipamentosUtilizados.join(', ')
            : 'Nenhum equipamento cadastrado';

        return `
=== DETALHES DO TESTE ===
Tipo: ${this.tipo}
Resultado: ${this.resultado}
Data de Execução: ${this.dataExecucao.toLocaleDateString('pt-BR')} às ${this.dataExecucao.toLocaleTimeString('pt-BR')}
Responsável: ${this.responsavel}
Duração: ${this.duracaoMinutos} minutos
Equipamentos Utilizados: ${equipamentos}
Observações: ${this.observacoes || 'Nenhuma observação'}
        `;
    }

    public toRecord(): string {
        const dataExec = this.dataExecucao && !isNaN(this.dataExecucao.getTime()) 
            ? this.dataExecucao.toISOString() 
            : new Date().toISOString();

        return [
            this.tipo,
            this.resultado,
            dataExec,
            this.observacoes,
            this.responsavel,
            this.duracaoMinutos.toString(),
            this.equipamentosUtilizados.join(';')
        ].join('|');
    }

    public static fromRecord(line: string): Teste {
        const campos = line.split('|');
        const teste = new Teste(
            campos[0] as TipoTeste,
            campos[1] as ResultadoTeste,
            campos[4],
            parseInt(campos[5]) || 0,
            campos[3] || '',
            campos[6] ? campos[6].split(';') : []
        );
        
        try {
            teste.dataExecucao = new Date(campos[2]);
            if (isNaN(teste.dataExecucao.getTime())) {
                teste.dataExecucao = new Date();
            }
        } catch (e) {
            teste.dataExecucao = new Date();
        }
        
        return teste;
    }
}
