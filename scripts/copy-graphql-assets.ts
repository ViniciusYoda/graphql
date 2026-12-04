import { cpSync, mkdirSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const sourceRoot = resolve('src/graphql/modules');
const outputRoot = resolve('dist/src/graphql/modules');

function copySchemas(directory: string): void {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const source = join(directory, entry.name);
        if (entry.isDirectory()) {
            copySchemas(source);
        } else if (entry.isFile() && entry.name.endsWith('.gql')) {
            const target = join(outputRoot, relative(sourceRoot, source));
            mkdirSync(resolve(target, '..'), { recursive: true });
            cpSync(source, target);
        }
    }
}

copySchemas(sourceRoot);
