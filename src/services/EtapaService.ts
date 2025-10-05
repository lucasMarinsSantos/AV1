import { Etapa } from '../models/Etapa';
import { Funcionario } from '../models/Funcionario';
import { StatusEtapa } from '../models/enums/StatusEtapa';
import { FileService } from './FileService';


type EtapaRegistro = {
  aeronaveCodigo: string;
  etapa: Etapa;
};


export class EtapaService {
  private static etapas: EtapaRegistro[] = [];
  private static readonly ARQUIVO = 'etapas.txt';


  public static async inicializar(): Promise<void> {
    await this.carregarDados();
  }


  public static async criarEtapa(
    nome: string,
    prazo: Date,
    ordem: number,
    observacoes: string,
    aeronaveCodigo: string
  ): Promise<Etapa> {
    if (this.etapas.find(r => r.aeronaveCodigo === aeronaveCodigo && r.etapa.ordem === ordem)) {
      throw new Error(`Já existe uma etapa com ordem ${ordem} para esta aeronave`);
    }
    const etapa = new Etapa(nome, prazo, ordem, observacoes);
    this.etapas.push({ aeronaveCodigo, etapa });
    await this.salvarDados();
    return etapa;
  }


  public static async listarPorAeronave(codigoAeronave: string): Promise<Etapa[]> {
    return this.etapas.filter(r => r.aeronaveCodigo === codigoAeronave).map(r => r.etapa).sort((a, b) => a.ordem - b.ordem);
  }


  public static async iniciarEtapa(aeronaveCodigo: string, ordem: number): Promise<boolean> {
    const atual = this.etapas.find(r => r.aeronaveCodigo === aeronaveCodigo && r.etapa.ordem === ordem);
    if (!atual) return false;
    const anterior = this.etapas.find(r => r.aeronaveCodigo === aeronaveCodigo && r.etapa.ordem === ordem - 1);
    if (anterior && anterior.etapa.status !== StatusEtapa.CONCLUIDA) {
      throw new Error(`A etapa anterior precisa ser concluída antes`);
    }
    const ok = atual.etapa.iniciarEtapa();
    if (ok) await this.salvarDados();
    return ok;
  }


  public static async finalizarEtapa(aeronaveCodigo: string, ordem: number): Promise<boolean> {
    const atual = this.etapas.find(r => r.aeronaveCodigo === aeronaveCodigo && r.etapa.ordem === ordem);
    if (!atual) return false;
    const ok = atual.etapa.finalizarEtapa();
    if (ok) await this.salvarDados();
    return ok;
  }


  public static async associarFuncionario(aeronaveCodigo: string, ordem: number, funcionarioId: string): Promise<boolean> {
    const reg = this.etapas.find(r => r.aeronaveCodigo === aeronaveCodigo && r.etapa.ordem === ordem);
    if (!reg) return false;
    const ja = reg.etapa.funcionariosIds.includes(funcionarioId);
    if (!ja) reg.etapa.funcionariosIds.push(funcionarioId);
    await this.salvarDados();
    return true;
  }


  public static async removerFuncionario(aeronaveCodigo: string, ordem: number, funcionarioId: string): Promise<boolean> {
    const reg = this.etapas.find(r => r.aeronaveCodigo === aeronaveCodigo && r.etapa.ordem === ordem);
    if (!reg) return false;
    const i = reg.etapa.funcionariosIds.indexOf(funcionarioId);
    if (i !== -1) reg.etapa.funcionariosIds.splice(i, 1);
    await this.salvarDados();
    return i !== -1;
  }


  public static async listarFuncionarios(aeronaveCodigo: string, ordem: number): Promise<Funcionario[]> {
    const { FuncionarioService } = await import('./FuncionarioService');
    const reg = this.etapas.find(r => r.aeronaveCodigo === aeronaveCodigo && r.etapa.ordem === ordem);
    if (!reg) return [];
    
    const funcionarios: Funcionario[] = [];
    for (const funcionarioId of reg.etapa.funcionariosIds) {
      const funcionario = await FuncionarioService.buscarPorId(funcionarioId);
      if (funcionario) {
        funcionarios.push(funcionario);
      }
    }
    
    return funcionarios;
  }


  private static async salvarDados(): Promise<void> {
    const linhas = this.etapas.map(r => `${r.aeronaveCodigo}|${r.etapa.toRecord()}`);
    await FileService.salvarDados(this.ARQUIVO, linhas);
  }


  private static async carregarDados(): Promise<void> {
    try {
      const linhas = await FileService.carregarDados(this.ARQUIVO);
      this.etapas = [];
      
      for (const linha of linhas) {
        if (linha.trim()) {
          const campos = linha.split('|');
          const aeronaveCodigo = campos[0];
          
          let prazo: Date;
          try {
            prazo = new Date(campos[2]);
            if (isNaN(prazo.getTime())) prazo = new Date();
          } catch (e) {
            prazo = new Date();
          }
          
          const ordem = parseInt(campos[5]) || 1;
          
          const etapa = new Etapa(
            campos[1] || '',
            prazo,
            ordem,
            campos[7] || ''
          );
          
          etapa.status = (campos[3] as StatusEtapa) || StatusEtapa.PENDENTE;
          etapa.funcionariosIds = campos[4] ? campos[4].split(';').filter(Boolean) : [];
          
          if (campos[6]) {
            try {
              etapa.dataInicio = new Date(campos[6]);
              if (isNaN(etapa.dataInicio.getTime())) etapa.dataInicio = undefined;
            } catch (e) {
              etapa.dataInicio = undefined;
            }
          }
          
          if (campos[7] && campos.length > 7) {
            try {
              etapa.dataConclusao = new Date(campos[8]);
              if (isNaN(etapa.dataConclusao.getTime())) etapa.dataConclusao = undefined;
            } catch (e) {
              etapa.dataConclusao = undefined;
            }
          }
          
          this.etapas.push({ aeronaveCodigo, etapa });
        }
      }
    } catch (error) {
      this.etapas = [];
    }
  }
}
