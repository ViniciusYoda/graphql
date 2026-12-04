import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import {
    CREATE_USER_MUTATION,
    LOGIN_MUTATION,
    type CreateUserMutationVariables,
    type LoginMutationData,
    type LoginMutationVariables
} from './graphql';
import { apolloClient } from './apollo';
import TaskBoard from './TaskBoard';

export default function App() {
    const [token, setToken] = useState(() => sessionStorage.getItem('accessToken'));

    function handleAuthenticated(nextToken: string) {
        sessionStorage.setItem('accessToken', nextToken);
        setToken(nextToken);
    }

    async function handleLogout() {
        sessionStorage.removeItem('accessToken');
        setToken(null);
        await apolloClient.clearStore();
    }

    return (
        <main className="app-shell">
            <header className="topbar">
                <a className="brand" href="/" aria-label="Taskflow início">
                    <span className="brand-mark">t</span>
                    <span>taskflow<span className="brand-period">.</span></span>
                </a>
                <div className="topbar-meta">
                    <span className="live-dot" />
                    <span>GraphQL em tempo real</span>
                </div>
            </header>

            {token
                ? <TaskBoard onLogout={handleLogout} />
                : <AuthPanel onAuthenticated={handleAuthenticated} />}
        </main>
    );
}

interface AuthPanelProps {
    onAuthenticated: (token: string) => void;
}

function AuthPanel({ onAuthenticated }: AuthPanelProps) {
    const [registerMode, setRegisterMode] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [formError, setFormError] = useState('');
    const [createUser, { loading: registering }] = useMutation<unknown, CreateUserMutationVariables>(CREATE_USER_MUTATION);
    const [login, { loading: loggingIn }] = useMutation<LoginMutationData, LoginMutationVariables>(LOGIN_MUTATION);
    const busy = registering || loggingIn;

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setFormError('');
        try {
            if (registerMode) {
                await createUser({ variables: { input: { nome: name.trim(), email: email.trim(), senha: password } } });
            }
            const result = await login({
                variables: { input: { email: email.trim(), senha: password } }
            });
            const accessToken = result.data?.login.token;
            if (!accessToken) throw new Error('O servidor não retornou um token de acesso.');
            onAuthenticated(accessToken);
        } catch (error) {
            setFormError(error instanceof Error ? error.message : 'Não foi possível autenticar.');
        }
    }

    function toggleMode() {
        setRegisterMode(value => !value);
        setFormError('');
    }

    return (
        <section className="auth-layout">
            <div className="intro-copy">
                <span className="eyebrow"><span className="eyebrow-line" /> UM ESPAÇO QUE ACOMPANHA SEU RITMO</span>
                <h1>Trabalhe com<br />mais <span>leveza.</span></h1>
                <p>Organize suas tarefas, mantenha tudo em sincronia e acompanhe cada mudança ao vivo.</p>
                <div className="feature-list">
                    <div><span className="feature-check">✓</span> Atualizações aparecem na hora</div>
                    <div><span className="feature-check">✓</span> Uma lista compartilhada</div>
                </div>
            </div>

            <form className="auth-card" onSubmit={handleSubmit}>
                <div className="card-kicker">{registerMode ? 'COMECE AGORA' : 'BEM-VINDO DE VOLTA'}</div>
                <h2>{registerMode ? 'Crie sua conta' : 'Acesse seu espaço'}</h2>
                <p className="card-subtitle">
                    {registerMode ? 'Um ritmo melhor começa com um pequeno passo.' : 'Suas tarefas estão esperando por você.'}
                </p>

                {registerMode && (
                    <label className="field">
                        <span>Seu nome</span>
                        <input autoComplete="name" value={name} onChange={event => setName(event.target.value)} required />
                    </label>
                )}
                <label className="field">
                    <span>E-mail</span>
                    <input
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={event => setEmail(event.target.value)}
                        placeholder="voce@empresa.com"
                        required
                    />
                </label>
                <label className="field">
                    <span>Senha</span>
                    <input
                        type="password"
                        autoComplete={registerMode ? 'new-password' : 'current-password'}
                        minLength={registerMode ? 8 : undefined}
                        value={password}
                        onChange={event => setPassword(event.target.value)}
                        placeholder={registerMode ? 'Pelo menos 8 caracteres' : 'Digite sua senha'}
                        required
                    />
                </label>

                {formError && <p className="form-error" role="alert">{formError}</p>}
                <button className="primary-button auth-submit" type="submit" disabled={busy}>
                    {busy ? 'Aguarde…' : registerMode ? 'Criar conta' : 'Entrar'}
                    {!busy && <span aria-hidden="true">↗</span>}
                </button>
                <div className="auth-switch">
                    {registerMode ? 'Já tem uma conta?' : 'Novo por aqui?'}
                    <button type="button" onClick={toggleMode}>
                        {registerMode ? 'Entrar' : 'Criar conta'}
                    </button>
                </div>
                <div className="secure-note"><span>◆</span> Autenticação protegida com JWT</div>
            </form>
        </section>
    );
}
