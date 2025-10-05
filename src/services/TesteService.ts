import { Teste } from '../models/Teste';
import { TipoTeste } from '../models/enums/TipoTeste';
import { ResultadoTeste } from '../models/enums/ResultadoTeste';
import { FileService } from './FileService';

type TesteRegistro = {
  aeronaveCodigo: string;
  teste: Teste;
};

export class TesteService {
  private static testes: TesteRegistro[] = [];
  private static readonly ARQUIVO = 'testes.txt';

  public static async inicializar(): Promise<void> {
    await this.carregarDados();
  }

  public static async criarTeste(
    aeronaveCodigo: string,
    tipo: TipoTeste,
    resultado: ResultadoTeste,
    responsavel: string,
    duracaoMinutos: number,
    observacoes: string,
    equipamentos: string[]
  ): Promise<Teste> {
    const teste = new Teste(tipo, resultado, responsavel, duracaoMinutos, observacoes, equipamentos);
    this.testes.push({ aeronaveCodigo, teste });
    await this.salvarDados();
    return teste;
  }

  public static async listarPorAeronave(codigoAeronave: string): Promise<Teste[]> {
    return this.testes.filter(r => r.aeronaveCodigo === codigoAeronave).map(r => r.teste);
  }

  private static async salvarDados(): Promise<void> {
    const linhas = this.testes.map(r => `${r.aeronaveCodigo}|${r.teste.toRecord()}`);
    await FileService.salvarDados(this.ARQUIVO, linhas);
  }

  private static async carregarDados(): Promise<void> {
    try {
      const linhas = await FileService.carregarDados(this.ARQUIVO);
      this.testes = [];
      
      for (const linha of linhas) {
        if (linha.trim()) {
          const campos = linha.split('|');
          const aeronaveCodigo = campos[0];
          
          const teste = new Teste(
            campos[1] as TipoTeste,
            campos[2] as ResultadoTeste,
            campos[5] || '',
            parseInt(campos[6]) || 0,
            campos[4] || '',
            campos[7] ? campos[7].split(';').filter(Boolean) : []
          );
          
          try {
            teste.dataExecucao = new Date(campos[3]);
            if (isNaN(teste.dataExecucao.getTime())) {
              teste.dataExecucao = new Date();
            }
          } catch (e) {
            teste.dataExecucao = new Date();
          }
          
          this.testes.push({ aeronaveCodigo, teste });
        }
      }
    } catch (error) {
      this.testes = [];
    }
  }
}
