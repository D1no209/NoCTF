<script setup lang="ts">
import { toRefs } from 'vue'
import type { AvatarCropDialogViewState } from '~/features/account/useAvatarCropDialog'

const viewProps = defineProps<{ state: AvatarCropDialogViewState }>()
const { ZoomIn, ZoomOut, RotateCcw, RotateCw, Scan } = toRefs(viewProps.state)
const {
  profileCover, cropWidth, cropHeight,
  emit, sourceImage, loadError, dragging, encoding, zoomPercent, resetCrop, rotate,
  zoomIn, zoomOut, canZoomIn, canZoomOut, moveWithKeyboard, handleWheel, startDrag,
  continueDrag, finishDrag, createCroppedFile, setPreviewFrameRef, setPreviewRef, open, saving,
} = toRefs(viewProps.state)
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto]" :class="profileCover ? 'sm:max-w-[800px]' : 'sm:max-w-[440px]'" :data-profile-cover-crop="profileCover || undefined">
      <DialogHeader>
        <DialogTitle>{{ profileCover ? $t('profile.cropCover') : $t('account.label.cropAvatar') }}</DialogTitle>
        <DialogDescription class="sr-only">
          {{ profileCover ? $t('profile.coverCropDescription') : $t('account.avatarCrop.description.dragPictureAdjustPosition') }}
        </DialogDescription>
      </DialogHeader>

      <ScrollSurface axis="y" class="min-h-0 min-w-0 overflow-y-auto p-1">
        <div
          :ref="setPreviewFrameRef"
          class="relative mx-auto w-full touch-none select-none overflow-hidden rounded-lg border bg-muted outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
          :class="[
            profileCover ? 'aspect-[4/1] max-w-[720px]' : 'aspect-square max-w-[360px]',
            dragging ? 'cursor-grabbing' : 'cursor-grab',
          ]"
          role="group"
          tabindex="0"
          aria-keyshortcuts="ArrowUp ArrowRight ArrowDown ArrowLeft"
          @keydown="moveWithKeyboard"
          :aria-label="profileCover ? $t('profile.coverCropPreview') : $t('account.label.avatarCropPreview')"
          @dragstart.prevent
          @wheel.prevent="handleWheel"
          @pointerdown="startDrag"
          @pointermove="continueDrag"
          @pointerup="finishDrag"
          @pointercancel="finishDrag"
          @lostpointercapture="finishDrag"
        >
          <canvas
            :ref="setPreviewRef"
            :width="cropWidth"
            :height="cropHeight"
            class="size-full"
            :aria-label="profileCover ? $t('profile.coverCropCanvas') : $t('account.label.avatarCropCanvas')"
          />
          <div
            v-if="!profileCover"
            class="crop-overlay-mask pointer-events-none absolute inset-0 rounded-full border-2 border-dashed border-background/90"
          />
          <div
            v-if="loadError"
            class="absolute inset-0 grid place-items-center bg-background p-6 text-center text-sm text-destructive"
          > {{ $t('account.accountPanel.validation.imageReadFormat') }} </div>
        </div>

        <div class="mx-auto mt-3 flex w-full flex-wrap items-center justify-between gap-2" :class="profileCover ? 'max-w-[720px]' : 'max-w-[360px]'">
          <div role="group" :aria-label="$t('account.label.zoom')" class="flex items-center gap-1">
            <Button type="button" variant="outline" size="icon" :disabled="!canZoomOut" :aria-label="$t('account.crop.zoomOut')" @click="zoomOut"><ZoomOut /></Button>
            <output class="min-w-14 text-center font-mono text-sm tabular-nums">{{ zoomPercent }}%</output>
            <Button type="button" variant="outline" size="icon" :disabled="!canZoomIn" :aria-label="$t('account.crop.zoomIn')" @click="zoomIn"><ZoomIn /></Button>
          </div>
          <div role="group" :aria-label="$t('account.label.rotate')" class="flex items-center gap-1">
            <Button variant="outline" type="button" size="icon" :aria-label="$t('account.avatar.rotateCounterclockwise')" @click="rotate(-90)"><RotateCcw /></Button>
            <Button variant="outline" type="button" size="icon" :aria-label="$t('account.avatar.rotateClockwise')" @click="rotate(90)"><RotateCw /></Button>
          </div>
          <Button variant="ghost" type="button" size="icon" :aria-label="$t('account.label.resetCropping')" @click="resetCrop"><Scan /></Button>
        </div>
      </ScrollSurface>

      <DialogFooter>
        <Button variant="outline" :disabled="saving || encoding" @click="emit('update:open', false)"> {{ $t('common.action.cancel') }} </Button>
        <Button :disabled="saving || encoding || !sourceImage || loadError" @click="createCroppedFile">
          <Spinner v-if="saving || encoding" data-icon="inline-start" /> {{ $t('account.label.cropUpload') }} </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
