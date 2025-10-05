import { TipoAeronave } from './enums/TipoAeronave';

export class Aeronave {
    public readonly codigo: string;
    public readonly modelo: string;
    public readonly tipo: TipoAeronave;
    public readonly capacidade: number;
    public readonly alcance: number;
    public dataRegistro: Date;

    constructor(
        codigo: string,
        modelo: string,
        tipo: TipoAeronave,
        capacidade: number,
        alcance: number
    ) {
        this.codigo = codigo;
        this.modelo = modelo;
        this.tipo = tipo;
        this.capacidade = capacidade;
        this.alcance = alcance;
        this.dataRegistro = new Date();
    }

    public exibirDetalhes(): string {
        return `
=== DETALHES DA AERONAVE ===
Código      : ${this.codigo}
Modelo      : ${this.modelo}
Tipo        : ${this.tipo}
Capacidade  : ${this.capacidade} passageiros
Alcance     : ${this.alcance} km
Data Cadastro: ${this.dataRegistro.toLocaleDateString('pt-BR')}
        `;
    }

    public toRecord(): string {
        const dataStr = this.dataRegistro && !isNaN(this.dataRegistro.getTime()) 
            ? this.dataRegistro.toISOString() 
            : new Date().toISOString();

        return [
            this.codigo,
            this.modelo,
            this.tipo,
            this.capacidade.toString(),
            this.alcance.toString(),
            dataStr
        ].join('|');
    }

    public static fromRecord(line: string): Aeronave {
        const campos = line.split('|');
        const aero = new Aeronave(
            campos[0] || '',
            campos[1] || '',
            (campos[2] as TipoAeronave) || 'COMERCIAL',
            parseInt(campos[3]) || 0,
            parseInt(campos[4]) || 0
        );
        
        try {
            aero.dataRegistro = new Date(campos[5]);
            if (isNaN(aero.dataRegistro.getTime())) {
                aero.dataRegistro = new Date();
            }
        } catch (e) {
            aero.dataRegistro = new Date();
        }
        
        return aero;
    }
}
