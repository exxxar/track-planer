import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import './style.css'
const app=createApp(App)
app.config.errorHandler=(error,instance,info)=>{console.error(error);window.trekplan?.log?.('ERROR','Vue component error',`${error?.stack||error}; ${info}`)}
app.config.warnHandler=(msg,instance,trace)=>{console.warn(msg);window.trekplan?.log?.('WARN','Vue warning',`${msg}; ${trace}`)}
app.use(createPinia()).mount('#app')
