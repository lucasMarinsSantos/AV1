import { Peca } from '../models/Peca';
import { TipoPeca } from '../models/enums/TipoPeca';
import { StatusPeca } from '../models/enums/StatusPeca';
import { FileService } from './FileService';

type PecaRegistro = {
  aeronaveCodigo: string;
  peca: Peca;
};

export class PecaService {
  private static pecas: PecaRegistro[] = [];
  private static readonly ARQUIVO = 'pecas.txt';

  public static async inicializar(): Promise<void> {
    await this.carregarDados();
  }

  public static async criarPeca(
    nome: string,
    tipo: TipoPeca,
    fornecedor: string,
    status: StatusPeca,
    aeronaveCodigo: string
  ): Promise<Peca> {
    const peca = new Peca(nome, tipo, fornecedor, status);
    this.pecas.push({ aeronaveCodigo, peca });
    await this.salvarDados();
    return peca;
  }

  public static async listarTodas(): Promise<PecaRegistro[]> {
    return [...this.pecas];
  }

  public static async listarPorAeronave(codigoAeronave: string): Promise<Peca[]> {
    return this.pecas.filter(r => r.aeronaveCodigo === codigoAeronave).map(r => r.peca);
  }

  public static async listarPorStatus(status: StatusPeca): Promise<Peca[]> {
    return this.pecas.filter(r => r.peca.status === status).map(r => r.peca);
  }

  public static async listarPorTipo(tipo: TipoPeca): Promise<Peca[]> {
    return this.pecas.filter(r => r.peca.tipo === tipo).map(r => r.peca);
  }

  public static async atualizarStatusPeca(nomePeca: string, novoStatus: StatusPeca, codigoAeronave?: string): Promise<boolean> {
    const reg = this.pecas.find(r => r.peca.nome === nomePeca && (codigoAeronave ? r.aeronaveCodigo === codigoAeronave : true));
    if (!reg) return false;
    reg.peca.atualizarStatus(novoStatus);
    await this.salvarDados();
    return true;
  }

  public static async desvincularPeca(nomePeca: string, codigoAeronave: string): Promise<boolean> {
    const idx = this.pecas.findIndex(r => r.peca.nome === nomePeca && r.aeronaveCodigo === codigoAeronave);
    if (idx === -1) return false;
    this.pecas.splice(idx, 1);
    await this.salvarDados();
    return true;
  }

  private static async salvarDados(): Promise<void> {
    const linhas = this.pecas.map(r => {
      return `${r.aeronaveCodigo}|${r.peca.toRecord()}`;
    });
    await FileService.salvarDados(this.ARQUIVO, linhas);
  }

  private static async carregarDados(): Promise<void> {
    try {
      const linhas = await FileService.carregarDados(this.ARQUIVO);
      this.pecas = [];
      
      for (const linha of linhas) {
        if (linha.trim()) {
          const campos = linha.split('|');
          const aeronaveCodigo = campos[0];
          
          const peca = new Peca(
            campos[1],
            campos[2] as TipoPeca,
            campos[3],
            campos[4] as StatusPeca
          );
          
          try {
            peca.dataRegistro = new Date(campos[5]);
            if (isNaN(peca.dataRegistro.getTime())) peca.dataRegistro = new Date();
          } catch (e) {
            peca.dataRegistro = new Date();
          }
          
          try {
            peca.dataUltimaAtualizacao = new Date(campos[6]);
            if (isNaN(peca.dataUltimaAtualizacao.getTime())) peca.dataUltimaAtualizacao = new Date();
          } catch (e) {
            peca.dataUltimaAtualizacao = new Date();
          }
          
          this.pecas.push({ aeronaveCodigo, peca });
        }
      }
    } catch (error) {
      this.pecas = [];
    }
  }
}
