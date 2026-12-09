<script setup lang="ts">
import type { WorkspaceFolder } from "~/types/workspace";

const props = withDefaults(
  defineProps<{
    folder: WorkspaceFolder;
    activePath: string;
    selectedFolderPath?: string;
    collapsedPaths?: ReadonlySet<string>;
    depth?: number;
  }>(),
  { depth: 0, selectedFolderPath: "", collapsedPaths: () => new Set<string>() },
);

const emit = defineEmits<{
  open: [path: string];
  selectFolder: [path: string];
  toggleFolder: [path: string];
  context: [event: MouseEvent, target: { kind: "folder" | "file"; path: string }];
}>();

const hasChildren = (child: WorkspaceFolder) =>
  child.folders.length > 0 || child.files.length > 0;

const isCollapsed = (path: string) => props.collapsedPaths.has(path);

const onFolderClick = (child: WorkspaceFolder) => {
  emit("selectFolder", child.path);
  if (hasChildren(child)) {
    emit("toggleFolder", child.path);
  }
};

const forwardContext = (
  event: MouseEvent,
  target: { kind: "folder" | "file"; path: string },
) => emit("context", event, target);
</script>

<template>
  <ul
    class="space-y-0.5"
    :class="depth > 0 && 'ml-3 border-l border-line pl-2'"
  >
    <li
      v-for="child in folder.folders"
      :key="child.path"
    >
      <button
        class="flex w-full items-center gap-1 rounded-md px-2 py-1 text-left text-xs font-semibold uppercase tracking-wide text-ink-subtle hover:bg-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        :class="child.path === selectedFolderPath && 'bg-raised text-ink'"
        type="button"
        :aria-expanded="hasChildren(child) ? !isCollapsed(child.path) : undefined"
        @click="onFolderClick(child)"
        @contextmenu.prevent="$emit('context', $event, { kind: 'folder', path: child.path })"
      >
        <svg
          class="h-3 w-3 shrink-0 transition-transform duration-150"
          :class="[
            !hasChildren(child) && 'invisible',
            hasChildren(child) && !isCollapsed(child.path) && 'rotate-90',
          ]"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4.5 2.5L8 6L4.5 9.5"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span class="min-w-0 truncate">{{ child.name }}</span>
      </button>
      <WorkspaceTree
        v-if="hasChildren(child) && !isCollapsed(child.path)"
        :folder="child"
        :active-path="activePath"
        :selected-folder-path="selectedFolderPath"
        :collapsed-paths="collapsedPaths"
        :depth="depth + 1"
        @open="$emit('open', $event)"
        @select-folder="$emit('selectFolder', $event)"
        @toggle-folder="$emit('toggleFolder', $event)"
        @context="forwardContext"
      />
    </li>

    <li
      v-for="file in folder.files"
      :key="file.path"
    >
      <button
        class="w-full truncate rounded-md px-2 py-1 text-left text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        :class="
          file.path === activePath
            ? 'bg-raised font-medium'
            : 'hover:bg-raised'
        "
        type="button"
        :aria-current="file.path === activePath ? 'true' : undefined"
        :title="file.path"
        @click="$emit('open', file.path)"
        @contextmenu.prevent="$emit('context', $event, { kind: 'file', path: file.path })"
      >
        {{ file.name }}
        <span
          v-if="file.indexStatus === 'excluded'"
          class="ml-1 text-xs font-normal text-ink-subtle"
          title="Too large to index for search"
        >(not indexed)</span>
      </button>
    </li>
  </ul>
</template>
