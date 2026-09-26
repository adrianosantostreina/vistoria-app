import type { SQLiteDatabase } from 'expo-sqlite'
import { SCHEMA } from './schema'
import { semear } from './seed'

/**
 * Roda antes de qualquer tela montar (ver `onInit` em SQLiteProvider,
 * src/app/_layout.tsx). Schema é idempotente (`CREATE TABLE IF NOT EXISTS`);
 * a semente só entra se o banco estiver vazio.
 */
export async function iniciarBanco(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(SCHEMA)
  await semear(db)
}
