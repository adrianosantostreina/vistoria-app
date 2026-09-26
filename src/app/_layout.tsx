import { Stack } from 'expo-router'
import { Suspense } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { SQLiteProvider } from 'expo-sqlite'
import { iniciarBanco } from '@/db/init'

export default function RootLayout() {
  return (
    <Suspense fallback={<Carregando />}>
      <SQLiteProvider databaseName="vistoria-app.db" onInit={iniciarBanco} useSuspense>
        <Stack screenOptions={{ headerTitleAlign: 'center' }}>
          <Stack.Screen name="index" options={{ title: 'Vistorias de hoje' }} />
          <Stack.Screen name="vistoria/[id]" options={{ title: 'Vistoria' }} />
        </Stack>
      </SQLiteProvider>
    </Suspense>
  )
}

function Carregando() {
  return (
    <View style={styles.centro}>
      <ActivityIndicator size="large" />
    </View>
  )
}

const styles = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
})
