import { Aeronave } from './Aeronave';

export class Relatorio {
    public aeronave: Aeronave;
    public cliente: string;
    public dataEntrega: Date;
    public dataGeracao: Date;
    public observacoesFinais: string;
    public certificacoes: string[];

    constructor(
        aeronave: Aeronave,
        cliente: string,
        dataEntrega: Date,
        observacoesFinais: string = '',
        certificacoes: string[] = []
    ) {
        this.aeronave = aeronave;
        this.cliente = cliente;
        this.dataEntrega = dataEntrega;
        this.observacoesFinais = observacoesFinais;
        this.certificacoes = certificacoes;
        this.dataGeracao = new Date();
    }

    public adicionarCertificacao(certificacao: string): void {
        if (!this.certificacoes.includes(certificacao)) {
            this.certificacoes.push(certificacao);
        }
    }

    public gerarRelatorio(): string {
        const separador = '='.repeat(80);
        const certificacoesLista = this.certificacoes.length > 0
            ? this.certificacoes.map(cert => `    - ${cert}`).join('\n')
            : '    Nenhuma certificacao registrada';

        return `
${separador}
RELATORIO FINAL DE ENTREGA
AEROCODE SOLUTIONS
${separador}

INFORMACOES DA AERONAVE:
Codigo: ${this.aeronave.codigo}
Modelo: ${this.aeronave.modelo}
Tipo: ${this.aeronave.tipo}
Capacidade: ${this.aeronave.capacidade} passageiros
Alcance: ${this.aeronave.alcance} km
Data de Registro: ${this.aeronave.dataRegistro.toLocaleDateString('pt-BR')}

INFORMACOES DO CLIENTE:
Nome/Empresa: ${this.cliente}
Data de Entrega: ${this.dataEntrega.toLocaleDateString('pt-BR')}

CERTIFICACOES:
${certificacoesLista}

OBSERVACOES FINAIS:
${this.observacoesFinais || 'Nenhuma observacao adicional'}

${separador}
Relatorio gerado em: ${this.dataGeracao.toLocaleDateString('pt-BR')} as ${this.dataGeracao.toLocaleTimeString('pt-BR')}
Sistema: Aerocode CLI v1.0.0
${separador}
        `;
    }

    public salvarRelatorio(caminho: string = ''): string {
        const nomeArquivo = caminho || `relatorio_${this.aeronave.codigo}_${Date.now()}.txt`;
        return nomeArquivo;
    }

    public toRecord(): string {
        const entregaStr = this.dataEntrega && !isNaN(this.dataEntrega.getTime()) 
            ? this.dataEntrega.toISOString() 
            : new Date().toISOString();
        
        const geracaoStr = this.dataGeracao && !isNaN(this.dataGeracao.getTime()) 
            ? this.dataGeracao.toISOString() 
            : new Date().toISOString();

        return [
            this.aeronave.toRecord(),
            this.cliente,
            entregaStr,
            geracaoStr,
            this.observacoesFinais,
            this.certificacoes.join(';')
        ].join('|');
    }

    public static fromRecord(line: string): Relatorio {
        const campos = line.split('|');
        const aeronave = Aeronave.fromRecord(campos[0]);
        
        let dataEntrega: Date;
        try {
            dataEntrega = new Date(campos[2]);
            if (isNaN(dataEntrega.getTime())) dataEntrega = new Date();
        } catch (e) {
            dataEntrega = new Date();
        }
        
        const relatorio = new Relatorio(
            aeronave,
            campos[1] || '',
            dataEntrega,
            campos[4] || '',
            campos[5] ? campos[5].split(';').filter(Boolean) : []
        );
        
        try {
            relatorio.dataGeracao = new Date(campos[3]);
            if (isNaN(relatorio.dataGeracao.getTime())) {
                relatorio.dataGeracao = new Date();
            }
        } catch (e) {
            relatorio.dataGeracao = new Date();
        }
        
        return relatorio;
    }
}
