import { gql } from '@apollo/client';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskEventType = 'CREATED' | 'UPDATED' | 'DELETED';

export interface Task {
    id: string;
    title: string;
    description: string | null;
    status: TaskStatus;
}

export interface TasksQueryData {
    tasks: Task[];
}

export const TASKS_QUERY = gql`
    query Tasks {
        tasks {
            id
            title
            description
            status
        }
    }
`;

export const TASK_EVENT_SUBSCRIPTION = gql`
    subscription TaskEvents {
        taskEvents {
            type
            task {
                id
                title
                description
                status
            }
        }
    }
`;

export interface TaskEventsData {
    taskEvents: {
        type: TaskEventType;
        task: Task;
    };
}

export const LOGIN_MUTATION = gql`
    mutation Login($input: LoginInput!) {
        login(input: $input) {
            token
            usuario {
                id
                nome
                email
            }
        }
    }
`;

export interface LoginMutationData {
    login: {
        token: string;
        usuario: {
            id: number;
            nome: string;
            email: string;
        };
    };
}

export interface LoginMutationVariables {
    input: { email: string; senha: string };
}

export const CREATE_USER_MUTATION = gql`
    mutation CreateUser($input: CriarUsuarioInput!) {
        criarUsuario(input: $input) {
            id
        }
    }
`;

export interface CreateUserMutationVariables {
    input: { nome: string; email: string; senha: string };
}

export const CREATE_TASK_MUTATION = gql`
    mutation CreateTask($input: CreateTaskInput!) {
        createTask(input: $input) {
            id
            title
            description
            status
        }
    }
`;

export interface CreateTaskMutationVariables {
    input: { title: string; description?: string | null };
}

export const UPDATE_TASK_MUTATION = gql`
    mutation UpdateTask($id: ID!, $input: UpdateTaskInput!) {
        updateTask(id: $id, input: $input) {
            id
            title
            description
            status
        }
    }
`;

export interface UpdateTaskMutationVariables {
    id: string;
    input: { status: TaskStatus };
}

export const DELETE_TASK_MUTATION = gql`
    mutation DeleteTask($id: ID!) {
        deleteTask(id: $id) {
            id
        }
    }
`;

export interface DeleteTaskMutationVariables {
    id: string;
}
