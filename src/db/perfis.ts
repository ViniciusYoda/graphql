export interface SeedProfile {
    id: string;
    usuarioId: number;
    bio: string;
    cidade: string;
}

const perfis: SeedProfile[] = [
    {
        id: "1",
        usuarioId: 1,
        bio: "Estudando GraphQL.",
        cidade: "São Paulo"
    },
    {
        id: "2",
        usuarioId: 2,
        bio: "Desenvolvendo APIs.",
        cidade: "Uberlândia"
    }
];

export default perfis;
