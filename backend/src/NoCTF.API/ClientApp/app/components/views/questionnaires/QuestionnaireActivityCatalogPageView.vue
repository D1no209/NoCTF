<script setup lang="ts">
import { toRefs } from 'vue'
import type { QuestionnaireActivityCatalogState } from '~/features/questionnaires/useQuestionnaireActivityCatalogPage'
const props = defineProps<{ state: QuestionnaireActivityCatalogState }>()
const { state } = toRefs(props)
</script>
<template>
  <section class="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-8">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-display text-2xl">{{ $t(state.staff ? 'theory.manageActivities' : 'theory.activities') }}</h1>
      <div v-if="state.staff || state.canOrganize" class="flex flex-wrap gap-2">
        <Button v-if="state.staff" variant="outline" @click="state.participate">{{ $t('theory.participantView') }}</Button>
        <Button v-else variant="outline" @click="state.manage">{{ $t('theory.manageActivities') }}</Button>
        <Button v-if="state.staff && state.canOrganize" @click="state.create">{{ $t('theory.newActivity') }}</Button>
      </div>
    </header>
    <Input v-model="state.search" :placeholder="$t('theory.search')" :aria-label="$t('theory.search')" class="max-w-xl" />
    <Alert v-if="state.error" variant="destructive">
      <AlertDescription class="flex items-center justify-between gap-3">
        <span>{{ $message(state.error) }}</span>
        <Button variant="outline" size="sm" @click="state.load">{{ $t('theory.retry') }}</Button>
      </AlertDescription>
    </Alert>
    <Skeleton v-if="state.loading && !state.rows.length" class="h-64" />
    <template v-else-if="state.rows.length || state.total">
      <Table class="min-w-0" :aria-busy="state.loading">
        <TableHeader>
          <TableRow>
            <TableHead>{{ $t('theory.activityName') }}</TableHead>
            <TableHead class="hidden sm:table-cell">{{ $t('theory.state') }}</TableHead>
            <TableHead class="hidden md:table-cell">{{ $t('theory.scoring') }}</TableHead>
            <TableHead class="text-right">{{ $t('common.label.actions') }}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="row in state.rows" :key="row.id">
            <TableCell class="whitespace-normal [overflow-wrap:anywhere]">
              <span :id="`activity-${row.id}`" class="font-medium">{{ row.name }}</span>
              <div class="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                <span>{{ $t(row.kind === 0 ? 'theory.practice' : 'theory.examination') }}</span>
                <span class="sm:hidden">{{ state.activityStateLabel(row.state) }}</span>
                <span class="md:hidden">{{ state.scoringLabel(row.scoringMode) }}</span>
              </div>
            </TableCell>
            <TableCell class="hidden sm:table-cell">{{ state.activityStateLabel(row.state) }}</TableCell>
            <TableCell class="hidden md:table-cell">{{ state.scoringLabel(row.scoringMode) }}</TableCell>
            <TableCell class="w-px text-right">
              <Button v-if="state.staff" variant="outline" :aria-describedby="`activity-${row.id}`" @click="state.open(row)">
                {{ $t('theory.settings') }}
              </Button>
              <div v-else-if="state.sessionErrors[row.id!]" class="flex flex-col items-end gap-2">
                <p role="alert" class="max-w-60 whitespace-normal text-sm text-destructive">{{ $message(state.sessionErrors[row.id!]) }}</p>
                <div class="flex flex-wrap justify-end gap-2">
                  <Button variant="outline" :aria-describedby="`activity-${row.id}`" @click="state.retrySession(row.id)">{{ $t('theory.retry') }}</Button>
                  <Button variant="ghost" :aria-describedby="`activity-${row.id}`" @click="state.open(row)">{{ $t('theory.openActivity') }}</Button>
                </div>
              </div>
              <Spinner v-else-if="!state.sessions[row.id!]" class="ml-auto" role="status" :aria-label="$t('theory.sessionLoading')" />
              <Button v-else-if="state.sessions[row.id!]?.canAnswer" :aria-describedby="`activity-${row.id}`" @click="state.open(row)">{{ $t('theory.continue') }}</Button>
              <Button v-else-if="state.sessions[row.id!]?.canIssue" :aria-describedby="`activity-${row.id}`" @click="state.open(row, true)">{{ $t('theory.start') }}</Button>
              <Button v-else variant="outline" :aria-describedby="`activity-${row.id}`" @click="state.openSummary(row)">
                {{ $t(state.summaryAction(row)) }}
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <OffsetPagination :page="state.page" :page-count="state.pageCount" :total="state.total" :limit="state.limit"
        :loading="state.loading" @update:page="state.setPage" @update:limit="state.setLimit" />
    </template>
    <Empty v-else-if="!state.error">
      <EmptyHeader><EmptyTitle>{{ $t(state.search.trim() ? 'theory.noMatches' : 'theory.empty') }}</EmptyTitle></EmptyHeader>
    </Empty>
    <Dialog :open="state.summaryOpen" @update:open="state.closeSummary">
      <DialogContent class="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle class="break-words pr-8">{{ state.summaryActivity?.name }}</DialogTitle>
          <DialogDescription>{{ $t('theory.paperSummary', { count: state.summary.questionCount, points: state.summary.maximumSessionPoints, minutes: state.summary.minutes }) }}</DialogDescription>
        </DialogHeader>
        <div class="flex flex-wrap items-center justify-between gap-3 text-sm">
          <span>{{ state.summary.paused ? $t('theory.paused') : state.activityStateLabel(state.summaryActivity?.state) }}</span>
          <span class="font-mono tabular-nums">{{ $t('theory.attemptSummary', { used: state.summary.attemptUsed, limit: state.summary.attemptLimit ?? $t('theory.unlimited') }) }}</span>
        </div>
        <dl v-if="state.summary.score != null || state.summary.effectiveScore != null || state.summary.voided" class="grid grid-cols-2 gap-4">
          <div v-if="state.summary.score != null || state.summary.voided">
            <dt class="text-sm text-muted-foreground">{{ $t('theory.score') }}</dt>
            <dd class="text-2xl font-semibold tabular-nums">{{ state.summary.voided ? $t('theory.voided') : state.summary.score }}</dd>
          </div>
          <div v-if="state.summary.effectiveScore != null">
            <dt class="text-sm text-muted-foreground">{{ $t('theory.effectiveScore') }}</dt>
            <dd class="text-2xl font-semibold tabular-nums">{{ state.summary.effectiveScore }}</dd>
          </div>
        </dl>
      </DialogContent>
    </Dialog>
  </section>
</template>
