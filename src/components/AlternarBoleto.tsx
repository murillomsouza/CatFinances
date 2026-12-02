import { alternarBoleto } from "@/app/(app)/lancamentos/actions";

export default function AlternarBoleto({ grupoId, pago }: { grupoId: string; pago: boolean }) {
  return (
    <form action={alternarBoleto}>
      <input type="hidden" name="grupoId" value={grupoId} />
      <button
        type="submit"
        aria-label={pago ? "Boleto pago. Tocar para voltar a pendente" : "Marcar boleto como pago"}
        className={`mt-2 flex min-h-11 items-center rounded-full px-4 text-sm font-bold ${
          pago ? "bg-mint" : "bg-peach"
        }`}
      >
        {pago ? "✓ Pago" : "Marcar como pago"}
      </button>
    </form>
  );
}
