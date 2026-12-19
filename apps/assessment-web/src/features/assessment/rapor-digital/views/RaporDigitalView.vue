<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Download, FileSpreadsheet, Loader2, Upload } from '@lucide/vue'
import { DataTable } from '@mts241alikhlash/ui'
import { Button } from '@mts241alikhlash/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@mts241alikhlash/ui/card'
import { FloatingLabelField } from '@mts241alikhlash/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@mts241alikhlash/ui/select'
import {
  homeroomApi,
  type HomeroomClassroomOption,
} from '@/features/assessment/homeroom/api/homeroomApi'
import { extractRdmErrorMessage } from '@/features/assessment/rdm'
import { raporDigitalApi } from '../api/raporDigitalApi'
import { saveDownload } from '../services/raporDigitalService'
import type { PersisClassStatus } from '../types'
import { raporDigitalColumns } from './rapor-digital-columns'

const classrooms = ref<HomeroomClassroomOption[]>([])
const classroomId = ref('')
const status = ref<PersisClassStatus | null>(null)
const loading = ref(false)
const busy = ref<'roster' | 'upload' | 'filled' | null>(null)
const error = ref('')
const fileInput = ref<HTMLInputElement | null>(null)

const classCode = computed(
  () => classrooms.value.find((c) => c.id === classroomId.value)?.code ?? '',
)
const hasPackage = computed(() => Boolean(status.value?.package))

async function run(
  kind: typeof busy.value,
  task: () => Promise<void>,
  fallback: string,
) {
  busy.value = kind
  error.value = ''
  try {
    await task()
  } catch (err) {
    error.value = await extractRdmErrorMessage(err, fallback)
  } finally {
    busy.value = null
  }
}

async function loadStatus() {
  if (!classroomId.value) return
  loading.value = true
  error.value = ''
  try {
    status.value = (
      await raporDigitalApi.getStatus(classroomId.value)
    ).data.data
  } catch (err) {
    status.value = null
    error.value = await extractRdmErrorMessage(
      err,
      'Gagal memuat status Rapor Digital.',
    )
  } finally {
    loading.value = false
  }
}

function downloadRoster() {
  return run(
    'roster',
    async () =>
      saveDownload(
        await raporDigitalApi.downloadRoster(classroomId.value),
        `Daftar_Santri_${classCode.value}.xlsx`,
      ),
    'Gagal mengunduh daftar santri.',
  )
}

function downloadFilled() {
  return run(
    'filled',
    async () =>
      saveDownload(
        await raporDigitalApi.downloadFilled(classroomId.value),
        `Rapor_Digital_${classCode.value}.zip`,
      ),
    'Gagal menyiapkan Excel terisi.',
  )
}

function onFileChosen(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement)) return
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  void run(
    'upload',
    async () => {
      status.value = (
        await raporDigitalApi.uploadPackage(classroomId.value, file)
      ).data.data
    },
    'Gagal mengunggah paket.',
  )
}

function countsText(counts: Record<string, number>) {
  return Object.entries(counts)
    .map(([category, count]) => `${category} ${count}`)
    .join(', ')
}

watch(classroomId, () => void loadStatus())

onMounted(async () => {
  loading.value = true
  try {
    classrooms.value = (await homeroomApi.getClassrooms()).data.data
    classroomId.value = classrooms.value[0]?.id ?? ''
  } catch (err) {
    error.value = await extractRdmErrorMessage(err, 'Gagal memuat kelas.')
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <Card
      gap="none"
      class="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      <CardHeader standard>
        <CardTitle size="lg">Rapor Digital PERSIS</CardTitle>
      </CardHeader>

      <CardContent
        variant="standard"
        class="flex min-h-0 flex-1 flex-col space-y-4 overflow-auto"
      >
        <div class="flex flex-wrap items-end gap-3">
          <FloatingLabelField
            label="Kelas"
            for="rapor-digital-class"
            floating
            class="w-48"
          >
            <Select v-model="classroomId">
              <SelectTrigger
                id="rapor-digital-class"
                class="w-full"
              >
                <SelectValue placeholder="Pilih kelas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="classroom in classrooms"
                  :key="classroom.id"
                  :value="classroom.id"
                >
                  {{ classroom.code }}
                </SelectItem>
              </SelectContent>
            </Select>
          </FloatingLabelField>

          <Button
            variant="outline"
            :disabled="!classroomId || busy !== null"
            @click="downloadRoster"
          >
            <Loader2
              v-if="busy === 'roster'"
              class="animate-spin"
            />
            <FileSpreadsheet v-else />
            Unduh Daftar Santri
          </Button>
          <Button
            variant="outline"
            :disabled="!classroomId || busy !== null"
            @click="fileInput?.click()"
          >
            <Loader2
              v-if="busy === 'upload'"
              class="animate-spin"
            />
            <Upload v-else />
            Unggah Paket (ZIP)
          </Button>
          <input
            ref="fileInput"
            type="file"
            accept=".zip,application/zip"
            class="hidden"
            aria-label="Pilih file paket ZIP"
            @change="onFileChosen"
          />
          <Button
            :disabled="!hasPackage || busy !== null"
            @click="downloadFilled"
          >
            <Loader2
              v-if="busy === 'filled'"
              class="animate-spin"
            />
            <Download v-else />
            Unduh Excel Terisi
          </Button>
        </div>

        <p class="text-control text-muted-foreground">
          <template v-if="status?.package">
            Paket {{ status.package.packageCode }} sudah diunggah.
          </template>
          <template v-else>
            Buat paket di website Rapor Digital PERSIS memakai daftar santri di
            atas, lalu unggah ZIP-nya di sini.
          </template>
          Unggah file di menu Buat Rapor pada website Rapor Digital PERSIS, lalu
          pratinjau dan finalisasi di sana.
        </p>

        <p
          v-if="error"
          role="alert"
          class="text-control text-destructive"
        >
          {{ error }}
        </p>

        <DataTable
          :columns="raporDigitalColumns"
          :data="status?.subjects ?? []"
          :is-loading="loading"
          hide-pagination
        />

        <ul
          v-if="status?.programs.length"
          class="text-control space-y-1"
        >
          <li
            v-for="program in status.programs"
            :key="program.name"
          >
            <span class="font-medium">{{ program.name }}:</span>
            {{ countsText(program.counts) }}
          </li>
        </ul>
      </CardContent>
    </Card>
  </div>
</template>
