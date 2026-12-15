<script setup lang="ts">
import { toRefs } from 'vue'
import type { MySingleWriteUpsState } from '~/features/writeups/useMySingleWriteUps'
const props = defineProps<{ state: MySingleWriteUpsState }>()
const { loading, error, search, status, statusOptions, filtered, rows, load, open, clearFilters } = toRefs(props.state)
</script>
<template>
  <Card><CardHeader class="gap-4">
    <CardTitle>{{ $t('challengeWriteUp.title') }}</CardTitle>
    <FieldGroup class="flex flex-col gap-3 sm:flex-row sm:items-end">
      <Field class="min-w-0 flex-1"><FieldLabel for="my-writeup-search" class="sr-only">{{ $t('challengeWriteUp.mySearch') }}</FieldLabel><Input id="my-writeup-search" v-model="search" :placeholder="$t('challengeWriteUp.mySearch')" /></Field>
      <Field class="w-full sm:w-44"><FieldLabel for="my-writeup-status" class="sr-only">{{ $t('challengeWriteUp.statusFilter') }}</FieldLabel><Select v-model="status"><SelectTrigger id="my-writeup-status" class="w-full" :aria-label="$t('challengeWriteUp.statusFilter')"><SelectValue /></SelectTrigger><SelectContent><SelectGroup><SelectItem v-for="option in statusOptions" :key="option.value" :value="option.value">{{ $t(option.label) }}</SelectItem></SelectGroup></SelectContent></Select></Field>
      <Button v-if="filtered" variant="ghost" @click="clearFilters">{{ $t('challengeWriteUp.clearFilters') }}</Button>
    </FieldGroup>
  </CardHeader><CardContent>
    <Alert v-if="error" variant="destructive">
      <AlertDescription class="flex items-center justify-between gap-3">
        <span>{{ $message(error) }}</span>
        <Button variant="outline" size="sm" @click="load">{{ $t('common.label.retry') }}</Button>
      </AlertDescription>
    </Alert>
    <Skeleton v-if="loading" class="h-72 w-full" />
    <Table v-else-if="rows.length" class="min-w-0">
      <TableHeader><TableRow>
        <TableHead>{{ $t('writeUp.challenge') }}</TableHead>
        <TableHead>{{ $t('common.label.status') }}</TableHead>
        <TableHead class="text-right">{{ $t('common.label.actions') }}</TableHead>
      </TableRow></TableHeader>
      <TableBody>
        <TableRow v-for="row in rows" :key="row.challenge.id">
          <TableCell :id="`my-writeup-${row.challenge.id}`" class="whitespace-normal font-medium [overflow-wrap:anywhere]">{{ row.challenge.title }}</TableCell>
          <TableCell><Badge variant="secondary">{{ $t(row.statusKey) }}</Badge></TableCell>
          <TableCell class="text-right">
            <Button size="sm" variant="outline" :disabled="row.challenge.locked"
              :aria-describedby="`my-writeup-${row.challenge.id}`" @click="open(row.challenge.id)">
              {{ $t(row.writeUp ? 'challengeWriteUp.openMine' : 'challengeWriteUp.write') }}
            </Button>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
    <Empty v-else-if="!error">
      <EmptyHeader><EmptyTitle>{{ $t(filtered ? 'challengeWriteUp.noMatchingChallenges' : 'challengeWriteUp.noChallenges') }}</EmptyTitle></EmptyHeader>
    </Empty>
  </CardContent></Card>
</template>
