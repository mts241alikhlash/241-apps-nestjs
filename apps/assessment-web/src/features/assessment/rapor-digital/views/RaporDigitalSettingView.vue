<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Loader2, Save } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { Button } from '@mts241alikhlash/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@mts241alikhlash/ui/card'
import { Input } from '@mts241alikhlash/ui/input'
import { extractRdmErrorMessage } from '@/features/assessment/rdm'
import { raporDigitalApi } from '../api/raporDigitalApi'
import type { RaporDigitalSetting } from '../types'

const BAND_LABELS = ['0–59', '60–69', '70–79', '80–90', '91–100']

const setting = ref<RaporDigitalSetting | null>(null)
const loading = ref(true)
const saving = ref(false)
const error = ref('')

function bandsOf(persisName: string) {
  return (setting.value?.bandDescriptions ?? []).filter(
    (e) => e.persisName === persisName,
  )
}

function setMapping(persisName: string, value: string | number) {
  const entry = setting.value?.subjectMapping.find(
    (e) => e.persisName === persisName,
  )
  if (entry) entry.appSubject = String(value).trim() || null
}

async function save() {
  if (!setting.value) return
  saving.value = true
  error.value = ''
  try {
    setting.value = (
      await raporDigitalApi.updateSetting(setting.value)
    ).data.data
    toast.success('Pengaturan Rapor Digital disimpan.')
  } catch (err) {
    error.value = await extractRdmErrorMessage(
      err,
      'Gagal menyimpan pengaturan Rapor Digital.',
    )
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  try {
    setting.value = (await raporDigitalApi.getSetting()).data.data
  } catch (err) {
    error.value = await extractRdmErrorMessage(
      err,
      'Gagal memuat pengaturan Rapor Digital.',
    )
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <form
    class="flex min-h-0 flex-1 flex-col"
    @submit.prevent="save"
  >
    <Card
      gap="none"
      class="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <CardHeader standard>
        <CardTitle size="lg">Pengaturan Rapor Digital</CardTitle>
      </CardHeader>

      <CardContent
        variant="standard"
        class="flex min-h-0 flex-1 flex-col space-y-6 overflow-auto"
      >
        <p
          v-if="loading"
          class="text-control text-muted-foreground"
        >
          Memuat pengaturan…
        </p>

        <template v-if="setting">
          <section class="space-y-3">
            <h2 class="text-base font-medium">Mapel</h2>
            <p class="text-control text-muted-foreground">
              Isi nama mapel aplikasi yang nilainya dipakai untuk setiap mapel
              PERSIS. Kosongkan bila mapel tidak dipakai.
            </p>
            <div
              v-for="entry in setting.subjectMapping"
              :key="entry.persisName"
              class="space-y-2 rounded-md border p-3"
            >
              <label
                class="text-control block font-medium"
                :for="`mapping-${entry.persisName}`"
              >
                {{ entry.persisName }}
              </label>
              <Input
                :id="`mapping-${entry.persisName}`"
                :name="`mapping-${entry.persisName}`"
                :model-value="entry.appSubject ?? ''"
                placeholder="Tidak dipakai"
                @update:model-value="setMapping(entry.persisName, $event)"
              />
              <details
                v-for="band in bandsOf(entry.persisName)"
                :key="band.persisName"
                class="text-control"
              >
                <summary class="cursor-pointer text-muted-foreground">
                  Deskripsi per rentang nilai
                </summary>
                <div class="mt-2 space-y-2">
                  <div
                    v-for="(label, index) in BAND_LABELS"
                    :key="label"
                    class="flex items-center gap-2"
                  >
                    <label
                      class="w-16 shrink-0 text-muted-foreground"
                      :for="`band-${entry.persisName}-${index}`"
                    >
                      {{ label }}
                    </label>
                    <Input
                      :id="`band-${entry.persisName}-${index}`"
                      v-model="band.descriptions[index]"
                    />
                  </div>
                </div>
              </details>
            </div>
          </section>

          <section class="space-y-3">
            <h2 class="text-base font-medium">Daurah Santri</h2>
            <p class="text-control text-muted-foreground">
              Kategori diambil dari nilai Tahsin dan Tahfiz.
            </p>
            <div class="flex flex-wrap gap-4">
              <div class="space-y-1">
                <label
                  class="text-control block"
                  for="daurah-mt"
                >
                  Melebihi Target (MT) mulai nilai
                </label>
                <Input
                  id="daurah-mt"
                  v-model.number="setting.daurahMt"
                  name="daurah-mt"
                  type="number"
                  min="0"
                  max="100"
                  class="w-32"
                />
              </div>
              <div class="space-y-1">
                <label
                  class="text-control block"
                  for="daurah-st"
                >
                  Sesuai Target (ST) mulai nilai
                </label>
                <Input
                  id="daurah-st"
                  v-model.number="setting.daurahSt"
                  name="daurah-st"
                  type="number"
                  min="0"
                  max="100"
                  class="w-32"
                />
              </div>
            </div>
          </section>
        </template>

        <p
          v-if="error"
          role="alert"
          class="text-control text-destructive"
        >
          {{ error }}
        </p>
      </CardContent>

      <CardFooter class="justify-end">
        <Button
          type="submit"
          :disabled="!setting || saving"
        >
          <Loader2
            v-if="saving"
            class="animate-spin"
          />
          <Save v-else />
          Simpan
        </Button>
      </CardFooter>
    </Card>
  </form>
</template>
