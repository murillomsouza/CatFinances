"use client";

import { useActionState, useState } from "react";
import { excluirCategoria, salvarCategoria } from "./actions";

type Categoria = { id: number; nome: string; emoji: string };
type Estado = { erro?: string; valores?: { nome: string } };

const SUGESTOES = [
  "🐾", "🐱", "🍔", "🍕", "☕", "🎮", "🚗", "⛽", "🏠", "💡",
  "💊", "🏥", "✈️", "🎁", "📚", "💅", "🐶", "🎬", "🏋️", "🧾",
];

const estiloCampo =
  "min-h-12 w-full rounded-2xl border border-blush-200 bg-white px-4 text-base outline-none focus:border-blush-400";

export default function FormularioCategoria({
  categoria,
  voltar,
}: {
  categoria?: Categoria;
  voltar?: string;
}) {
  const [estado, acao, pendente] = useActionState(salvarCategoria, {} as Estado);
  const [emoji, setEmoji] = useState(categoria?.emoji ?? "🐾");

  return (
    <>
      <form action={acao} className="space-y-5">
        {categoria && <input type="hidden" name="id" value={categoria.id} />}
        {voltar && <input type="hidden" name="voltar" value={voltar} />}

        <label className="block space-y-1">
          <span className="text-sm text-ink-soft">Nome</span>
          <input
            name="nome"
            maxLength={24}
            required
            placeholder="Ex.: Lazer"
            defaultValue={estado.valores?.nome ?? categoria?.nome ?? ""}
            className={estiloCampo}
          />
        </label>

        <div className="space-y-2">
          <span className="text-sm text-ink-soft">Ícone</span>
          <div className="flex flex-wrap gap-2">
            {SUGESTOES.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmoji(e)}
                aria-pressed={emoji === e}
                aria-label={`Usar o ícone ${e}`}
                className={`flex size-11 items-center justify-center rounded-2xl border text-xl ${
                  emoji === e ? "border-blush-400 bg-blush-200" : "border-blush-200 bg-white"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
          <label className="block space-y-1">
            <span className="text-xs text-ink-soft">Ou digite ou cole outro emoji</span>
            <input
              name="emoji"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              autoComplete="off"
              className={`${estiloCampo} text-2xl`}
            />
          </label>
        </div>

        <p role="alert" aria-live="polite" className="min-h-5 text-sm font-bold">
          {estado.erro}
        </p>

        <button
          type="submit"
          disabled={pendente}
          className="min-h-12 w-full rounded-full bg-blush-400 font-bold disabled:opacity-60"
        >
          {pendente ? "Salvando..." : "Salvar categoria"}
        </button>
      </form>

      {categoria && (
        <form
          action={excluirCategoria}
          onSubmit={(e) => {
            if (!confirm("Excluir esta categoria?")) e.preventDefault();
          }}
          className="mt-3"
        >
          <input type="hidden" name="id" value={categoria.id} />
          <button type="submit" className="min-h-12 w-full rounded-full bg-blush-100 font-bold">
            Excluir categoria
          </button>
        </form>
      )}
    </>
  );
}
