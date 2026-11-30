const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const fs = require('fs')
const dataRoot = path.join(app.getPath('userData'), 'data')
function ensure(){ fs.mkdirSync(dataRoot,{recursive:true}) }
function safeName(name){ return String(name||'data').replace(/[^a-zA-Z0-9_\-]/g,'_') }
function readJSON(name, fallback){ ensure(); const p=path.join(dataRoot,safeName(name)+'.json'); try{return JSON.parse(fs.readFileSync(p,'utf8'))}catch{return fallback} }
function writeJSON(name,data){ ensure(); const p=path.join(dataRoot,safeName(name)+'.json'); fs.writeFileSync(p,JSON.stringify(data,null,2),'utf8'); return true }
function createWindow(){
 const win=new BrowserWindow({width:1440,height:940,minWidth:1080,minHeight:720,backgroundColor:'#101914',title:'TrekPlan AI',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false}})
 if(process.env.VITE_DEV_SERVER_URL) win.loadURL(process.env.VITE_DEV_SERVER_URL)
 else win.loadFile(path.join(__dirname,'../dist/index.html'))
}
app.whenReady().then(()=>{ ipcMain.handle('data:read',(_,name,fallback)=>readJSON(name,fallback)); ipcMain.handle('data:write',(_,name,data)=>writeJSON(name,data)); ipcMain.handle('data:export',async(_,filename,content)=>{const {filePath}=await dialog.showSaveDialog({defaultPath:filename}); if(!filePath)return false; fs.writeFileSync(filePath,content); return true}); createWindow(); app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow()})})
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()})