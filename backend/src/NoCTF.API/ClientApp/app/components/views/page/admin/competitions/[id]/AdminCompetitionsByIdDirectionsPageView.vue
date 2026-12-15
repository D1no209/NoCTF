<script setup lang="ts">
import { toRefs } from 'vue'
import type { AdminCompetitionsByIdDirectionsPageViewState } from '~/features/routes/admin/competitions/[id]/useAdminCompetitionsByIdDirectionsPage'
const viewProps = defineProps<{ state: AdminCompetitionsByIdDirectionsPageViewState }>()
const { Plus, Trash2, RefreshCw, items, nameErrors, loading, saving, error, canWrite, canSave, load, add, remove, save, canRemove, isLucideIconName } = toRefs(viewProps.state)
</script>
<template>
  <div class="flex flex-col gap-4">
    <header class="flex items-center justify-between gap-3">
      <h2 class="text-lg font-semibold">{{ $t('directionSettings.title') }}</h2>
      <Button variant="ghost" size="icon" :disabled="loading || saving" :aria-label="$t('common.label.refresh')" @click="load"><RefreshCw /></Button>
    </header>
    <Alert v-if="error" variant="destructive"><AlertDescription>{{ $message(error) }}</AlertDescription></Alert>
    <Card>
      <CardContent class="pt-6">
        <UiForm @submit.prevent="save">
          <FieldGroup>
            <Skeleton v-if="loading" class="h-24" />
            <div v-else class="flex flex-col gap-4">
              <div v-if="items.length" aria-hidden="true" class="hidden grid-cols-2 gap-3 text-sm font-medium sm:grid" :class="{ 'pr-13': canWrite }">
                <span>{{ $t('directionSettings.name') }}</span>
                <span>{{ $t('directionSettings.icon') }}</span>
              </div>
              <div v-for="(item, index) in items" :key="item.id" class="flex items-start gap-3">
                <div class="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
                  <Field :data-invalid="!!nameErrors[index]">
                    <FieldLabel :for="`direction-name-${item.id}`" class="sm:sr-only">
                      {{ $t('directionSettings.name') }}<span class="sr-only">{{ index + 1 }}</span>
                    </FieldLabel>
                    <Input :id="`direction-name-${item.id}`" v-model="item.name" maxlength="96" :readonly="!canWrite || saving" required
                      :aria-invalid="!!nameErrors[index]" :aria-describedby="nameErrors[index] ? `direction-name-error-${item.id}` : undefined" />
                    <FieldError v-if="nameErrors[index]" :id="`direction-name-error-${item.id}`">{{ $t(nameErrors[index]!) }}</FieldError>
                  </Field>
                  <Field :data-invalid="!isLucideIconName(item.icon || '')">
                    <FieldLabel :for="`direction-icon-${item.id}`" class="sm:sr-only">
                      {{ $t('directionSettings.icon') }}<span class="sr-only">{{ item.name || index + 1 }}</span>
                    </FieldLabel>
                    <div class="flex items-center gap-2">
                      <LucideIcon :name="item.icon || 'flag'" class="size-5 shrink-0 text-primary" aria-hidden="true" />
                      <Input :id="`direction-icon-${item.id}`" v-model="item.icon" maxlength="80" :readonly="!canWrite || saving"
                        :aria-invalid="!isLucideIconName(item.icon || '')" :placeholder="$t('directionSettings.iconPlaceholder')"
                        :aria-describedby="!isLucideIconName(item.icon || '') ? `direction-icon-error-${item.id}` : undefined" required />
                    </div>
                    <FieldError v-if="!isLucideIconName(item.icon || '')" :id="`direction-icon-error-${item.id}`">{{ $t('directionSettings.invalidIcon') }}</FieldError>
                  </Field>
                </div>
                <Hint v-if="canWrite" :content="canRemove(item) ? $t('common.action.delete') : $t('directionSettings.inUse')">
                  <Button type="button" variant="ghost" size="icon" class="mt-6 shrink-0 sm:mt-0" :disabled="saving || !canRemove(item)"
                    :aria-label="$t('directionSettings.deleteNamed', { name: item.name || index + 1 })" @click="remove(item)"><Trash2 /></Button>
                </Hint>
              </div>
            </div>
            <div v-if="canWrite" class="flex flex-wrap justify-between gap-3">
              <Button type="button" variant="outline" :disabled="loading || saving || items.length >= 64" @click="add"><Plus data-icon="inline-start" />{{ $t('directionSettings.add') }}</Button>
              <Button type="submit" :disabled="!canSave"><Spinner v-if="saving" data-icon="inline-start" />{{ $t('administration.label.saveSettings') }}</Button>
            </div>
          </FieldGroup>
        </UiForm>
      </CardContent>
    </Card>
  </div>
</template>
