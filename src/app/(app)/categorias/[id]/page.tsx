import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { categorias } from "@/db/schema";
import { exigirUsuario } from "@/lib/sessao";
import FormularioCategoria from "../formulario";

export default async function EditarCategoria({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string }>;
}) {
  await exigirUsuario();
  const { id } = await params;
  const { erro } = await searchParams;
  const numero = Number(id);
  if (!Number.isInteger(numero)) notFound();

  const categoria = db.select().from(categorias).where(eq(categorias.id, numero)).get();
  if (!categoria) notFound();

  return (
    <main className="space-y-5">
      <Link href="/categorias" className="inline-flex min-h-11 items-center text-ink-soft">
        ← Categorias
      </Link>
      <h1 className="font-display text-2xl">Editar categoria</h1>
      {erro === "em-uso" && (
        <p role="alert" className="rounded-2xl bg-peach p-3 text-sm font-bold">
          Essa categoria tem gastos lançados, então não dá para excluir. Você pode mudar o nome
          e o ícone, e os gastos antigos acompanham.
        </p>
      )}
      {erro === "ultima" && (
        <p role="alert" className="rounded-2xl bg-peach p-3 text-sm font-bold">
          Precisa existir pelo menos uma categoria.
        </p>
      )}
      <FormularioCategoria categoria={categoria} />
    </main>
  );
}
