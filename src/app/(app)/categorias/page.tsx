import { eq, sql } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { categorias, despesas } from "@/db/schema";
import { exigirUsuario } from "@/lib/sessao";

export default async function Categorias() {
  await exigirUsuario();

  const lista = db
    .select({
      id: categorias.id,
      nome: categorias.nome,
      emoji: categorias.emoji,
      usos: sql<number>`count(distinct ${despesas.grupoId})`, // compras, e não parcelas
    })
    .from(categorias)
    .leftJoin(despesas, eq(despesas.categoriaId, categorias.id))
    .groupBy(categorias.id)
    .orderBy(categorias.id)
    .all();

  return (
    <main className="space-y-5">
      <Link href="/mais" className="inline-flex min-h-11 items-center text-ink-soft">
        ← Mais
      </Link>
      <header className="flex items-center justify-between">
        <h1 className="font-display text-2xl">Categorias</h1>
        <Link
          href="/categorias/nova"
          className="flex min-h-11 items-center rounded-full bg-blush-400 px-5 font-bold"
        >
          + Nova
        </Link>
      </header>

      <ul className="space-y-2">
        {lista.map((c) => (
          <li key={c.id}>
            <Link
              href={`/categorias/${c.id}`}
              className="flex min-h-14 items-center gap-3 rounded-2xl bg-white p-3"
            >
              <span className="text-2xl" aria-hidden="true">
                {c.emoji}
              </span>
              <span className="flex-1 font-bold">{c.nome}</span>
              <span className="text-xs text-ink-soft">
                {c.usos === 0 ? "sem gastos" : c.usos === 1 ? "1 gasto" : `${c.usos} gastos`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
