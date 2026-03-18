import { createApp } from 'vue'
import App from './App.vue'
import { scrollRevealDirective } from './directives/scrollReveal'
import './style.css'

const app = createApp(App)
app.directive('scroll-reveal', scrollRevealDirective)
app.mount('#app')
