import { and, asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import Gato from "@/components/Gato";
import { db } from "@/db";
import { cartoes, categorias, despesas, usuarios } from "@/db/schema";
import { formatarData, hojeEmSaoPaulo, lerData, paraTexto } from "@/lib/datas";
import { formatarReais } from "@/lib/dinheiro";
import { exigirUsuario } from "@/lib/sessao";

export const dynamic = "force-dynamic"; // "hoje" precisa ser o de hoje, sempre

export default async function Faturas({ params }: { params: Promise<{ id: string }> }) {
  await exigirUsuario();
  const { id } = await params;
  const numero = Number(id);
  if (!Number.isInteger(numero)) notFound();

  const cartao = db.select().from(cartoes).where(eq(cartoes.id, numero)).get();
  if (!cartao) notFound();

  // Só o crédito entra na fatura (débito já saiu da conta no dia)
  const linhas = db
    .select({
      id: despesas.id,
      descricao: despesas.descricao,
      valor: despesas.valorCentavos,
      parcela: despesas.parcela,
      totalParcelas: despesas.totalParcelas,
      data: despesas.data,
      vencimento: despesas.dataPagamento,
      emoji: categorias.emoji,
      pagador: usuarios.nome,
    })
    .from(despesas)
    .innerJoin(categorias, eq(categorias.id, despesas.categoriaId))
    .leftJoin(usuarios, eq(usuarios.id, despesas.pagadorId))
    .where(and(eq(despesas.cartaoId, numero), eq(despesas.forma, "credito")))
    .orderBy(asc(despesas.dataPagamento), asc(despesas.data), asc(despesas.id))
    .all();

  // Agrupa por vencimento: cada vencimento é uma fatura
  type Linha = (typeof linhas)[number];
  const porVencimento = new Map<string, Linha[]>();
  for (const l of linhas) {
    const lista = porVencimento.get(l.vencimento) ?? [];
    lista.push(l);
    porVencimento.set(l.vencimento, lista);
  }
  const faturas = [...porVencimento.entries()].map(([vencimento, itens]) => ({
    vencimento,
    itens,
    total: itens.reduce((soma, i) => soma + i.valor, 0),
  }));

  const hoje = paraTexto(hojeEmSaoPaulo());
  const proximas = faturas.filter((f) => f.vencimento >= hoje);
  const anteriores = faturas.filter((f) => f.vencimento < hoje).reverse();

  const bloco = (f: (typeof faturas)[number], aberta: boolean) => (
    <details key={f.vencimento} open={aberta} className="rounded-3xl bg-white p-4">
      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
        <span>
          <span className="block font-display text-lg">
            Vence {formatarData(lerData(f.vencimento)!)}
          </span>
          <span className="text-xs text-ink-soft">
            {f.itens.length} {f.itens.length === 1 ? "lançamento" : "lançamentos"}
          </span>
        </span>
        <span className="font-display text-lg">{formatarReais(f.total)}</span>
      </summary>
      <ul className="mt-3 space-y-2">
        {f.itens.map((i) => (
          <li key={i.id} className="flex items-center gap-3 rounded-2xl bg-cream p-3">
            <span className="text-xl" aria-hidden="true">
              {i.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">
                {i.descricao}
                {i.totalParcelas > 1 ? ` (${i.parcela}/${i.totalParcelas})` : ""}
              </p>
              <p className="text-xs text-ink-soft">
                Compra em {formatarData(lerData(i.data)!)} · {i.pagador ?? "Dividido"}
              </p>
            </div>
            <p className="shrink-0 font-display">{formatarReais(i.valor)}</p>
          </li>
        ))}
      </ul>
    </details>
  );

  return (
    <main className="space-y-5">
      <Link href="/cartoes" className="inline-flex min-h-11 items-center text-ink-soft">
        ← Cartões
      </Link>

      <header className="space-y-1">
        <h1 className="font-display text-2xl">{cartao.nome}</h1>
        <p className="text-sm text-ink-soft">
          {cartao.banco} · Fecha dia {cartao.diaFechamento} · Vence dia {cartao.diaVencimento}
        </p>
        <Link
          href={`/cartoes/${cartao.id}`}
          className="inline-flex min-h-11 items-center text-sm font-bold underline"
        >
          Editar cartão
        </Link>
      </header>

      {faturas.length === 0 ? (
        <section className="flex flex-col items-center gap-3 rounded-3xl bg-white p-6 text-center">
          <Gato className="size-20" />
          <p className="font-display text-lg">Nenhuma compra no crédito ainda, miau!</p>
        </section>
      ) : (
        <>
          {proximas.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-lg">Próximas faturas</h2>
              {proximas.map((f, i) => bloco(f, i === 0))}
            </section>
          )}
          {anteriores.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-lg">Anteriores</h2>
              {anteriores.map((f) => bloco(f, false))}
            </section>
          )}
        </>
      )}
    </main>
  );
}
