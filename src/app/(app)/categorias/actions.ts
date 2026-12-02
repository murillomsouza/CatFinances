"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { categorias, despesas } from "@/db/schema";
import { lerEmoji } from "@/lib/categoria";
import { exigirUsuario } from "@/lib/sessao";

type Estado = { erro?: string; valores?: { nome: string } };

const MAXIMO_DE_CATEGORIAS = 40;

function atualizarTelas() {
  revalidatePath("/categorias");
  revalidatePath("/novo");
  revalidatePath("/");
}

export async function salvarCategoria(_anterior: Estado, formData: FormData): Promise<Estado> {
  await exigirUsuario();

  const id = Number(formData.get("id")) || null;
  const nome = String(formData.get("nome") ?? "").trim().replace(/\s+/g, " ");
  const emoji = lerEmoji(String(formData.get("emoji") ?? ""));
  const voltarParaGasto = formData.get("voltar") === "novo";
  const valores = { nome }; // devolvido para a tela não apagar o que foi digitado

  if (!nome || nome.length > 24) return { erro: "Dê um nome à categoria (até 24 letras).", valores };
  if (!emoji) return { erro: "O ícone deve ser um único emoji. Escolha um da lista.", valores };

  const existentes = db.select().from(categorias).all();
  const igual = (a: string, b: string) => a.toLocaleLowerCase("pt-BR") === b.toLocaleLowerCase("pt-BR");
  if (existentes.some((c) => c.id !== id && igual(c.nome, nome))) {
    return { erro: "Já existe uma categoria com esse nome.", valores };
  }

  if (id) {
    if (!existentes.some((c) => c.id === id)) return { erro: "Categoria não encontrada.", valores };
    db.update(categorias).set({ nome, emoji }).where(eq(categorias.id, id)).run();
  } else {
    if (existentes.length >= MAXIMO_DE_CATEGORIAS) {
      return { erro: `O limite é de ${MAXIMO_DE_CATEGORIAS} categorias.`, valores };
    }
    db.insert(categorias).values({ nome, emoji }).run();
  }

  atualizarTelas();
  redirect(voltarParaGasto ? "/novo" : "/categorias");
}

export async function excluirCategoria(formData: FormData) {
  await exigirUsuario();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) redirect("/categorias");

  // Categoria com lançamentos não pode sumir
  const emUso = db.select({ id: despesas.id }).from(despesas).where(eq(despesas.categoriaId, id)).get();
  if (emUso) redirect(`/categorias/${id}?erro=em-uso`);

  // Sempre precisa sobrar pelo menos uma
  if (db.select({ id: categorias.id }).from(categorias).all().length <= 1) {
    redirect(`/categorias/${id}?erro=ultima`);
  }

  db.delete(categorias).where(eq(categorias.id, id)).run();
  atualizarTelas();
  redirect("/categorias");
}
