import Link from "next/link";
import { exigirUsuario } from "@/lib/sessao";
import FormularioCategoria from "../formulario";

export default async function NovaCategoria({
  searchParams,
}: {
  searchParams: Promise<{ voltar?: string }>;
}) {
  await exigirUsuario();
  const { voltar } = await searchParams;
  const veioDoGasto = voltar === "novo";

  return (
    <main className="space-y-5">
      <Link
        href={veioDoGasto ? "/novo" : "/categorias"}
        className="inline-flex min-h-11 items-center text-ink-soft"
      >
        ← {veioDoGasto ? "Novo gasto" : "Categorias"}
      </Link>
      <h1 className="font-display text-2xl">Nova categoria</h1>
      <FormularioCategoria voltar={veioDoGasto ? "novo" : undefined} />
    </main>
  );
}
