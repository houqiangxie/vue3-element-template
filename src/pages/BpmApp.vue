<template>
  <el-config-provider :locale="elLocale" :size="compact ? 'small' : 'default'">
    <RegisterMessage />
    <div class="bpm-shell app-shell">
      <router-view />
    </div>
  </el-config-provider>
</template>

<script setup lang="ts">
/**
 * BPM 独立入口：与 WebApp 共用 designSetting（主色 / 深浅色 / 圆角等）。
 */
import { computed } from 'vue'
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'
import RegisterMessage from '@/components/common/RegisterMessage.vue'
import { I18N_ENABLED } from '@/i18n/config'
import { useAppThemeOverrides } from '@/hooks/setting/useAppThemeOverrides'
import { useAppThemeEffects } from '@/hooks/setting/useAppThemeEffects'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'

defineOptions({ name: 'BpmApp' })

const designStore = useDesignSettingStore()
const projectStore = useProjectSettingStore()
useAppThemeOverrides()
useAppThemeEffects({ persistProjectSetting: false })

const compact = computed(() => designStore.compact)

const elLocale = computed(() =>
  I18N_ENABLED && projectStore.locale === 'en-US' ? en : zhCn,
)
</script>

<style scoped>
.bpm-shell {
  min-height: 100vh;
  background: var(--el-bg-color-page, transparent);
}
.bpm-shell :deep(.bpm-layout) {
  min-height: 100vh;
}
</style>
