import { createApp } from 'vue'
import DetailsApp from './DetailsApp.vue'
import { scrollRevealDirective } from './directives/scrollReveal'
import './style.css'

const app = createApp(DetailsApp)
app.directive('scroll-reveal', scrollRevealDirective)
app.mount('#details-app')
