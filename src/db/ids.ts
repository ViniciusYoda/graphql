export default function idInteiro(id: string | number): number | null {
    const numero = Number(id);
    return Number.isInteger(numero) && numero > 0 && numero <= 2147483647 ? numero : null;
}
