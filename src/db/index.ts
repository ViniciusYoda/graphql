import type { UserStatus } from '../types';

export interface SeedUser {
    id: number;
    nome: string;
    email: string;
    telefone_fixo: string;
    status: UserStatus;
}

const usuarios: SeedUser[] = [
    {
        id: 1,
        nome: "Paulo",
        email: "paulo@email.com",
        telefone_fixo: "11 1234 1234",
        status: "ATIVO"
    },
    {
        id: 2,
        nome: "Lucas",
        email: "lucas@email.com",
        telefone_fixo: "34 1234 1234",
        status: "INATIVO"
    },
];

export default usuarios;
