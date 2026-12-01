import pkg from './package.json'
import { loadEnv } from 'vite'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig(({ mode }) => { const env=loadEnv(mode,process.cwd(),''); return { plugins:[vue()], base:'./', define:{ __APP_VERSION__:JSON.stringify(pkg.version), __UPDATE_MANIFEST_URL__:JSON.stringify(env.VITE_UPDATE_MANIFEST_URL||'') }, server:{host:'127.0.0.1',port:5173,strictPort:true} } })