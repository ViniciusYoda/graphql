import { useState } from 'react';
import { useMutation, useQuery, useSubscription } from '@apollo/client/react';
import {
    CREATE_TASK_MUTATION,
    DELETE_TASK_MUTATION,
    TASK_EVENT_SUBSCRIPTION,
    TASKS_QUERY,
    UPDATE_TASK_MUTATION,
    type CreateTaskMutationVariables,
    type DeleteTaskMutationVariables,
    type Task,
    type TaskEventsData,
    type TasksQueryData,
    type TaskStatus,
    type UpdateTaskMutationVariables
} from './graphql';

interface TaskBoardProps {
    onLogout: () => void;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
    TODO: 'A fazer',
    IN_PROGRESS: 'Em andamento',
    DONE: 'Concluída'
};

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
    TODO: 'IN_PROGRESS',
    IN_PROGRESS: 'DONE',
    DONE: 'TODO'
};

export default function TaskBoard({ onLogout }: TaskBoardProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [formError, setFormError] = useState('');
    const { data, loading, error } = useQuery<TasksQueryData>(TASKS_QUERY);
    const [createTask, { loading: creating }] = useMutation<unknown, CreateTaskMutationVariables>(
        CREATE_TASK_MUTATION,
        { refetchQueries: [{ query: TASKS_QUERY }], awaitRefetchQueries: true }
    );
    const [updateTask] = useMutation<unknown, UpdateTaskMutationVariables>(
        UPDATE_TASK_MUTATION,
        { refetchQueries: [{ query: TASKS_QUERY }], awaitRefetchQueries: true }
    );
    const [deleteTask] = useMutation<unknown, DeleteTaskMutationVariables>(
        DELETE_TASK_MUTATION,
        { refetchQueries: [{ query: TASKS_QUERY }], awaitRefetchQueries: true }
    );

    const { error: subscriptionError } = useSubscription<TaskEventsData>(TASK_EVENT_SUBSCRIPTION, {
        onData({ client, data: result }) {
            const event = result.data?.taskEvents;
            if (!event) return;
            client.cache.updateQuery<TasksQueryData>({ query: TASKS_QUERY }, current => {
                if (!current) return current;
                const remaining = current.tasks.filter(task => task.id !== event.task.id);
                if (event.type === 'DELETED') return { tasks: remaining };
                return { tasks: [...remaining, event.task].sort((a, b) => Number(a.id) - Number(b.id)) };
            });
        }
    });

    async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setFormError('');
        try {
            await createTask({
                variables: { input: { title: title.trim(), description: description.trim() || null } }
            });
            setTitle('');
            setDescription('');
        } catch (createError) {
            setFormError(createError instanceof Error ? createError.message : 'Could not create task.');
        }
    }

    async function handleStatusChange(task: Task) {
        try {
            await updateTask({
                variables: { id: task.id, input: { status: NEXT_STATUS[task.status] } }
            });
        } catch (updateError) {
            setFormError(updateError instanceof Error ? updateError.message : 'Could not update task.');
        }
    }

    async function handleDelete(id: string) {
        try {
            await deleteTask({ variables: { id } });
        } catch (deleteError) {
            setFormError(deleteError instanceof Error ? deleteError.message : 'Could not delete task.');
        }
    }

    const tasks = data?.tasks ?? [];
    const completed = tasks.filter(task => task.status === 'DONE').length;

    return (
        <section className="board">
            <div className="board-header">
                <div>
                    <span className="eyebrow"><span className="eyebrow-line" /> SEU ESPAÇO DE TRABALHO</span>
                    <h1>Um bom trabalho<br /><span>começa aqui.</span></h1>
                </div>
                <button className="logout-button" onClick={onLogout} type="button">Sair <span>↗</span></button>
            </div>

            <div className="board-stats">
                <div className="stat-card">
                    <span className="stat-label">TOTAL DE TAREFAS</span>
                    <strong>{tasks.length.toString().padStart(2, '0')}</strong>
                </div>
                <div className="stat-card">
                    <span className="stat-label">CONCLUÍDAS</span>
                    <strong>{completed.toString().padStart(2, '0')}</strong>
                </div>
                <div className="stat-card live-stat">
                    <span className="live-dot" />
                    <div><span className="stat-label">SINCRONIZAÇÃO</span><strong>{subscriptionError ? 'Reconectando' : 'Conectada'}</strong></div>
                </div>
            </div>

            <form className="create-task" onSubmit={handleCreate}>
                <div className="create-task-heading">
                    <div><span className="section-index">01</span><h2>Vamos avançar um pouco</h2></div>
                    <span className="quiet-label">NOVA TAREFA</span>
                </div>
                <div className="task-form-row">
                    <input
                        aria-label="Título da tarefa"
                        value={title}
                        onChange={event => setTitle(event.target.value)}
                        placeholder="O que você precisa fazer?"
                        maxLength={200}
                        required
                    />
                    <input
                        aria-label="Descrição da tarefa"
                        value={description}
                        onChange={event => setDescription(event.target.value)}
                        placeholder="Adicione uma descrição (opcional)"
                        maxLength={1000}
                    />
                    <button className="primary-button add-button" type="submit" disabled={creating || !title.trim()}>
                        {creating ? 'Adicionando…' : 'Adicionar'} <span>＋</span>
                    </button>
                </div>
                {formError && <p className="form-error" role="alert">{formError}</p>}
            </form>

            <section className="task-section">
                <div className="task-list-heading">
                    <div><span className="section-index">02</span><h2>Suas tarefas</h2><span className="task-count">{tasks.length}</span></div>
                    <span className="quiet-label">COMPARTILHADAS · AO VIVO</span>
                </div>

                {loading && <div className="empty-state">Carregando suas tarefas…</div>}
                {error && <div className="empty-state error-text">Não foi possível carregar: {error.message}</div>}
                {subscriptionError && (
                    <p className="form-error" role="status">Conexão em tempo real indisponível: {subscriptionError.message}</p>
                )}
                {!loading && !error && tasks.length === 0 && (
                    <div className="empty-state">
                        <span className="empty-icon">✳</span>
                        <strong>Tudo em branco por aqui.</strong>
                        <span>Adicione sua primeira tarefa e comece.</span>
                    </div>
                )}
                {!loading && !error && tasks.length > 0 && (
                    <ul className="task-list">
                        {tasks.map(task => (
                            <li className={`task-row ${task.status === 'DONE' ? 'task-complete' : ''}`} key={task.id}>
                                <button
                                    className={`task-check ${task.status === 'DONE' ? 'checked' : ''}`}
                                    aria-label={`${task.status === 'DONE' ? 'Reabrir' : 'Avançar'} ${task.title}`}
                                    onClick={() => void handleStatusChange(task)}
                                    type="button"
                                >
                                    {task.status === 'DONE' ? '✓' : ''}
                                </button>
                                <div className="task-copy">
                                    <strong>{task.title}</strong>
                                    {task.description && <span>{task.description}</span>}
                                </div>
                                <span className={`status-pill status-${task.status.toLowerCase().replace('_', '-')}`}>
                                    {STATUS_LABELS[task.status]}
                                </span>
                                <button
                                    className="delete-task"
                                    aria-label={`Excluir ${task.title}`}
                                    onClick={() => void handleDelete(task.id)}
                                    type="button"
                                >×</button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
            <footer className="board-footer">
                <span>As mudanças de todos aparecem na hora.</span>
                <span><i className="live-dot" /> AO VIVO</span>
            </footer>
        </section>
    );
}
