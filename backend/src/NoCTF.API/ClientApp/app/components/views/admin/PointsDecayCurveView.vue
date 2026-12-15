<script setup lang="ts">
import { toRefs } from 'vue'
import type { PointsDecayCurveViewState } from '~/features/admin/usePointsDecayCurve'

const viewProps = defineProps<{ state: PointsDecayCurveViewState }>()
const { width, height, inset, tooltipBox, preview, formatInteger, tooltipTransform, onPointerMove, onPointerLeave, onFocus, onKeydown, setSvgElementRef, curve } = toRefs(viewProps.state)
</script>

<template>
  <figure v-if="preview" class="col-span-full border border-border bg-muted/20 px-4 py-3">
    <figcaption class="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
      <span>{{ $t('administration.label.scoreDecayCurvePreview') }} · {{ translate(preview.modeLabel) }}</span>
      <span class="font-mono tabular-nums">
        {{ formatInteger(preview.initialPoints) }} → {{ formatInteger(preview.minimumPoints) }} {{ $t('common.label.pts.scoreTrendChart') }}
      </span>
    </figcaption>
    <svg
      :ref="setSvgElementRef"
      class="h-72 w-full touch-none overflow-visible outline-none focus-visible:ring-2 focus-visible:ring-primary"
      :viewBox="`0 0 ${width} ${height}`"
      role="slider"
      aria-valuemin="1"
      :aria-valuemax="preview.maxCount"
      :aria-valuenow="preview.active.count"
      :aria-valuetext="$t('administration.pointsDecay.previewValue', { count: preview.active.count, points: formatInteger(preview.active.score) })"
      tabindex="0"
      :aria-label="$t('administration.label.solvedTeams')"
      preserveAspectRatio="xMidYMid meet"
      @pointermove="onPointerMove"
      @pointerleave="onPointerLeave"
      @focus="onFocus"
      @keydown="onKeydown"
    >
      <g aria-hidden="true">
        <line
          v-for="(tick, index) in preview.yTicks"
          :key="`y-${tick.score}`"
          :x1="inset.left"
          :x2="width - inset.right"
          :y1="tick.y"
          :y2="tick.y"
          :class="index === 0 || index === preview.yTicks.length - 1 ? 'stroke-muted-foreground/70' : 'stroke-border'"
          stroke-dasharray="3 4"
        />
        <line
          v-for="tick in preview.xTicks"
          :key="`x-${tick.count}`"
          :x1="tick.x"
          :x2="tick.x"
          :y1="inset.top"
          :y2="height - inset.bottom"
          class="stroke-border/80"
          stroke-dasharray="2 5"
        />
        <line :x1="inset.left" :x2="inset.left" :y1="inset.top" :y2="height - inset.bottom" class="stroke-muted-foreground" />
        <line :x1="inset.left" :x2="width - inset.right" :y1="height - inset.bottom" :y2="height - inset.bottom" class="stroke-muted-foreground" />
        <text
          v-for="tick in preview.yTicks"
          :key="`yl-${tick.score}`"
          :x="inset.left - 10"
          :y="tick.y + 4"
          text-anchor="end"
          class="fill-muted-foreground text-[12px] font-mono tabular-nums"
        >{{ formatInteger(tick.score) }}</text>
        <text
          v-for="tick in preview.xTicks"
          :key="`xl-${tick.count}`"
          :x="tick.x"
          :y="height - inset.bottom + 20"
          text-anchor="middle"
          class="fill-muted-foreground text-[12px] font-mono tabular-nums"
        >{{ tick.count }}</text>
        <text :x="inset.left" :y="inset.top - 13" class="fill-muted-foreground text-[12px] font-medium">{{ $t('administration.label.roundedScore') }} {{ $t('administration.label.pts') }}</text>
        <text :x="width - inset.right" :y="height - 13" text-anchor="end" class="fill-muted-foreground text-[12px] font-medium">{{ $t('administration.label.solvedTeams') }}</text>
      </g>
      <polyline
        :points="preview.points"
        fill="none"
        class="stroke-primary"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
      <line
        :x1="preview.active.x"
        :x2="preview.active.x"
        :y1="inset.top"
        :y2="height - inset.bottom"
        class="stroke-primary/60"
        stroke-dasharray="4 4"
        vector-effect="non-scaling-stroke"
      />
      <circle :cx="preview.active.x" :cy="preview.active.y" r="5" class="fill-background stroke-primary" stroke-width="3" />
      <g :transform="tooltipTransform">
        <rect :width="tooltipBox.width" :height="tooltipBox.height" rx="4" class="fill-popover stroke-border" />
        <text x="11" y="19" class="fill-muted-foreground text-[11px]">{{ $t('administration.label.solvedTeam', { count: preview.active.count }) }}</text>
        <text x="11" y="38" class="fill-popover-foreground text-[14px] font-mono font-semibold tabular-nums">{{ formatInteger(preview.active.score) }} {{ $t('common.label.pts.scoreTrendChart') }}</text>
      </g>
    </svg>
  </figure>
  <div v-else-if="curve.decayMode === 'Custom'" class="border border-dashed border-border bg-muted/20 px-4 py-3 text-xs text-muted-foreground">
    {{ $t('administration.pointsDecay.description.serverValidatesEveryPoint') }}
  </div>
</template>
