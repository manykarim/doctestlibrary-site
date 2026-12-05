<!--
  Commands typed at a shell, and their output. In content:

    ::terminal-block
    ---
    bash: |
      $ pip install robotframework-doctestlibrary
    powershell: |
      PS> pip install robotframework-doctestlibrary
    ---
    ::

  Lines starting with the prompt are commands; other lines are output. The
  prompt is drawn by CSS, so neither selection nor the copy action picks it
  up; the copy action copies the commands only. With both shells given, the
  tabs switch with radio inputs and work without JavaScript.
-->
<script setup lang="ts">
import { computed, useId } from 'vue'
import { commandsOf, parseSession, PROMPTS, SHELL_LABELS } from '~/utils/terminal'
import type { Shell } from '~/utils/terminal'

const props = withDefaults(defineProps<{
  bash?: string
  powershell?: string
  title?: string
}>(), { bash: '', powershell: '', title: '' })

const id = useId()
const sessions = computed(() => (['bash', 'powershell'] as Shell[])
  .filter(shell => props[shell])
  .map((shell) => {
    const lines = parseSession(props[shell], shell)
    return { shell, label: SHELL_LABELS[shell], prompt: PROMPTS[shell], lines, commands: commandsOf(lines) }
  }))
</script>

<template>
  <figure class="terminal-block" :class="{ tabbed: sessions.length > 1 }">
    <template v-for="(session, i) in sessions" :key="session.shell">
      <input
        v-if="sessions.length > 1"
        :id="`${id}-${session.shell}`"
        :class="`terminal-radio radio-${i + 1} visually-hidden`"
        type="radio"
        :name="`terminal-${id}`"
        :checked="i === 0"
      >
    </template>
    <div class="plate-bar">
      <span v-if="sessions.length === 1" class="plate-tab">{{ title || sessions[0].label }}</span>
      <div v-else class="terminal-tabs">
        <label
          v-for="(session, i) in sessions"
          :key="session.shell"
          :class="`plate-tab tab-${i + 1}`"
          :for="`${id}-${session.shell}`"
        >{{ session.label }}</label>
      </div>
    </div>
    <div
      v-for="(session, i) in sessions"
      :key="session.shell"
      :class="`terminal-session session-${i + 1}`"
      :data-shell="session.shell"
    >
      <div class="terminal-copy">
        <CopyButton :text="session.commands" />
      </div>
      <pre><code><span
        v-for="(line, n) in session.lines"
        :key="n"
        :class="line.kind"
        :data-prompt="line.kind === 'command' && !line.continuation ? session.prompt : null"
      >{{ line.text }}
</span></code></pre>
    </div>
  </figure>
</template>
