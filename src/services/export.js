import ExcelJS from 'exceljs'
import { Document, Packer, Paragraph, HeadingLevel, Table, TableRow, TableCell } from 'docx'
export async function exportExcel(data){
 const wb=new ExcelJS.Workbook();wb.creator='TrekPlan AI'
 const p=wb.addWorksheet('Продукты');p.addRow(['ID','Название','Категория','Вес, г','Кол-во','Наличие']);data.products.forEach(x=>p.addRow([x.id,x.name,x.category,x.weight,x.quantity,x.available?'Да':'Нет']))
 const e=wb.addWorksheet('Снаряжение');e.addRow(['ID','Название','Категория','Вес, г','Кол-во','Кто несёт']);data.equipment.forEach(x=>e.addRow([x.id,x.name,x.category,x.weight,x.quantity,x.personId||'']))
 const people=wb.addWorksheet('Участники');people.addRow(['ФИО','Роль','Возраст','Информация']);data.people.forEach(x=>people.addRow([x.name,x.role,x.age,x.info]))
 const med=wb.addWorksheet('Аптечка');med.addRow(['ID','Название','Категория','Количество','Единица','Цена','Наличие','Примечания']);(data.medicalKit||[]).forEach(x=>med.addRow([x.id,x.name,x.category,x.quantity,x.unit,x.price??'',x.available?'Да':'Нет',x.notes||'']));
 const shopping=wb.addWorksheet('Закупки');shopping.addRow(['Продукт','Категория','Необходимый вес, г','В наличии']);const aggregated=new Map();data.days.forEach(d=>d.meals.forEach(m=>m.items.forEach(i=>{const key=(i.name||'').trim().toLowerCase();if(!key)return;const x=aggregated.get(key)||{name:i.name,category:i.category||'Продукты',weight:0};x.weight+=(Number(i.weight)||0)*(Number(i.quantity)||1);aggregated.set(key,x)})));aggregated.forEach(x=>{const p=data.products.find(p=>p.name.trim().toLowerCase()===x.name.trim().toLowerCase());shopping.addRow([x.name,x.category,x.weight,p?.available?'Да':'Нет'])});shopping.addRow([]);shopping.addRow(['МЕДИЦИНСКИЕ ТОВАРЫ','','','']);(data.medicalKit||[]).filter(x=>!x.available).forEach(x=>shopping.addRow([x.name,x.category,`${x.quantity||1} ${x.unit||'шт.'}`,x.available?'Да':'Нет']))
 const plan=wb.addWorksheet('План');plan.addRow(['День','Дата','Приём пищи','Время','Рецепт','Продукт/снаряжение','Вес','Несёт']);data.days.forEach(d=>d.meals.forEach(m=>m.items.forEach(i=>plan.addRow([d.title,d.date,m.title,`${m.timeFrom||''}-${m.timeTo||''}`,data.recipes.find(r=>r.id===m.recipeId)?.name||'',i.name,i.weight*i.quantity,data.people.find(p=>p.id===i.personId)?.name||'']))))
 const backup=wb.addWorksheet('TrekPlan Backup');backup.state='veryHidden';const backupText=JSON.stringify({format:'TrekPlan AI workbook backup',version:1,trip:data});for(let i=0;i<backupText.length;i+=30000)backup.getCell(i/30000+1,1).value=backupText.slice(i,i+30000);
 for(const ws of wb.worksheets){ws.columns.forEach(c=>c.width=22);ws.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};ws.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF244C39'}};ws.views=[{state:'frozen',ySplit:1}]}
 const buf=await wb.xlsx.writeBuffer();downloadBlob(new Blob([buf]),'trekplan.xlsx')
}
export async function exportDocx(data){const children=[new Paragraph({text:data.trip.name||'План похода',heading:HeadingLevel.TITLE}),new Paragraph(`Даты: ${data.trip.startDate||'не указаны'} | Дней: ${data.days.length}`),new Paragraph({text:'Участники',heading:HeadingLevel.HEADING_1}),...data.people.map(p=>new Paragraph(`${p.name} — ${p.role||'участник'}${p.age?`, ${p.age} лет`:''}`)),new Paragraph({text:'План по дням',heading:HeadingLevel.HEADING_1})];for(const d of data.days){children.push(new Paragraph({text:`${d.title} ${d.date||''}`,heading:HeadingLevel.HEADING_2}));if(d.description)children.push(new Paragraph(d.description));for(const m of d.meals){children.push(new Paragraph({text:`${m.title} ${m.timeFrom||''}-${m.timeTo||''}`,heading:HeadingLevel.HEADING_3}));const r=data.recipes.find(x=>x.id===m.recipeId);if(r)children.push(new Paragraph(`Рецепт: ${r.name}`));m.items.forEach(i=>children.push(new Paragraph(`• ${i.name}: ${i.weight} г × ${i.quantity||1} — ${data.people.find(p=>p.id===i.personId)?.name||'не назначено'}`)))}}const doc=new Document({sections:[{children}]});const blob=await Packer.toBlob(doc);downloadBlob(blob,'trekplan.docx')}
export async function exportJSON(data){
 const payload={
  format:'TrekPlan AI export',
  version:1,
  exportedAt:new Date().toISOString(),
  trip:data
 }
 const content=JSON.stringify(payload,null,2)+'\n'
 const safeName=(data.trip?.name||'trekplan').replace(/[\\/:*?"<>|]+/g,'_').trim()||'trekplan'
 const filename=`${safeName}.json`
 if(window.trekplan?.exportFile){
  return await window.trekplan.exportFile(filename,content)
 }
 downloadBlob(new Blob([content],{type:'application/json;charset=utf-8'}),filename)
}

function downloadBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href)}

export async function exportPeopleProductsExcel(data){
 const wb=new ExcelJS.Workbook();wb.creator='TrekPlan AI';
 const summary=wb.addWorksheet('Сводка по участникам');summary.addRow(['Участник','Позиций','Общий вес, г']);
 const detail=wb.addWorksheet('Распределение продуктов');detail.addRow(['Участник','День','Приём пищи','Продукт','Количество','Вес единицы, г','Общий вес, г']);
 data.people.forEach(person=>{let count=0,total=0;data.days.forEach((day,di)=>day.meals.forEach(meal=>meal.items.forEach(item=>{if(item.personId!==person.id)return;count++;const weight=(Number(item.weight)||0)*(Number(item.quantity)||1);total+=weight;detail.addRow([person.name,day.title||`День ${di+1}`,meal.title,item.name,item.quantity||1,item.weight||0,weight])})));summary.addRow([person.name,count,total])});
 [summary,detail].forEach(ws=>{ws.columns.forEach(c=>c.width=24);ws.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};ws.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF244C39'}};ws.views=[{state:'frozen',ySplit:1}]});
 const buf=await wb.xlsx.writeBuffer();downloadBlob(new Blob([buf]),'trekplan-products-by-participants.xlsx')
}
export async function exportSinglePersonProductsExcel(data,person){
 const wb=new ExcelJS.Workbook();wb.creator='TrekPlan AI';const ws=wb.addWorksheet('Продукты участника');ws.addRow(['Участник',person.name]);ws.addRow(['Роль',person.role||'Участник']);ws.addRow(['Общий вес, г',0]);ws.addRow([]);ws.addRow(['День','Приём пищи','Продукт','Количество','Вес единицы, г','Общий вес, г']);let total=0;
 data.days.forEach((day,di)=>day.meals.forEach(meal=>meal.items.forEach(item=>{if(item.personId!==person.id)return;const w=(Number(item.weight)||0)*(Number(item.quantity)||1);total+=w;ws.addRow([day.title||`День ${di+1}`,meal.title,item.name,item.quantity||1,item.weight||0,w])})));ws.getCell('B3').value=total;ws.columns.forEach(c=>c.width=24);ws.getRow(5).font={bold:true,color:{argb:'FFFFFFFF'}};ws.getRow(5).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF244C39'}};ws.views=[{state:'frozen',ySplit:5}];const buf=await wb.xlsx.writeBuffer();const safe=(person.name||'participant').replace(/[\\/:*?"<>|]+/g,'_');downloadBlob(new Blob([buf]),`products-${safe}.xlsx`)
}
