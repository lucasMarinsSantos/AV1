import * as fs from 'fs';
import * as path from 'path';

export class FileService {
    private static dataDir: string = path.resolve(process.cwd(), 'src/data');

    public static async inicializar(): Promise<void> {
        if (!fs.existsSync(this.dataDir)) {
            fs.mkdirSync(this.dataDir, { recursive: true });
        }
        
        const relatoriosDir = path.join(this.dataDir, 'relatorios');
        if (!fs.existsSync(relatoriosDir)) {
            fs.mkdirSync(relatoriosDir, { recursive: true });
        }

        const arquivos = [
            'aeronaves.txt',
            'pecas.txt',
            'etapas.txt',
            'funcionarios.txt',
            'testes.txt'
        ];

        for (const arquivo of arquivos) {
            const caminhoArquivo = path.join(this.dataDir, arquivo);
            if (!fs.existsSync(caminhoArquivo)) {
                fs.writeFileSync(caminhoArquivo, '', 'utf8');
            }
        }
    }

    public static async salvarDados(nomeArquivo: string, linhas: string[]): Promise<boolean> {
        try {
            const caminhoArquivo = path.join(this.dataDir, nomeArquivo);
            const conteudo = linhas.join('\n') + (linhas.length ? '\n' : '');
            fs.writeFileSync(caminhoArquivo, conteudo, 'utf8');
            return true;
        } catch (error) {
            console.error(`Erro ao salvar dados em ${nomeArquivo}:`, error);
            return false;
        }
    }

    public static async carregarDados(nomeArquivo: string): Promise<string[]> {
        try {
            const caminhoArquivo = path.join(this.dataDir, nomeArquivo);
            if (!fs.existsSync(caminhoArquivo)) {
                return [];
            }
            
            const conteudo = fs.readFileSync(caminhoArquivo, 'utf8');
            return conteudo.split('\n').filter(linha => linha.trim() !== '');
        } catch (error) {
            console.error(`Erro ao carregar dados de ${nomeArquivo}:`, error);
            return [];
        }
    }

    public static async salvarRelatorio(nomeArquivo: string, conteudo: string): Promise<string> {
        try {
            const caminhoArquivo = path.join(this.dataDir, 'relatorios', nomeArquivo);
            fs.writeFileSync(caminhoArquivo, conteudo, 'utf8');
            return caminhoArquivo;
        } catch (error) {
            console.error(`Erro ao salvar relatório ${nomeArquivo}:`, error);
            throw error;
        }
    }

    public static async lerRelatorio(nomeArquivo: string): Promise<string> {
        try {
            const caminhoArquivo = path.join(this.dataDir, 'relatorios', nomeArquivo);
            return fs.readFileSync(caminhoArquivo, 'utf8');
        } catch (error) {
            console.error(`Erro ao ler relatório ${nomeArquivo}:`, error);
            throw error;
        }
    }

    public static listarRelatorios(): string[] {
        try {
            const relatoriosDir = path.join(this.dataDir, 'relatorios');
            return fs.readdirSync(relatoriosDir).filter(arquivo => arquivo.endsWith('.txt'));
        } catch (error) {
            console.error('Erro ao listar relatórios:', error);
            return [];
        }
    }

    public static async excluirRelatorio(nomeArquivo: string): Promise<boolean> {
        try {
            const caminhoArquivo = path.join(this.dataDir, 'relatorios', nomeArquivo);
            if (fs.existsSync(caminhoArquivo)) {
                fs.unlinkSync(caminhoArquivo);
                return true;
            }
            return false;
        } catch (error) {
            console.error(`Erro ao excluir relatório ${nomeArquivo}:`, error);
            return false;
        }
    }
}
