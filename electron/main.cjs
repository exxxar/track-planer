const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron')
const path = require('path')
const fs = require('fs')
const https = require('https')
const http = require('http')
const nodemailer = require('nodemailer')
const dataRoot = path.join(app.getPath('userData'), 'data')
const logFile = path.join(dataRoot, 'debug-log.txt')
function ensure(){ fs.mkdirSync(dataRoot,{recursive:true}) }
function safeName(name){ return String(name||'data').replace(/[^a-zA-Z0-9_\-]/g,'_') }
function readJSON(name, fallback){ ensure(); const p=path.join(dataRoot,safeName(name)+'.json'); try{return JSON.parse(fs.readFileSync(p,'utf8'))}catch(e){if(fs.existsSync(p))appendLog('WARN','Data JSON read/parse failed',`${name}: ${e.message}`);return fallback} }
function writeJSON(name,data){ ensure(); const p=path.join(dataRoot,safeName(name)+'.json'); try{fs.writeFileSync(p,JSON.stringify(data,null,2),'utf8');return true}catch(e){appendLog('ERROR','Data write failed',`${name}: ${e.message}`);throw e} }
function appendLog(level,message,details=''){ensure();const line=`[${new Date().toISOString()}] [${level}] ${message}${details?` | ${details}`:''}\n`;fs.appendFileSync(logFile,line,'utf8')}
function fetchJSON(url){return new Promise((resolve,reject)=>{const lib=url.startsWith('https:')?https:http;lib.get(url,res=>{if(res.statusCode<200||res.statusCode>=300){reject(new Error(`HTTP ${res.statusCode}`));res.resume();return}let body='';res.setEncoding('utf8');res.on('data',c=>body+=c);res.on('end',()=>{try{resolve(JSON.parse(body))}catch(e){reject(e)}})}).on('error',reject)})}
function downloadFile(url){return new Promise((resolve,reject)=>{const target=path.join(app.getPath('downloads'),path.basename(new URL(url).pathname)||'TrekPlan-update');const lib=url.startsWith('https:')?https:http;const request=lib.get(url,res=>{if(res.statusCode>=300&&res.statusCode<400&&res.headers.location){downloadFile(new URL(res.headers.location,url).toString()).then(resolve,reject);return}if(res.statusCode<200||res.statusCode>=300){reject(new Error(`HTTP ${res.statusCode}`));res.resume();return}const out=fs.createWriteStream(target);res.pipe(out);out.on('finish',()=>out.close(()=>resolve(target)));out.on('error',reject)});request.on('error',reject)})}
function createWindow(){const win=new BrowserWindow({width:1440,height:940,minWidth:1080,minHeight:720,backgroundColor:'#101914',title:'TrekPlan AI',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false}});if(process.env.VITE_DEV_SERVER_URL)win.loadURL(process.env.VITE_DEV_SERVER_URL);else win.loadFile(path.join(__dirname,'../dist/index.html'))}
app.whenReady().then(()=>{
 ipcMain.handle('data:read',(_,name,fallback)=>readJSON(name,fallback));ipcMain.handle('data:write',(_,name,data)=>writeJSON(name,data));
 ipcMain.handle('data:export',async(_,filename,content)=>{try{const {filePath}=await dialog.showSaveDialog({defaultPath:filename});if(!filePath)return false;fs.writeFileSync(filePath,content);return true}catch(e){appendLog('ERROR','Export failed',e.message);throw e}});
 ipcMain.handle('debug:log',(_,level,message,details)=>appendLog(level,message,details));ipcMain.handle('debug:read',()=>{ensure();return fs.existsSync(logFile)?fs.readFileSync(logFile,'utf8'):''});ipcMain.handle('debug:clear',()=>{ensure();fs.writeFileSync(logFile,'','utf8');return true});
 ipcMain.handle('mail:verify',async(_,smtp)=>{try{const transport=nodemailer.createTransport({host:smtp.host,port:Number(smtp.port)||587,secure:!!smtp.secure,auth:smtp.user?{user:smtp.user,pass:smtp.password}:undefined});await transport.verify();return{ok:true,message:'SMTP-соединение успешно проверено'}}catch(e){appendLog('ERROR','SMTP verify failed',e.message);return{ok:false,message:e.message}}});
 ipcMain.handle('mail:send',async(_,smtp,payload)=>{try{const transport=nodemailer.createTransport({host:smtp.host,port:Number(smtp.port)||587,secure:!!smtp.secure,auth:smtp.user?{user:smtp.user,pass:smtp.password}:undefined});const result=await transport.sendMail({from:smtp.from||smtp.user,to:payload.to,subject:payload.subject,text:payload.text,html:payload.html});appendLog('INFO','Email sent',`${payload.to}; ${result.messageId}`);return{ok:true,messageId:result.messageId}}catch(e){appendLog('ERROR','Email send failed',`${payload.to}; ${e.message}`);return{ok:false,error:e.message}}});
 ipcMain.handle('update:check',async(_,manifestUrl,currentVersion)=>{try{if(!manifestUrl)return{ok:false,error:'URL манифеста обновления не задана'};const manifest=await fetchJSON(manifestUrl);return{ok:true,manifest,updateAvailable:!!manifest.version&&manifest.version!==currentVersion,currentVersion}}catch(e){appendLog('ERROR','Update check failed',e.message);return{ok:false,error:e.message}}});
 ipcMain.handle('update:download',async(_,url)=>{try{const file=await downloadFile(url);appendLog('INFO','Update downloaded',file);return{ok:true,path:file}}catch(e){appendLog('ERROR','Update download failed',e.message);return{ok:false,error:e.message}}});ipcMain.handle('update:open',(_,file)=>shell.openPath(file));
 createWindow();app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow()})
});
process.on('uncaughtException',e=>appendLog('FATAL','Main uncaught exception',e.stack||e.message));process.on('unhandledRejection',e=>appendLog('ERROR','Main unhandled rejection',String(e?.stack||e)));
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()})
