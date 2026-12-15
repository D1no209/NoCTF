<script setup lang="ts">
import { toRefs } from 'vue'
import type { QuestionnaireAnswerPageState } from '~/features/questionnaires/useQuestionnaireAnswerPage'
const props = defineProps<{ state: QuestionnaireAnswerPageState }>()
const { state } = toRefs(props)
</script>
<template>
  <section data-contained-workspace-page class="mx-auto flex h-full min-h-0 w-full max-w-7xl flex-col gap-4 px-4 py-5">
    <header class="flex shrink-0 flex-wrap items-center justify-between gap-3">
      <div class="flex min-w-0 items-center gap-2">
        <Button variant="ghost" @click="state.back">{{ $t('theory.back') }}</Button>
        <h1 class="truncate text-xl font-semibold">{{ state.view?.activity?.name ?? $t('theory.activities') }}</h1>
      </div>
      <div class="flex items-center gap-2">
        <Button v-if="state.view?.activity?.kind === 1" variant="outline" @click="state.openBoard">{{ $t('theory.leaderboard') }}</Button>
        <Button variant="ghost" :disabled="state.busy || state.loading" @click="state.load()">{{ $t('theory.refresh') }}</Button>
      </div>
    </header>
    <Alert v-if="state.error" variant="destructive"><AlertDescription>{{ $message(state.error) }}</AlertDescription></Alert>
    <Skeleton v-if="state.loading" class="min-h-64 flex-1" />
    <Empty v-else-if="!state.view">
      <EmptyHeader><EmptyTitle>{{ $t('theory.noActivity') }}</EmptyTitle></EmptyHeader>
    </Empty>
    <template v-else-if="state.view.session?.state === 0 && state.selected">
      <div class="flex shrink-0 flex-wrap items-center justify-between gap-3"><div class="flex items-center gap-3"><Button variant="outline" class="lg:hidden" @click="state.openSheet">{{ $t('theory.answerCard') }}</Button><span>{{ $t('theory.progress', { answered: state.answered, total: state.questions.length }) }}</span></div><div class="flex items-center gap-4"><Badge v-if="!state.view.canAnswer" variant="secondary">{{ $t(state.statusKey) }}</Badge><span class="font-mono tabular-nums" role="timer">{{ $t('theory.remaining', { time: state.remainingLabel }) }}</span><span aria-live="polite" class="text-sm text-muted-foreground">{{ state.draft?.saving ? $t('theory.saving') : state.unsaved ? $t('theory.unsynced') : $t('theory.saved') }}</span></div></div>
      <div class="grid min-h-0 flex-1 gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <ScrollSurface axis="y" class="hidden min-h-0 px-1 lg:block" :aria-label="$t('theory.answerCard')">
          <AnswerCardGrid :items="state.answerItems" :label="$t('theory.answerCard')" @update:model-value="state.selectNumber" />
        </ScrollSurface>
        <Card class="flex min-h-0 flex-col">
          <CardHeader class="shrink-0">
            <div class="flex flex-wrap items-center gap-3">
              <CardTitle>{{ $t('theory.questionNumber', { number: state.current + 1 }) }}</CardTitle>
              <span class="text-sm">{{ state.questionKindLabel(state.selected.kind) }}</span>
              <span class="font-mono text-sm tabular-nums">{{ $t('theory.questionPoints', { points: state.selected.points ?? 0 }) }}</span>
              <Button variant="ghost" class="ml-auto" :aria-pressed="state.marks.has(state.selected.id ?? '')" @click="state.mark">
                {{ $t(state.marks.has(state.selected.id ?? '') ? 'theory.unmark' : 'theory.mark') }}
              </Button>
            </div>
          </CardHeader>
          <ScrollSurface :reset-key="state.selected.id" class="min-h-0 flex-1"><CardContent class="flex min-w-0 flex-col gap-6">
            <MarkdownContent :source="state.selected.body ?? ''" :assets="state.assets" class="max-w-[75ch]" />
            <FieldSet><FieldLegend class="sr-only">{{ $t('theory.options') }}</FieldLegend>
              <RadioGroup v-if="state.selected.kind !== 1" :model-value="state.draft?.selected[0] ?? ''" :disabled="!state.canAnswer || state.remaining === 0" @update:model-value="state.chooseSingle">
                <Field v-for="(option, index) in state.selected.options" :key="option.id" orientation="horizontal" class="items-start rounded-lg bg-muted/20 p-4"><RadioGroupItem :id="`questionnaire-option-${option.id}`" :aria-labelledby="`questionnaire-label-${option.id}`" :value="option.id ?? ''" class="mt-1" /><FieldLabel :id="`questionnaire-label-${option.id}`" :for="`questionnaire-option-${option.id}`" class="flex min-w-0 flex-1 items-start gap-3"><span>{{ state.optionLabel(index) }}</span><span v-if="option.truthValue != null">{{ option.truthValue === true ? $t('theory.true') : $t('theory.false') }}</span><MarkdownContent v-else :source="option.content ?? ''" :assets="state.assets" /></FieldLabel></Field>
              </RadioGroup>
              <FieldGroup v-else><Field v-for="(option, index) in state.selected.options" :key="option.id" orientation="horizontal" class="items-start rounded-lg bg-muted/20 p-4"><Checkbox :id="`questionnaire-option-${option.id}`" :aria-labelledby="`questionnaire-label-${option.id}`" :model-value="state.draft?.selected.includes(option.id ?? '')" :disabled="!state.canAnswer || state.remaining === 0" class="mt-1" @update:model-value="state.chooseMultiple(option.id, $event)" /><FieldLabel :id="`questionnaire-label-${option.id}`" :for="`questionnaire-option-${option.id}`" class="flex min-w-0 flex-1 items-start gap-3"><span>{{ state.optionLabel(index) }}</span><MarkdownContent :source="option.content ?? ''" :assets="state.assets" /></FieldLabel></Field></FieldGroup>
            </FieldSet>
            <div class="flex flex-wrap gap-2"><Button variant="ghost" :disabled="!state.canAnswer" @click="state.clearAnswer">{{ $t('theory.clearAnswer') }}</Button></div>
            <p v-if="state.selected.answeredByName" class="text-sm text-muted-foreground">{{ $t('theory.lastSavedBy', { name: state.selected.answeredByName, time: state.formatTime(state.selected.answeredAt) }) }}</p>
            <div v-if="state.draft?.conflict" class="flex flex-col gap-3" role="status"><p>{{ $t('theory.conflict') }}</p><div class="flex flex-wrap gap-2"><Button variant="outline" @click="state.useRemote">{{ $t('theory.reloadAnswer') }}</Button><Button :disabled="!state.canAnswer" @click="state.keepLocal">{{ $t('theory.keepAnswer') }}</Button></div></div>
          </CardContent></ScrollSurface>
          <CardFooter class="flex shrink-0 flex-wrap justify-between gap-3"><div class="flex gap-2"><Button variant="outline" :disabled="state.current === 0" @click="state.previous">{{ $t('theory.previous') }}</Button><Button variant="outline" :disabled="state.current >= state.questions.length - 1" @click="state.next">{{ $t('theory.next') }}</Button></div><Button :disabled="state.busy || !state.view.canAnswer || state.remaining === 0" @click="state.requestSubmit"><Spinner v-if="state.busy" data-icon="inline-start" />{{ $t('theory.submit') }}</Button></CardFooter>
        </Card>
      </div>
    </template>
    <ScrollSurface v-else axis="y" class="min-h-0 flex-1">
      <Card>
        <CardContent class="flex flex-col gap-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <p>{{ $t('theory.paperSummary', { count: state.view.activity?.questionCount ?? 0, points: state.view.activity?.maximumSessionPoints ?? 0, minutes: (state.view.activity?.durationSeconds ?? 0) / 60 }) }}</p>
            <Badge v-if="state.view.session?.state === 2" variant="secondary">{{ $t('theory.voided') }}</Badge>
            <Badge v-else-if="state.view.session?.state === 1" variant="secondary">{{ $t(state.view.session.submissionKind === 1 ? 'theory.timeout' : 'theory.submitted') }}</Badge>
            <span v-else-if="!state.view.canIssue" role="status">{{ $t(state.statusKey) }}</span>
          </div>
          <dl v-if="state.view.session?.state === 1 || state.view.effectiveScore?.hasSubmission" class="flex flex-wrap gap-8">
            <div v-if="state.view.session?.state === 1">
              <dt class="text-sm text-muted-foreground">{{ $t('theory.score') }}</dt>
              <dd class="text-3xl font-semibold tabular-nums">{{ state.view.session.score ?? $t('common.label.symbol') }} / {{ state.view.session.maximumPoints }}</dd>
            </div>
            <div v-if="state.view.effectiveScore?.hasSubmission">
              <dt class="text-sm text-muted-foreground">{{ $t('theory.effectiveScore') }}</dt>
              <dd class="text-3xl font-semibold tabular-nums">{{ state.view.effectiveScore.points ?? $t('common.label.symbol') }}</dd>
            </div>
          </dl>
          <p v-if="state.lostUnsynced" role="status">{{ $t('theory.unsyncedExpired') }}</p>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <p>{{ state.scoringLabel(state.view.activity?.scoringMode) }} · {{ $t('theory.attemptSummary', { used: state.view.issuedCount ?? 0, limit: state.view.activity?.attemptLimit ?? $t('theory.unlimited') }) }}</p>
            <Button v-if="state.view.canIssue" :disabled="state.busy" @click="state.start">
              <Spinner v-if="state.busy" data-icon="inline-start" />{{ $t('theory.start') }}
            </Button>
          </div>
          <p v-if="state.view.canIssue && state.view.activity?.scoringMode === 1 && state.view.effectiveScore?.hasSubmission" class="text-sm text-muted-foreground">{{ $t('theory.latestWarning') }}</p>
          <template v-if="state.view.history?.length">
            <Separator />
            <h2 class="font-semibold">{{ $t('theory.history') }}</h2>
            <Table class="min-w-0">
              <TableHeader><TableRow>
                <TableHead>{{ $t('theory.attempt') }}</TableHead>
                <TableHead>{{ $t('theory.score') }}</TableHead>
                <TableHead>{{ $t('theory.submitAt') }}</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                <TableRow v-for="row in state.view.history" :key="row.sessionId">
                  <TableCell>{{ row.attempt }}</TableCell>
                  <TableCell>{{ row.state === 2 ? $t('theory.voided') : row.score }}</TableCell>
                  <TableCell class="whitespace-normal">{{ state.formatTime(row.submittedAt) }}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </template>
        </CardContent>
      </Card>
    </ScrollSurface>
    <Sheet v-model:open="state.sheetOpen"><SheetContent side="left"><SheetHeader><SheetTitle>{{ $t('theory.answerCard') }}</SheetTitle></SheetHeader><ScrollSurface class="min-h-0 flex-1"><AnswerCardGrid :items="state.answerItems" :label="$t('theory.answerCard')" @update:model-value="state.selectNumber" /></ScrollSurface></SheetContent></Sheet>
    <AlertDialog :open="state.submitOpen" @update:open="state.setSubmitOpen">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{{ $t('theory.submitTitle') }}</AlertDialogTitle>
          <AlertDialogDescription>{{ $t('theory.personalSubmitWarning', { unanswered: state.questions.length - state.answered }) }} {{ $t('theory.scoreOnly') }}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel :disabled="state.busy">{{ $t('theory.returnCheck') }}</AlertDialogCancel>
          <AlertDialogAction :disabled="state.busy" @click="state.submit">{{ $t('theory.submitConfirm') }}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <Dialog v-model:open="state.boardOpen"><DialogContent><DialogHeader><DialogTitle>{{ $t('theory.leaderboard') }}</DialogTitle></DialogHeader><ScrollSurface class="max-h-[65dvh]"><Table><TableHeader><TableRow><TableHead>{{ $t('theory.rank') }}</TableHead><TableHead>{{ $t('theory.name') }}</TableHead><TableHead>{{ $t('theory.effectiveScore') }}</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="row in state.board?.items" :key="row.userId"><TableCell>{{ row.rank }}</TableCell><TableCell>{{ row.name }}</TableCell><TableCell>{{ row.points }}</TableCell></TableRow></TableBody></Table></ScrollSurface><OffsetPagination :page="state.boardPage" :page-count="state.boardPageCount" :total="state.board?.total ?? 0" :limit="state.boardLimit" :loading="state.boardLoading" @update:page="state.setBoardPage" @update:limit="state.setBoardLimit" /></DialogContent></Dialog>
    <AlertDialog :open="state.leaveOpen" @update:open="state.setLeaveOpen"><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{{ $t('theory.unsaved') }}</AlertDialogTitle><AlertDialogDescription>{{ $t('theory.discardQuestion') }}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel @click="state.stay">{{ $t('theory.stay') }}</AlertDialogCancel><AlertDialogAction @click="state.discard">{{ $t('theory.discard') }}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </section>
</template>
