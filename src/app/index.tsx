import { useCallback, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect, useRouter } from 'expo-router'
import { useSQLiteContext } from 'expo-sqlite'
import { listarVistorias } from '@/db/repositorio'
import { progresso } from '@/services/vistorias'
import type { Vistoria } from '@/types'

const ROTULO_STATUS: Record<Vistoria['status'], string> = {
  agendada: 'Agendada',
  em_andamento: 'Em andamento',
  finalizada: 'Finalizada',
}

export default function ListaDeVistorias() {
  const db = useSQLiteContext()
  const router = useRouter()
  const [vistorias, setVistorias] = useState<Vistoria[]>([])

  // recarrega toda vez que a tela ganha foco — inclusive ao voltar do
  // checklist, para refletir o que acabou de ser preenchido
  useFocusEffect(
    useCallback(() => {
      let cancelado = false
      listarVistorias(db).then((lista) => {
        if (!cancelado) setVistorias(lista)
      })
      return () => {
        cancelado = true
      }
    }, [db]),
  )

  if (vistorias.length === 0) {
    return (
      <View style={styles.vazio}>
        <Text style={styles.vazioTitulo}>Nenhuma vistoria por aqui</Text>
      </View>
    )
  }

  return (
    <FlatList
      data={vistorias}
      keyExtractor={(v) => v.id}
      contentContainerStyle={styles.lista}
      renderItem={({ item }) => {
        const { feitos, total } = progresso(item)
        return (
          <Pressable
            style={styles.cartao}
            onPress={() => router.push(`/vistoria/${item.id}`)}
          >
            <View style={styles.cabecalho}>
              <Text style={styles.cliente}>{item.clienteNome}</Text>
              <Text style={styles.status}>{ROTULO_STATUS[item.status]}</Text>
            </View>
            <Text style={styles.modelo}>{item.modeloNome}</Text>
            <Text style={styles.progresso}>
              {feitos} de {total} itens avaliados
            </Text>
          </Pressable>
        )
      }}
    />
  )
}

const styles = StyleSheet.create({
  lista: { padding: 16, gap: 12 },
  cartao: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cliente: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
  status: { fontSize: 12, color: '#0369a1', fontWeight: '600' },
  modelo: { fontSize: 14, color: '#475569', marginTop: 2 },
  progresso: { fontSize: 13, color: '#64748b', marginTop: 8 },
  vazio: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  vazioTitulo: { fontSize: 16, color: '#64748b' },
})
