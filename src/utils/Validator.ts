export class Validator {
    public static isValidCodigo(codigo: string): boolean {
        return codigo.trim().length >= 3;
    }

    public static isValidModelo(modelo: string): boolean {
        return modelo.trim().length > 0;
    }

    public static isValidCapacidade(capacidade: number): boolean {
        return Number.isInteger(capacidade) && capacidade >= 0;
    }

    public static isValidAlcance(alcance: number): boolean {
        return Number.isInteger(alcance) && alcance > 0;
    }

    public static isValidNome(nome: string): boolean {
        return nome.trim().length > 0;
    }

    public static isValidTelefone(telefone: string): boolean {
        return telefone.trim().length >= 10;
    }

    public static isValidUsuario(usuario: string): boolean {
        return usuario.trim().length >= 3;
    }

    public static isValidSenha(senha: string): boolean {
        return senha.length >= 6;
    }

    public static isValidDuracao(duracao: number): boolean {
        return Number.isInteger(duracao) && duracao >= 0;
    }
}
