<template>
  <el-config-provider :locale="elLocale" :size="compact ? 'small' : 'default'">
    <RegisterMessage />
    <div class="app-shell">
      <router-view />
    </div>
  </el-config-provider>
</template>

<script setup lang="ts">
/**
 * App / H5 预留入口。
 * 不挂载锁屏、水印，也不消费 web 后台布局配置（navMode / sider 等）。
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

const designStore = useDesignSettingStore()
const projectStore = useProjectSettingStore()
useAppThemeOverrides()
useAppThemeEffects({ persistProjectSetting: false })

const compact = computed(() => designStore.compact)

const elLocale = computed(() =>
  I18N_ENABLED && projectStore.locale === 'en-US' ? en : zhCn,
)
</script>
