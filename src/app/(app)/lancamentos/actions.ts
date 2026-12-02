"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { despesas } from "@/db/schema";
import { exigirUsuario } from "@/lib/sessao";

// Alterna o boleto entre pago e pendente
export async function alternarBoleto(formData: FormData) {
  await exigirUsuario();
  const grupoId = String(formData.get("grupoId") ?? "");
  if (!grupoId) return;

  const filtro = and(eq(despesas.grupoId, grupoId), eq(despesas.forma, "boleto"));
  const atual = db.select({ pago: despesas.pago }).from(despesas).where(filtro).get();
  if (!atual) return;

  db.update(despesas).set({ pago: !atual.pago }).where(filtro).run();
  revalidatePath("/");
}
