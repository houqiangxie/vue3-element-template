<template>
  <el-drawer
    v-model="isDrawer"
    :title="t('layout.projectConfig', '项目配置')"
    size="340px"
    direction="rtl"
    append-to-body
  >
    <div class="drawer">
      <el-divider content-position="center">{{ t('layout.presetTitle', '快速预设') }}</el-divider>
      <div class="preset-row">
        <el-button size="small" plain @click="applyPreset('classic')">
          {{ t('layout.presetClassic', '经典后台') }}
        </el-button>
        <el-button size="small" plain @click="applyPreset('topNav')">
          {{ t('layout.presetTopNav', '顶部导航') }}
        </el-button>
        <el-button size="small" plain @click="applyPreset('minimal')">
          {{ t('layout.presetMinimal', '极简') }}
        </el-button>
      </div>

      <el-tabs v-model="activeTab" stretch class="drawer-tabs">
        <!-- 主题 -->
        <el-tab-pane :label="t('layout.tabTheme', '主题')" name="theme">
            <div class="drawer-setting-item justify-center dark-switch">
              <el-tooltip placement="bottom">
                <el-switch
                  :model-value="designStore.darkTheme"
                  :disabled="designStore.followSystem"
                  class="dark-theme-switch"
                  inline-prompt
                  @update:model-value="(v: string | number | boolean) => togDarkTheme(!!v)"
                >
                  <template #active-action>
                    <el-icon :size="14" color="#ffd93b"><SunnySharp /></el-icon>
                  </template>
                  <template #inactive-action>
                    <el-icon :size="14" color="#ffd93b"><Moon /></el-icon>
                  </template>
                </el-switch>
                <template #content>
                  <span>
                    {{
                      designStore.darkTheme
                        ? t('layout.darkThemeOn', '深色主题')
                        : t('layout.darkThemeOff', '浅色主题')
                    }}
                  </span>
                </template>
              </el-tooltip>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.followSystem', '跟随系统') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch :model-value="designStore.followSystem" @update:model-value="(v: string | number | boolean) => designStore.setFollowSystem(!!v)" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.grayMode', '灰色模式') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch :model-value="designStore.grayMode" @update:model-value="(v: string | number | boolean) => designStore.setGrayMode(!!v)" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.colorWeak', '色弱模式') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch :model-value="designStore.colorWeak" @update:model-value="(v: string | number | boolean) => designStore.setColorWeak(!!v)" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.compact', '紧凑密度') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch :model-value="designStore.compact" @update:model-value="(v: string | number | boolean) => designStore.setCompact(!!v)" />
              </div>
            </div>
            <div class="drawer-setting-item drawer-setting-item-column">
              <div class="drawer-setting-item-title">
                {{ t('layout.borderRadius', '圆角') }}
                <span class="drawer-setting-muted" style="margin-left: 8px">{{ designStore.borderRadius }}px</span>
              </div>
              <el-slider
                :model-value="designStore.borderRadius"
                :min="0"
                :max="16"
                :step="1"
                @update:model-value="(v: number | number[]) => designStore.setBorderRadius(Array.isArray(v) ? v[0] : v)"
              />
            </div>

            <el-divider content-position="center">{{ t('layout.systemTheme', '系统主题色') }}</el-divider>
            <div class="drawer-setting-item align-items-top">
              <span
                v-for="(item, index) in designStore.appThemeList"
                :key="index"
                class="theme-item"
                :class="{ 'theme-item-active': item === designStore.appTheme }"
                :style="{ backgroundColor: item }"
                @click="togTheme(item)"
              >
                <el-icon v-if="item === designStore.appTheme" :size="12">
                  <CheckOutlined />
                </el-icon>
              </span>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.customThemeColor', '自定义主题色') }}</div>
              <div class="drawer-setting-item-action">
                <el-color-picker
                  :model-value="appThemeColor"
                  :show-alpha="false"
                  @update:model-value="togTheme"
                />
                <span
                  class="color-field__value"
                  :style="{ color: appThemeColor || undefined }"
                >
                  {{ appThemeColor }}
                </span>
              </div>
            </div>

            <el-divider content-position="center">{{ t('layout.themeEditor', '语义色') }}</el-divider>
            <div
              v-for="item in semanticColorFields"
              :key="item.key"
              class="drawer-setting-item"
            >
              <div class="drawer-setting-item-title">{{ item.label }}</div>
              <div class="drawer-setting-item-action">
                <el-color-picker
                  :model-value="themeOverrideForm[item.key]"
                  :show-alpha="false"
                  @update:model-value="(v: string | null) => onSemanticColorChange(item.key, v)"
                />
                <span
                  class="color-field__value"
                  :style="{ color: themeOverrideForm[item.key] || undefined }"
                >
                  {{ themeOverrideForm[item.key] }}
                </span>
              </div>
            </div>
            <div class="drawer-setting-item">
              <el-button size="small" plain @click="resetThemeOverrides">
                {{ t('layout.resetThemeOverrides', '恢复默认语义色') }}
              </el-button>
            </div>
            <p class="drawer-setting-tip">
              {{ t('layout.themeEditorTip', '语义色会覆盖 Element 默认成功/警告/危险/信息色，并随配置持久化。') }}
            </p>
          </el-tab-pane>

          <!-- 布局 -->
          <el-tab-pane :label="t('layout.tabLayout', '布局')" name="layout">
            <el-divider content-position="center">{{ t('layout.navMode', '导航栏模式') }}</el-divider>
            <div class="drawer-setting-item align-items-top">
              <div
                class="drawer-setting-item-style"
                :class="{ 'is-active': settingStore.navMode === 'vertical' }"
              >
                <el-tooltip placement="top" :content="t('layout.navModeVertical', '左侧菜单模式')">
                  <img src="@/assets/images/nav-theme-dark.svg" alt="" @click="settingStore.setNavMode('vertical')">
                </el-tooltip>
                <el-badge v-show="settingStore.navMode === 'vertical'" is-dot color="#19be6b" />
              </div>
              <div
                class="drawer-setting-item-style"
                :class="{ 'is-active': settingStore.navMode === 'horizontal' }"
              >
                <el-tooltip placement="top" :content="t('layout.navModeHorizontal', '顶部菜单模式')">
                  <img src="@/assets/images/nav-horizontal.svg" alt="" @click="settingStore.setNavMode('horizontal')">
                </el-tooltip>
                <el-badge v-show="settingStore.navMode === 'horizontal'" is-dot color="#19be6b" />
              </div>
              <div
                class="drawer-setting-item-style"
                :class="{ 'is-active': settingStore.navMode === 'horizontal-mix' }"
              >
                <el-tooltip placement="top" :content="t('layout.navModeMix', '混合模式')">
                  <img src="@/assets/images/nav-horizontal-mix.svg" alt="" @click="settingStore.setNavMode('horizontal-mix')">
                </el-tooltip>
                <el-badge v-show="settingStore.navMode === 'horizontal-mix'" is-dot color="#19be6b" />
              </div>
            </div>

            <el-divider content-position="center">{{ t('layout.navTheme', '导航栏风格') }}</el-divider>
            <div class="drawer-setting-item align-items-top" :class="{ 'is-disabled': designStore.darkTheme }">
              <div
                class="drawer-setting-item-style"
                :class="{ 'is-active': settingStore.navTheme === 'dark' }"
              >
                <el-tooltip placement="top" :content="t('layout.navThemeDark', '暗色侧边栏')">
                  <img src="@/assets/images/nav-theme-dark.svg" alt="" @click="togNavTheme('dark')">
                </el-tooltip>
                <el-badge v-if="settingStore.navTheme === 'dark'" is-dot color="#19be6b" />
              </div>
              <div
                class="drawer-setting-item-style"
                :class="{ 'is-active': settingStore.navTheme === 'light' }"
              >
                <el-tooltip placement="top" :content="t('layout.navThemeLight', '白色侧边栏')">
                  <img src="@/assets/images/nav-theme-light.svg" alt="" @click="togNavTheme('light')">
                </el-tooltip>
                <el-badge v-if="settingStore.navTheme === 'light'" is-dot color="#19be6b" />
              </div>
              <div
                class="drawer-setting-item-style"
                :class="{ 'is-active': settingStore.navTheme === 'header-dark' }"
              >
                <el-tooltip placement="top" :content="t('layout.navThemeHeaderDark', '暗色顶栏')">
                  <img src="@/assets/images/header-theme-dark.svg" alt="" @click="togNavTheme('header-dark')">
                </el-tooltip>
                <el-badge v-if="settingStore.navTheme === 'header-dark'" is-dot color="#19be6b" />
              </div>
            </div>

            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.fixedHeader', '固定顶栏') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.headerSetting.fixed" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.fixedSider', '固定侧边栏') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch
                  v-model="settingStore.menuSetting.fixed"
                  :disabled="settingStore.navMode === 'horizontal'"
                />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.fixedTabs', '固定多页签') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch
                  v-model="settingStore.multiTabsSetting.fixed"
                  :disabled="!settingStore.multiTabsSetting.show"
                />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.defaultCollapsed', '默认折叠菜单') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch
                  v-model="settingStore.menuSetting.collapsed"
                  :disabled="settingStore.navMode === 'horizontal'"
                />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.mixMenu', '分割菜单（混合模式）') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch
                  v-model="settingStore.menuSetting.mixMenu"
                  :disabled="settingStore.navMode !== 'horizontal-mix'"
                />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.accordion', '菜单手风琴') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch
                  v-model="settingStore.menuSetting.accordion"
                  :disabled="settingStore.navMode === 'horizontal'"
                />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.siderTrigger', '侧边栏触发方式') }}</div>
              <div class="drawer-setting-item-select">
                <el-select v-model="settingStore.menuSetting.trigger" :disabled="settingStore.navMode === 'horizontal'" size="small">
                  <el-option
                    v-for="__opt in triggerOptions"
                    :key="String(__opt.value)"
                    :label="__opt.label"
                    :value="__opt.value"
                  />
                </el-select>
              </div>
            </div>
            <div class="drawer-setting-item drawer-setting-item-column">
              <div class="drawer-setting-item-title">
                {{ t('layout.menuWidth', '菜单宽度') }}
                <span class="drawer-setting-muted" style="margin-left: 8px">{{ settingStore.menuSetting.menuWidth }}px</span>
              </div>
              <el-slider
                v-model="settingStore.menuSetting.menuWidth"
                :min="160"
                :max="320"
                :step="8"
                :disabled="settingStore.navMode === 'horizontal'"
              />
            </div>
            <div class="drawer-setting-item drawer-setting-item-column">
              <div class="drawer-setting-item-title">
                {{ t('layout.minMenuWidth', '折叠菜单宽度') }}
                <span class="drawer-setting-muted" style="margin-left: 8px">{{ settingStore.menuSetting.minMenuWidth }}px</span>
              </div>
              <el-slider
                v-model="settingStore.menuSetting.minMenuWidth"
                :min="48"
                :max="96"
                :step="4"
                :disabled="settingStore.navMode === 'horizontal'"
              />
            </div>
            <div class="drawer-setting-item drawer-setting-item-column">
              <div class="drawer-setting-item-title">
                {{ t('layout.mobileBreakpoint', '移动端断点') }}
                <span class="drawer-setting-muted" style="margin-left: 8px">{{ settingStore.menuSetting.mobileWidth }}px</span>
              </div>
              <el-slider
                v-model="settingStore.menuSetting.mobileWidth"
                :min="640"
                :max="1200"
                :step="20"
              />
            </div>

            <div class="drawer-setting-item" :class="{ 'is-disabled': designStore.darkTheme }">
              <div class="drawer-setting-item-title">{{ t('layout.headerBg', '顶栏背景色') }}</div>
              <div class="drawer-setting-item-action color-mode-action">
                <el-switch
                  :model-value="settingStore.headerSetting.bgFollowTheme"
                  :disabled="designStore.darkTheme"
                  size="small"
                  @update:model-value="(v: string | number | boolean) => settingStore.setHeaderBgFollowTheme(!!v)"
                />
                <span class="drawer-setting-muted" style="font-size: 12px">
                  {{
                    settingStore.headerSetting.bgFollowTheme
                      ? t('layout.bgFollowTheme', '跟随主题')
                      : t('layout.bgCustom', '自定义')
                  }}
                </span>
                <el-color-picker
                  v-if="!settingStore.headerSetting.bgFollowTheme"
                  :model-value="headerBgColor"
                  :show-alpha="false"
                  :disabled="designStore.darkTheme"
                  @update:model-value="settingStore.setHeaderBgColor"
                />
                <span
                  v-if="!settingStore.headerSetting.bgFollowTheme"
                  class="color-field__value"
                  :style="{ color: headerBgColor || undefined }"
                >
                  {{ headerBgColor }}
                </span>
              </div>
            </div>
            <div class="drawer-setting-item" :class="{ 'is-disabled': designStore.darkTheme }">
              <div class="drawer-setting-item-title">{{ t('layout.tabsBg', '页签背景色') }}</div>
              <div class="drawer-setting-item-action color-mode-action">
                <el-switch
                  :model-value="settingStore.multiTabsSetting.bgFollowTheme"
                  :disabled="designStore.darkTheme || !settingStore.multiTabsSetting.show"
                  size="small"
                  @update:model-value="(v: string | number | boolean) => settingStore.setTabsBgFollowTheme(!!v)"
                />
                <span class="drawer-setting-muted" style="font-size: 12px">
                  {{
                    settingStore.multiTabsSetting.bgFollowTheme
                      ? t('layout.bgFollowTheme', '跟随主题')
                      : t('layout.bgCustom', '自定义')
                  }}
                </span>
                <el-color-picker
                  v-if="!settingStore.multiTabsSetting.bgFollowTheme"
                  :model-value="tabsBgColor"
                  :show-alpha="false"
                  :disabled="designStore.darkTheme || !settingStore.multiTabsSetting.show"
                  @update:model-value="settingStore.setTabsBgColor"
                />
                <span
                  v-if="!settingStore.multiTabsSetting.bgFollowTheme"
                  class="color-field__value"
                  :style="{ color: tabsBgColor || undefined }"
                >
                  {{ tabsBgColor }}
                </span>
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.modalHeaderBg', '弹窗顶部背景色') }}</div>
              <div class="drawer-setting-item-action color-mode-action">
                <el-switch
                  :model-value="settingStore.modalSetting.bgFollowTheme"
                  size="small"
                  @update:model-value="(v: string | number | boolean) => settingStore.setModalHeaderBgFollowTheme(!!v)"
                />
                <span class="drawer-setting-muted" style="font-size: 12px">
                  {{
                    settingStore.modalSetting.bgFollowTheme
                      ? t('layout.bgFollowTheme', '跟随主题')
                      : t('layout.bgCustom', '自定义')
                  }}
                </span>
                <el-color-picker
                  v-if="!settingStore.modalSetting.bgFollowTheme"
                  :model-value="modalHeaderBgColor"
                  :show-alpha="false"
                  @update:model-value="settingStore.setModalHeaderBgColor"
                />
                <span
                  v-if="!settingStore.modalSetting.bgFollowTheme"
                  class="color-field__value"
                  :style="{ color: modalHeaderBgColor || undefined }"
                >
                  {{ modalHeaderBgColor }}
                </span>
              </div>
            </div>

            <div class="drawer-setting-item drawer-setting-item-column">
              <div class="drawer-setting-item-title">
                {{ t('layout.contentPadding', '内容区内边距') }}
                <span class="drawer-setting-muted" style="margin-left: 8px">{{ settingStore.contentSetting.padding }}px</span>
              </div>
              <el-slider
                v-model="settingStore.contentSetting.padding"
                :min="0"
                :max="32"
                :step="2"
              />
            </div>
            <div class="drawer-setting-item drawer-setting-item-column">
              <div class="drawer-setting-item-title">
                {{ t('layout.contentMaxWidth', '内容区最大宽度') }}
                <span class="drawer-setting-muted" style="margin-left: 8px">
                  {{
                    settingStore.contentSetting.maxWidth
                      ? `${settingStore.contentSetting.maxWidth}px`
                      : t('layout.contentMaxWidthTip', '0 表示不限制')
                  }}
                </span>
              </div>
              <el-slider
                v-model="settingStore.contentSetting.maxWidth"
                :min="0"
                :max="CONTENT_MAX_WIDTH"
                :step="40"
              />
            </div>
            <div class="drawer-setting-item drawer-setting-item-column">
              <div class="drawer-setting-item-title">{{ t('layout.footerText', '页脚文案') }}</div>
              <el-input
                v-model="settingStore.footerText"
                :placeholder="t('layout.footerTextPlaceholder', '留空则使用默认版权信息')"
                size="small"
                :disabled="!settingStore.showFooter"
                clearable
              />
            </div>
          </el-tab-pane>

          <!-- 显示 -->
          <el-tab-pane :label="t('layout.tabDisplay', '显示')" name="display">
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.showLogo', '显示 Logo') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.showLogo" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.showFooter', '显示页脚') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.showFooter" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.showReload', '显示重载按钮') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.headerSetting.isReload" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.showFullscreen', '显示全屏按钮') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.headerSetting.showFullscreen" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.showSearch', '显示菜单搜索') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.headerSetting.showSearch" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.showNotice', '显示通知公告') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.headerSetting.showNotice" />
              </div>
            </div>
            <div v-if="I18N_ENABLED" class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.showLocale', '显示语言切换') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.headerSetting.showLocale" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.showUserInfo', '显示用户信息') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.headerSetting.showUserInfo" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.showCrumbs', '显示面包屑导航') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch
                  v-model="settingStore.crumbsSetting.show"
                  :disabled="isHorizontalHeader"
                />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.showCrumbsIcon', '面包屑显示图标') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch
                  v-model="settingStore.crumbsSetting.showIcon"
                  :disabled="isHorizontalHeader || !settingStore.crumbsSetting.show"
                />
              </div>
            </div>
            <div v-if="isHorizontalHeader" class="drawer-setting-item" style="padding-top: 0">
              <span class="drawer-setting-muted" style="font-size: 12px">
                {{ t('layout.crumbsDisabledTip', '当前为顶部菜单布局，面包屑不展示') }}
              </span>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.showTabs', '显示多页签') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.multiTabsSetting.show" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.tabsStyle', '页签风格') }}</div>
              <div class="drawer-setting-item-select">
                <el-select v-model="settingStore.multiTabsSetting.style" :disabled="!settingStore.multiTabsSetting.show" size="small">
                  <el-option
                    v-for="__opt in tabsStyleOptions"
                    :key="String(__opt.value)"
                    :label="__opt.label"
                    :value="__opt.value"
                  />
                </el-select>
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.tabsContextMenu', '页签右键菜单') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch
                  v-model="settingStore.multiTabsSetting.showContextMenu"
                  :disabled="!settingStore.multiTabsSetting.show"
                />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.tabsPersist', '页签持久化') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch
                  v-model="settingStore.multiTabsSetting.persist"
                  :disabled="!settingStore.multiTabsSetting.show"
                />
              </div>
            </div>
          </el-tab-pane>

          <!-- 体验 -->
          <el-tab-pane :label="t('layout.tabExperience', '体验')" name="experience">
            <div v-if="I18N_ENABLED" class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.uiLanguage', '界面语言') }}</div>
              <div class="drawer-setting-item-select">
                <el-select
                  :model-value="settingStore.locale"
                  size="small"
                  @update:model-value="(v: 'zh-CN' | 'en-US') => settingStore.setLocale(v)"
                >
                  <el-option
                    v-for="__opt in localeOptions"
                    :key="String(__opt.value)"
                    :label="__opt.label"
                    :value="__opt.value"
                  />
                </el-select>
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.enableAnimate', '启用动画') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.isPageAnimate" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.animateType', '动画类型') }}</div>
              <div class="drawer-setting-item-select">
                <el-select v-model="settingStore.pageAnimateType" :disabled="!settingStore.isPageAnimate" size="small">
                  <el-option
                    v-for="__opt in animateOptions"
                    :key="String(__opt.value)"
                    :label="__opt.label"
                    :value="__opt.value"
                  />
                </el-select>
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">
                {{ t('layout.respectReducedMotion', '遵循系统减少动效') }}
              </div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.respectReducedMotion" />
              </div>
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.watermark', '开启水印') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.watermark.show" />
              </div>
            </div>
            <div class="drawer-setting-item drawer-setting-item-column">
              <div class="drawer-setting-item-title">{{ t('layout.watermarkText', '水印文案') }}</div>
              <el-input
                v-model="settingStore.watermark.text"
                :placeholder="t('layout.watermarkPlaceholder', '留空则使用用户名')"
                size="small"
                :disabled="!settingStore.watermark.show"
                clearable
              />
            </div>
            <div class="drawer-setting-item">
              <div class="drawer-setting-item-title">{{ t('layout.lockScreen', '开启锁屏') }}</div>
              <div class="drawer-setting-item-action">
                <el-switch v-model="settingStore.lockScreen.enabled" />
              </div>
            </div>
            <div class="drawer-setting-item drawer-setting-item-column">
              <div class="drawer-setting-item-title">
                {{ t('layout.lockTimeout', '锁屏超时') }}
                <span class="drawer-setting-muted" style="margin-left: 8px">
                  {{ t('layout.minutes', '{n} 分钟', { n: settingStore.lockScreen.timeout }) }}
                </span>
              </div>
              <el-slider
                v-model="settingStore.lockScreen.timeout"
                :min="1"
                :max="120"
                :step="1"
                :disabled="!settingStore.lockScreen.enabled"
              />
            </div>
          </el-tab-pane>
        </el-tabs>

        <div class="drawer-setting-item">
          <el-alert type="warning" :show-icon="false">
            {{ t('layout.previewTip', '该面板用于实时预览布局与主题；完整默认值见 projectSetting.ts') }}
          </el-alert>
        </div>

      <div class="drawer-setting-item drawer-setting-actions">
        <el-button style="width: 100%" plain type="info" @click="handleExport">
          {{ t('layout.exportConfig', '导出配置') }}
        </el-button>
        <el-button style="width: 100%" plain type="info" @click="importInputRef?.click()">
          {{ t('layout.importConfig', '导入配置') }}
        </el-button>
        <input
          ref="importInputRef"
          type="file"
          accept="application/json,.json"
          class="import-input"
          @change="handleImportFile"
        >
        <el-button style="width: 100%" plain type="warning" @click="handleReset">
          {{ t('layout.resetConfig', '恢复默认配置') }}
        </el-button>
        <el-button style="width: 100%" plain type="danger" @click="handleClearCache">
          {{ t('layout.clearCache', '清除缓存并刷新') }}
        </el-button>
      </div>
    </div>
  </el-drawer>
</template>

<script lang="ts" setup>
  import { computed, reactive, ref, watch } from 'vue';
  import { local } from 'ux-web-storage';
  import { useDialog } from '@/hooks/useDialog';
  import { useMessage } from '@/hooks/useMessage';
  import { useLocaleOptions, useT } from '@/hooks/useT';
  import { I18N_ENABLED } from '@/i18n/config';
  import { animates as animateSettingList } from '@/settings/animateSetting';
  import designSetting from '@/settings/designSetting';
  import type { LayoutPreset, NavTheme } from '@/settings/projectSetting';
  import { CONTENT_MAX_WIDTH } from '@/settings/projectSetting';
  import type { ThemeOverrides } from '@/types/theme';
  import { normalizeHexColor } from '@/utils/layout';
  import { ELEMENT_THEME_EDITOR_KEY } from '@/utils/theme';
  import { clearProjectSettingPersistCache } from '@/store/projectSetting';
  import { clearDesignSettingPersistCache } from '@/store/designSetting';
  import { CheckOutlined } from '@vicons/antd';
  import { Moon, SunnySharp } from '@vicons/ionicons5';

  type SemanticColorKey = 'successColor' | 'warningColor' | 'dangerColor' | 'infoColor';

  const SEMANTIC_DEFAULTS: Record<SemanticColorKey, string> = {
    successColor: '#67c23a',
    warningColor: '#e6a23c',
    dangerColor: '#f56c6c',
    infoColor: '#909399',
  };

  const settingStore = useProjectSettingStore();
  const designStore = useDesignSettingStore();
  const dialog = useDialog();
  const message = useMessage();
  const importInputRef = ref<HTMLInputElement | null>(null);
  const { t } = useT();
  const localeOptions = useLocaleOptions();
  const activeTab = ref('theme');
  /** 与 Header v-model 对齐（modelValue） */
  const isDrawer = defineModel<boolean>({ default: false });

  const themeOverrideForm = reactive({ ...SEMANTIC_DEFAULTS });

  const semanticColorFields = computed(() => [
    { key: 'successColor' as const, label: t('layout.themeSuccess', '成功色') },
    { key: 'warningColor' as const, label: t('layout.themeWarning', '警告色') },
    { key: 'dangerColor' as const, label: t('layout.themeDanger', '危险色') },
    { key: 'infoColor' as const, label: t('layout.themeInfo', '信息色') },
  ]);

  const headerBgColor = computed(() => normalizeHexColor(settingStore.headerSetting.bgColor));
  const tabsBgColor = computed(() => normalizeHexColor(settingStore.multiTabsSetting.bgColor));
  const modalHeaderBgColor = computed(() =>
    normalizeHexColor(settingStore.modalSetting.headerBgColor),
  );
  const appThemeColor = computed(() =>
    normalizeHexColor(designStore.appTheme, designSetting.appTheme),
  );

  const isHorizontalHeader = computed(
    () =>
      settingStore.navMode === 'horizontal' ||
      (settingStore.navMode === 'horizontal-mix' && settingStore.menuSetting.mixMenu),
  );

  const triggerOptions = computed(() => [
    { label: t('layout.triggerClick', '点击折叠'), value: 'click' },
    { label: t('layout.triggerHover', '悬停展开'), value: 'hover' },
  ]);

  const tabsStyleOptions = computed(() => [
    { label: t('layout.tabsStyleCard', '卡片'), value: 'card' },
    { label: t('layout.tabsStyleSimple', '极简'), value: 'simple' },
    { label: t('layout.tabsStyleDot', '圆点'), value: 'dot' },
  ]);

  const animateOptions = computed(() =>
    animateSettingList.map(item => ({
      value: item.value,
      label: t(item.i18nKey, item.label),
    })),
  );

  function syncThemeOverridesFromStore() {
    const common = (designStore.themeEditorOverrides?.common ?? {}) as Record<
      string,
      string | undefined
    >;
    for (const key of Object.keys(SEMANTIC_DEFAULTS) as SemanticColorKey[]) {
      themeOverrideForm[key] = normalizeHexColor(common[key], SEMANTIC_DEFAULTS[key]);
    }
  }

  /** 去掉旧浮层可能留下的主色/圆角覆盖，主色与圆角改由 designStore 控制 */
  function stripLegacyPrimaryOverrides() {
    const prevCommon = (designStore.themeEditorOverrides?.common ?? {}) as Record<
      string,
      unknown
    >;
    if (
      !('primaryColor' in prevCommon)
      && !('primaryColorHover' in prevCommon)
      && !('primaryColorPressed' in prevCommon)
      && !('borderRadius' in prevCommon)
    ) {
      return;
    }
    const {
      primaryColor: _primaryColor,
      primaryColorHover: _primaryColorHover,
      primaryColorPressed: _primaryColorPressed,
      borderRadius: _borderRadius,
      ...restCommon
    } = prevCommon;
    const next: ThemeOverrides = {
      ...designStore.themeEditorOverrides,
      common: restCommon,
    };
    designStore.setThemeEditorOverrides(next);
  }

  function persistThemeOverrides() {
    const prevCommon = (designStore.themeEditorOverrides?.common ?? {}) as Record<
      string,
      unknown
    >;
    const {
      primaryColor: _primaryColor,
      primaryColorHover: _primaryColorHover,
      primaryColorPressed: _primaryColorPressed,
      borderRadius: _borderRadius,
      ...restCommon
    } = prevCommon;
    const next: ThemeOverrides = {
      ...designStore.themeEditorOverrides,
      common: {
        ...restCommon,
        successColor: themeOverrideForm.successColor,
        warningColor: themeOverrideForm.warningColor,
        dangerColor: themeOverrideForm.dangerColor,
        infoColor: themeOverrideForm.infoColor,
      },
    };
    designStore.setThemeEditorOverrides(next);
  }

  function onSemanticColorChange(key: SemanticColorKey, value: string | null) {
    themeOverrideForm[key] = normalizeHexColor(value, SEMANTIC_DEFAULTS[key]);
    persistThemeOverrides();
  }

  function resetThemeOverrides() {
    Object.assign(themeOverrideForm, SEMANTIC_DEFAULTS);
    designStore.clearThemeEditorOverrides();
  }

  watch(
    () => designStore.themeEditorEpoch,
    () => syncThemeOverridesFromStore(),
    { immediate: true },
  );

  function applyPreset(preset: LayoutPreset) {
    settingStore.applyPreset(preset);
    if (preset === 'minimal') {
      if (designStore.darkTheme)
        designStore.setDarkTheme(false);
    } else {
      settingStore.syncNavThemeForDark(designStore.darkTheme);
    }
  }

  function togDarkTheme(val: boolean) {
    if (!designStore.followSystem)
      designStore.setDarkTheme(val);
  }

  function togTheme(color: string | null) {
    designStore.setAppTheme(normalizeHexColor(color, designSetting.appTheme));
    stripLegacyPrimaryOverrides();
  }

  function togNavTheme(theme: NavTheme) {
    if (!designStore.darkTheme)
      settingStore.setNavTheme(theme);
  }

  function handleExport() {
    const payload = {
      project: settingStore.exportSetting(),
      design: designStore.exportSetting(),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `project-setting-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    message.success(t('layout.exportSuccess', '配置已导出'));
  }

  function handleImportFile(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file)
      return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        const project = data.project;
        const design = data.design;
        if (project && typeof project === 'object') {
          settingStore.importSetting(project);
        } else if (!design && data && typeof data === 'object') {
          // 兼容仅导出 project 字段的旧文件
          settingStore.importSetting(data);
        }
        if (design && typeof design === 'object')
          designStore.importSetting(design);
        settingStore.syncNavThemeForDark(designStore.darkTheme);
        syncThemeOverridesFromStore();
        message.success(t('layout.importSuccess', '配置已导入'));
      } catch {
        message.error(t('layout.importFailed', '配置文件解析失败'));
      } finally {
        input.value = '';
      }
    };
    reader.readAsText(file);
  }

  function handleReset() {
    dialog.warning({
      title: t('layout.resetTitle', '恢复默认配置'),
      content: t('layout.resetContent', '将重置布局、主题等项目配置为默认值，是否继续？'),
      positiveText: t('common.confirm', '确定'),
      negativeText: t('common.cancel', '取消'),
      onPositiveClick: () => {
        settingStore.resetSetting();
        designStore.resetSetting();
        settingStore.syncNavThemeForDark(designStore.darkTheme);
        syncThemeOverridesFromStore();
        message.success(t('layout.resetSuccess', '已恢复默认配置'));
      },
    });
  }

  function handleClearCache() {
    dialog.error({
      title: t('layout.clearCacheTitle', '清除缓存'),
      content: t('layout.clearCacheContent', '将清除本地配置缓存并刷新页面，是否继续？'),
      positiveText: t('common.confirm', '确定'),
      negativeText: t('common.cancel', '取消'),
      onPositiveClick: () => {
        try {
          clearProjectSettingPersistCache();
          clearDesignSettingPersistCache();
          delete local.__project_setting__;
          delete local.__design_setting__;
          delete local[ELEMENT_THEME_EDITOR_KEY];
        } catch {}
        location.reload();
      },
    });
  }
</script>

<style lang="scss" scoped>
  .drawer {
    :deep(.el-divider--horizontal) {
      margin: 10px 0;
    }

    .drawer-tabs {
      margin-top: 4px;
    }

    .preset-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 8px;
    }

    &-setting-item {
      display: flex;
      align-items: center;
      padding: 12px 0;
      flex-wrap: wrap;

      &-column {
        flex-direction: column;
        align-items: stretch;
        gap: 8px;

        .drawer-setting-item-title {
          flex: none;
        }
      }

      &-style {
        display: inline-block;
        position: relative;
        margin-right: 16px;
        cursor: pointer;
        text-align: center;

        img {
          width: 56px;
          height: 48px;
          border-radius: 4px;
          border: 2px solid transparent;
          transition: border-color 0.2s;

          &:hover {
            border-color: var(--n-primary-color, #2d8cf0);
          }
        }

        &.is-active img {
          border-color: var(--n-primary-color, #2d8cf0);
        }

        :deep(.el-badge) {
          position: absolute;
          bottom: -6px;
          left: 50%;
          transform: translateX(-50%);
        }
      }

      &-title {
        flex: 1 1 auto;
        min-width: 0;
        font-size: 14px;
      }

      &-action {
        flex: 0 0 auto;
      }

      &-select {
        flex: 0 0 120px;
      }

      .color-mode-action {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 6px;
      }

      .color-field__value {
        cursor: pointer;
        font-size: 13px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        white-space: nowrap;
        user-select: none;
      }

      .theme-item {
        width: 20px;
        min-width: 20px;
        height: 20px;
        cursor: pointer;
        border: 1px solid #eee;
        border-radius: 2px;
        margin: 0 5px 5px 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;

        :deep(.el-icon) {
          color: #fff;
        }

        &-active {
          border-color: var(--n-primary-color, #2d8cf0);
          box-shadow: 0 0 0 1px var(--n-primary-color, #2d8cf0);
        }
      }

      &.is-disabled {
        opacity: 0.45;
        pointer-events: none;
      }
    }

    &-setting-actions {
      flex-direction: column;
      gap: 10px;
      padding-top: 4px;
    }

    .drawer-setting-tip {
      display: block;
      margin: -4px 0 8px;
      font-size: 12px;
      line-height: 1.5;
      color: var(--el-text-color-secondary, #909399);
    }

    .drawer-setting-muted {
      color: var(--el-text-color-secondary, #909399);
    }

    .import-input {
      display: none;
    }

    .align-items-top {
      align-items: flex-start;
      padding: 2px 0;
    }

    .justify-center {
      justify-content: center;
    }

    .dark-switch :deep(.el-switch.is-checked .el-switch__core) {
      background-color: #000e1c;
      border-color: #000e1c;
    }
  }
</style>
