import { Aeronave } from '../models/Aeronave';
import { Relatorio } from '../models/Relatorio';
import { FileService } from './FileService';
import { PecaService } from './PecaService';
import { EtapaService } from './EtapaService';
import { TesteService } from './TesteService';

export class RelatorioService {
  public static async gerarRelatorioFinal(aeronave: Aeronave, cliente: string, dataEntrega: Date, observacoes: string, certificacoes: string[]): Promise<string> {
    const pecas = await PecaService.listarPorAeronave(aeronave.codigo);
    const etapas = await EtapaService.listarPorAeronave(aeronave.codigo);
    const testes = await TesteService.listarPorAeronave(aeronave.codigo);

    const linhasEtapas = etapas.map(e => `    - ${e.nome} | Ordem ${e.ordem} | Status ${e.status} | Prazo ${e.prazo.toLocaleDateString('pt-BR')}`).join('\n');
    const linhasPecas = pecas.map(p => `    - ${p.nome} | ${p.tipo} | ${p.fornecedor} | Status ${p.status}`).join('\n');
    const linhasTestes = testes.map(t => `    - ${t.tipo} | Resultado ${t.resultado} | Data ${t.dataExecucao.toLocaleDateString('pt-BR')} | Resp. ${t.responsavel}`).join('\n');

    const rel = new Relatorio(aeronave, cliente, dataEntrega, observacoes, certificacoes);
    const cab = '='.repeat(80);
    const corpo =
`${cab}
RELATORIO FINAL DE ENTREGA
${cab}

INFORMACOES DA AERONAVE:
    Codigo: ${aeronave.codigo}
    Modelo: ${aeronave.modelo}
    Tipo: ${aeronave.tipo}
    Capacidade: ${aeronave.capacidade} passageiros
    Alcance: ${aeronave.alcance} km
    Data de Registro: ${aeronave.dataRegistro.toLocaleDateString('pt-BR')}

INFORMACOES DO CLIENTE:
    Nome/Empresa: ${cliente}
    Data de Entrega: ${dataEntrega.toLocaleDateString('pt-BR')}

ETAPAS DE PRODUCAO:
${linhasEtapas || '    Nenhuma etapa registrada'}

PECAS UTILIZADAS:
${linhasPecas || '    Nenhuma peca registrada'}

TESTES EXECUTADOS:
${linhasTestes || '    Nenhum teste registrado'}

CERTIFICACOES:
${(certificacoes && certificacoes.length) ? certificacoes.map(c => '    - ' + c).join('\n') : '    Nenhuma certificacao registrada'}

OBSERVACOES FINAIS:
    ${observacoes || 'Nenhuma observacao adicional'}

${cab}
Relatorio gerado em: ${rel.dataGeracao.toLocaleDateString('pt-BR')} as ${rel.dataGeracao.toLocaleTimeString('pt-BR')}
Sistema: Aerocode CLI v1.0.0
${cab}
`;
    const nome = `relatorio_${aeronave.codigo}_${Date.now()}.txt`;
    await FileService.salvarRelatorio(nome, corpo);
    return nome;
  }
}
