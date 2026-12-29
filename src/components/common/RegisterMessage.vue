<template>
  <div />
</template>

<script lang="ts" setup>
import { useDialog } from '@/hooks/useDialog'
import { useMessage } from '@/hooks/useMessage'
import { useNotification } from '@/hooks/useNotification'

window.$message = useMessage() as typeof window.$message
window.$dialog = useDialog() as typeof window.$dialog
window.$notification = useNotification() as typeof window.$notification
</script>
