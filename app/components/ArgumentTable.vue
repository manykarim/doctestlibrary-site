<script setup lang="ts">
import type { Arg } from '~/utils/reference'
import { argKind, argLabel } from '~/utils/reference'

defineProps<{ args: Arg[], caption?: string }>()
</script>

<template>
  <DocTable>
    <table class="argument-table">
      <caption v-if="caption" class="visually-hidden">
        {{ caption }}
      </caption>
      <thead>
        <tr>
          <th scope="col">
            Argument
          </th>
          <th scope="col">
            Type
          </th>
          <th scope="col">
            Default
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="arg in args" :key="arg.name" :id="`arg-${arg.name}`">
          <td>
            <code>{{ argLabel(arg) }}</code>
            <span v-if="argKind(arg.kind)" class="arg-kind">{{ argKind(arg.kind) }}</span>
          </td>
          <td>
            <template v-if="arg.type">
              <code>{{ arg.type }}</code>
              <span v-for="link in arg.typeLinks" :key="link.name" class="type-link">
                <NuxtLink :to="link.path">{{ link.name }}</NuxtLink>
              </span>
            </template>
            <span v-else class="arg-none">—</span>
          </td>
          <td>
            <code v-if="arg.default !== null">{{ arg.default }}</code>
            <span v-else-if="arg.required" class="arg-required">required</span>
            <span v-else class="arg-none">—</span>
          </td>
        </tr>
      </tbody>
    </table>
  </DocTable>
</template>

<style scoped>
.argument-table td { white-space: normal; }
.argument-table code { white-space: nowrap; }
.arg-kind,
.arg-required,
.arg-none {
  display: block;
  font-size: 0.8rem;
  color: var(--faint);
}

.arg-required { color: var(--dim); font-weight: 600; }
.type-link { display: block; font-size: 0.85rem; }
</style>
