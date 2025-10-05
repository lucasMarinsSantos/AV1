import { Aeronave } from '../models/Aeronave';
import { TipoAeronave } from '../models/enums/TipoAeronave';
import { FileService } from './FileService';

export class AeronaveService {
    private static aeronaves: Aeronave[] = [];
    private static readonly ARQUIVO = 'aeronaves.txt';

    public static async inicializar(): Promise<void> {
        await this.carregarDados();
    }

    public static async criarAeronave(
        codigo: string,
        modelo: string,
        tipo: TipoAeronave,
        capacidade: number,
        alcance: number
    ): Promise<Aeronave> {
        if (this.aeronaves.find(a => a.codigo === codigo)) {
            throw new Error(`Aeronave com código ${codigo} já existe`);
        }

        const aeronave = new Aeronave(codigo, modelo, tipo, capacidade, alcance);
        this.aeronaves.push(aeronave);
        await this.salvarDados();
        
        return aeronave;
    }

    public static async buscarPorCodigo(codigo: string): Promise<Aeronave | null> {
        return this.aeronaves.find(a => a.codigo === codigo) || null;
    }

    public static async listarTodas(): Promise<Aeronave[]> {
        return [...this.aeronaves];
    }

    public static async listarPorTipo(tipo: TipoAeronave): Promise<Aeronave[]> {
        return this.aeronaves.filter(a => a.tipo === tipo);
    }

    public static async excluirAeronave(codigo: string): Promise<boolean> {
        const index = this.aeronaves.findIndex(a => a.codigo === codigo);
        if (index !== -1) {
            this.aeronaves.splice(index, 1);
            await this.salvarDados();
            return true;
        }
        return false;
    }

    private static async salvarDados(): Promise<void> {
        const linhas = this.aeronaves.map(aeronave => aeronave.toRecord());
        await FileService.salvarDados(this.ARQUIVO, linhas);
    }

    private static async carregarDados(): Promise<void> {
        const linhas = await FileService.carregarDados(this.ARQUIVO);
        this.aeronaves = linhas.map(linha => Aeronave.fromRecord(linha));
    }

    public static async obterEstatisticas(): Promise<any> {
        const total = this.aeronaves.length;
        const comerciais = this.aeronaves.filter(a => a.tipo === TipoAeronave.COMERCIAL).length;
        const militares = this.aeronaves.filter(a => a.tipo === TipoAeronave.MILITAR).length;

        return {
            total,
            comerciais,
            militares,
            capacidadeMedia: total > 0 ? 
                Math.round(this.aeronaves.reduce((acc, a) => acc + a.capacidade, 0) / total) : 0,
            alcanceMedio: total > 0 ? 
                Math.round(this.aeronaves.reduce((acc, a) => acc + a.alcance, 0) / total) : 0
        };
    }
}
