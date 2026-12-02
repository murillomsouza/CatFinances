import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import FormularioDespesa from "@/app/(app)/novo/formulario";
import { db } from "@/db";
import { cartoes, categorias, despesas, usuarios } from "@/db/schema";
import { hojeEmSaoPaulo, paraTexto } from "@/lib/datas";
import { centavosParaCampo } from "@/lib/dinheiro";
import { exigirUsuario } from "@/lib/sessao";

export const dynamic = "force-dynamic";

export default async function EditarLancamento({
  params,
}: {
  params: Promise<{ grupoId: string }>;
}) {
  const usuario = await exigirUsuario();
  const { grupoId } = await params;

  const linhas = db
    .select()
    .from(despesas)
    .where(eq(despesas.grupoId, grupoId))
    .orderBy(asc(despesas.parcela))
    .all();
  if (linhas.length === 0) notFound();

  const primeira = linhas[0];
  const total = linhas.reduce((soma, l) => soma + l.valorCentavos, 0);

  const inicial = {
    valor: centavosParaCampo(total), // o campo é o total da compra, não o da parcela
    descricao: primeira.descricao,
    categoriaId: String(primeira.categoriaId),
    forma: primeira.forma,
    cartaoId: primeira.cartaoId ? String(primeira.cartaoId) : "",
    parcelas: String(primeira.totalParcelas),
    data: primeira.data,
    vencimento: primeira.forma === "boleto" ? primeira.dataPagamento : primeira.data,
    statusBoleto: primeira.pago ? "pago" : "pendente",
    pagador: primeira.pagadorId ? String(primeira.pagadorId) : "dividido",
  };

  const listaCategorias = db.select().from(categorias).orderBy(categorias.id).all();
  const listaCartoes = db.select().from(cartoes).orderBy(cartoes.nome).all();
  const pessoas = db
    .select({ id: usuarios.id, nome: usuarios.nome })
    .from(usuarios)
    .orderBy(usuarios.id)
    .all();

  return (
    <main className="space-y-5">
      <Link href="/" className="inline-flex min-h-11 items-center text-ink-soft">
        ← Início
      </Link>
      <h1 className="font-display text-2xl">Editar gasto</h1>

      {linhas.length > 1 && (
        <p className="rounded-2xl bg-lilac p-3 text-sm">
          Esta compra tem {linhas.length} parcelas. Ao salvar, todas são recalculadas a partir do
          que estiver na tela.
        </p>
      )}

      <FormularioDespesa
        categorias={listaCategorias}
        cartoes={listaCartoes}
        pessoas={pessoas}
        usuarioId={usuario.id}
        hoje={paraTexto(hojeEmSaoPaulo())}
        grupoId={grupoId}
        inicial={inicial}
      />
    </main>
  );
}
