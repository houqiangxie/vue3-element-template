<template>
  <el-config-provider :locale="elLocale" :size="compact ? 'small' : 'default'">
    <RegisterMessage />
    <AppUpdater v-if="inElectron" />
    <AppWatermark />
    <AppLockScreen />
    <div class="app-shell">
      <router-view />
    </div>
  </el-config-provider>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'
import RegisterMessage from '@/components/common/RegisterMessage.vue'
import AppWatermark from '@/components/common/AppWatermark.vue'
import AppLockScreen from '@/components/common/AppLockScreen.vue'
import { isElectron } from '@/utils/electron'
import { I18N_ENABLED } from '@/i18n/config'
import { useAppThemeOverrides } from '@/hooks/setting/useAppThemeOverrides'
import { useAppThemeEffects } from '@/hooks/setting/useAppThemeEffects'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'

const AppUpdater = defineAsyncComponent(() =>
  import('@/components/common/AppUpdater.vue'),
)

const inElectron = isElectron()

const designStore = useDesignSettingStore()
const projectStore = useProjectSettingStore()
useAppThemeOverrides()
useAppThemeEffects()

const compact = computed(() => designStore.compact)

const elLocale = computed(() =>
  I18N_ENABLED && projectStore.locale === 'en-US' ? en : zhCn,
)
</script>
