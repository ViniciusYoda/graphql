import type { GraphQLResolveInfo } from 'graphql';
import type { AuthenticationError } from './errors/AuthenticationError';
import type { DataSources } from './datasources';

export type UserStatus = 'ATIVO' | 'INATIVO';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type ContactType = 'EMAIL' | 'TELEFONE';

export interface User {
    id: number;
    nome: string;
    email: string;
    telefone_fixo: string | null;
    status: UserStatus;
    password_hash: string | null;
}

export interface Profile {
    id: number;
    usuario_id: number;
    bio: string;
    cidade: string;
}

export interface Contact {
    id: number;
    usuario_id: number;
    tipo: ContactType;
    valor: string;
}

export interface Task {
    id: number;
    title: string;
    description: string | null;
    status: TaskStatus;
}

export interface AuthenticatedUser {
    id: number;
    email: string;
}

export interface AppContext {
    dataSources: DataSources;
    user: AuthenticatedUser | null;
    authError: AuthenticationError | null;
}

export type Resolver<Parent, Args, Result> = (
    parent: Parent,
    args: Args,
    context: AppContext,
    info: GraphQLResolveInfo
) => Result | Promise<Result>;
