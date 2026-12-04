import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import HomeBanner from './HomeBanner.vue'
import HomeFooter from './HomeFooter.vue'
import './style.css'

export default {
  ...DefaultTheme,
  Layout() {
    const { frontmatter } = useData()
    return h(DefaultTheme.Layout, null, {
      'home-hero-before': () => frontmatter.value.homeBanner ? h(HomeBanner) : null,
      'layout-bottom': () => frontmatter.value.homeFooter ? h(HomeFooter) : null
    })
  }
}
