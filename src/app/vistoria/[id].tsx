import { useCallback, useState } from 'react'
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { useSQLiteContext } from 'expo-sqlite'
import * as ImagePicker from 'expo-image-picker'
import {
  atualizarItem,
  finalizar,
  marcarEmAndamento,
  obterVistoria,
} from '@/db/repositorio'
import {
  itensObrigatoriosPendentes,
  podeFinalizar,
  validarFinalizacao,
} from '@/services/vistorias'
import { ItemPendenteError, VistoriaFinalizadaError } from '@/services/erros'
import type { ItemVistoria, Situacao, Vistoria } from '@/types'

export default function ChecklistDaVistoria() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const db = useSQLiteContext()
  const router = useRouter()
  const [vistoria, setVistoria] = useState<Vistoria | null>(null)

  const recarregar = useCallback(async () => {
    const atual = await obterVistoria(db, id)
    setVistoria(atual)
  }, [db, id])

  useFocusEffect(
    useCallback(() => {
      recarregar()
    }, [recarregar]),
  )

  if (!vistoria) {
    return (
      <View style={styles.centro}>
        <Text>Carregando…</Text>
      </View>
    )
  }

  const finalizada = vistoria.status === 'finalizada'
  const pendentes = itensObrigatoriosPendentes(vistoria)

  async function marcarSituacao(item: ItemVistoria, situacao: Situacao) {
    if (finalizada) return
    await marcarEmAndamento(db, vistoria!.id)
    await atualizarItem(db, item.id, { situacao })
    await recarregar()
  }

  async function salvarObservacao(item: ItemVistoria, texto: string) {
    await atualizarItem(db, item.id, { observacao: texto })
  }

  async function tirarFoto(item: ItemVistoria) {
    const permissao = await ImagePicker.requestCameraPermissionsAsync()
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Autorize a câmera para fotografar o item.')
      return
    }
    const resultado = await ImagePicker.launchCameraAsync({ quality: 0.6 })
    if (resultado.canceled) return

    await marcarEmAndamento(db, vistoria!.id)
    await atualizarItem(db, item.id, { fotoUri: resultado.assets[0].uri })
    await recarregar()
  }

  async function aoFinalizar() {
    try {
      validarFinalizacao(vistoria!)
    } catch (erro) {
      if (erro instanceof ItemPendenteError) {
        Alert.alert('Não é possível finalizar', erro.message)
        return
      }
      if (erro instanceof VistoriaFinalizadaError) {
        return
      }
      throw erro
    }
    // DM-03: a data de conclusão é a do dispositivo em campo, capturada
    // aqui — nunca calculada num servidor que pode nem existir no momento.
    await finalizar(db, vistoria!.id, new Date().toISOString())
    await recarregar()
    router.back()
  }

  return (
    <ScrollView contentContainerStyle={styles.lista}>
      {finalizada && (
        <View style={styles.avisoFinalizada}>
          <Text style={styles.avisoFinalizadaTexto}>
            Vistoria finalizada não pode ser alterada.
          </Text>
        </View>
      )}

      {vistoria.itens.map((item) => (
        <View key={item.id} style={styles.item}>
          <View style={styles.itemCabecalho}>
            <Text style={styles.itemDescricao}>{item.descricao}</Text>
            {item.obrigatorio && <Text style={styles.exigeFoto}>exige foto</Text>}
          </View>

          <View style={styles.situacoes}>
            <BotaoSituacao
              rotulo="Conforme"
              ativo={item.situacao === 'conforme'}
              desabilitado={finalizada}
              onPress={() => marcarSituacao(item, 'conforme')}
            />
            <BotaoSituacao
              rotulo="Não conforme"
              ativo={item.situacao === 'nao_conforme'}
              desabilitado={finalizada}
              onPress={() => marcarSituacao(item, 'nao_conforme')}
            />
          </View>

          <Pressable
            style={styles.botaoFoto}
            disabled={finalizada}
            onPress={() => tirarFoto(item)}
          >
            {item.fotoUri ? (
              <Image source={{ uri: item.fotoUri }} style={styles.miniatura} />
            ) : (
              <Text style={styles.botaoFotoTexto}>Tirar foto</Text>
            )}
          </Pressable>

          <TextInput
            style={styles.observacao}
            placeholder="Observação (opcional)"
            defaultValue={item.observacao}
            editable={!finalizada}
            onEndEditing={(e) => salvarObservacao(item, e.nativeEvent.text)}
            multiline
          />
        </View>
      ))}

      {!finalizada && pendentes.length > 0 && (
        <Text style={styles.avisoPendente}>
          Não finaliza enquanto faltar foto em: {pendentes.join(', ')}.
        </Text>
      )}

      {!finalizada && (
        <Pressable
          style={[styles.botaoFinalizar, !podeFinalizar(vistoria) && styles.botaoDesabilitado]}
          onPress={aoFinalizar}
        >
          <Text style={styles.botaoFinalizarTexto}>Finalizar vistoria</Text>
        </Pressable>
      )}
    </ScrollView>
  )
}

function BotaoSituacao({
  rotulo,
  ativo,
  desabilitado,
  onPress,
}: {
  rotulo: string
  ativo: boolean
  desabilitado: boolean
  onPress: () => void
}) {
  return (
    <Pressable
      style={[styles.botaoSituacao, ativo && styles.botaoSituacaoAtivo]}
      disabled={desabilitado}
      onPress={onPress}
    >
      <Text style={[styles.botaoSituacaoTexto, ativo && styles.botaoSituacaoTextoAtivo]}>
        {rotulo}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  lista: { padding: 16, gap: 16 },
  avisoFinalizada: {
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    padding: 12,
  },
  avisoFinalizadaTexto: { color: '#475569', fontSize: 13 },
  item: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 10,
  },
  itemCabecalho: { flexDirection: 'row', justifyContent: 'space-between' },
  itemDescricao: { fontSize: 15, fontWeight: '600', color: '#0f172a', flexShrink: 1 },
  exigeFoto: { fontSize: 11, color: '#0369a1' },
  situacoes: { flexDirection: 'row', gap: 8 },
  botaoSituacao: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  botaoSituacaoAtivo: { backgroundColor: '#0369a1', borderColor: '#0369a1' },
  botaoSituacaoTexto: { fontSize: 13, color: '#334155' },
  botaoSituacaoTextoAtivo: { color: '#fff', fontWeight: '600' },
  botaoFoto: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  botaoFotoTexto: { fontSize: 13, color: '#334155' },
  miniatura: { width: '100%', height: 140, borderRadius: 6 },
  observacao: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    minHeight: 40,
  },
  avisoPendente: { color: '#b45309', fontSize: 13 },
  botaoFinalizar: {
    backgroundColor: '#0369a1',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  botaoDesabilitado: { opacity: 0.5 },
  botaoFinalizarTexto: { color: '#fff', fontWeight: '600', fontSize: 15 },
})
