import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
const id=(prefix)=>`${prefix}-${Math.random().toString(36).slice(2,7).toUpperCase()}`
const initial=()=>({
 trip:{name:'Мой поход',startDate:'',daysCount:1,description:'',route:'',budgetLimit:0},
 products:[], equipment:[], medicalKit:[], recipes:[], people:[], days:[{id:id('DAY'),date:'',title:'День 1',description:'',distance:'',dayOff:false,radial:false,meals:[
  {id:id('MEAL'),type:'breakfast',title:'Завтрак',timeFrom:'07:00',timeTo:'08:00',comment:'',recipeId:null,items:[]},
  {id:id('MEAL'),type:'snack',title:'Перекус 1',timeFrom:'11:00',timeTo:'11:30',comment:'',recipeId:null,items:[]},
  {id:id('MEAL'),type:'lunch',title:'Обед',timeFrom:'13:00',timeTo:'14:00',comment:'',recipeId:null,items:[]},
  {id:id('MEAL'),type:'snack',title:'Перекус 2',timeFrom:'16:00',timeTo:'16:30',comment:'',recipeId:null,items:[]},
  {id:id('MEAL'),type:'dinner',title:'Ужин',timeFrom:'19:00',timeTo:'20:00',comment:'',recipeId:null,items:[]}
 ]}],
 dictionaries:{products:[],equipment:[],recipes:[]},catalogFavorites:[]
})
export const useTripStore=defineStore('trip',{
 state:()=>({data:initial(),activeDay:0,loaded:false}),
 getters:{
  totalProductsWeight:s=>s.data.products.reduce((a,p)=>a+(Number(p.weight)||0)*(Number(p.quantity)||1),0),
  totalEquipmentWeight:s=>s.data.equipment.reduce((a,p)=>a+(Number(p.weight)||0)*(Number(p.quantity)||1),0),
  availableCount:s=>s.data.products.filter(p=>p.available).length,
  productsCost:s=>s.data.products.reduce((sum,p)=>sum+(p.price==null?0:Number(p.price)||0)*(Number(p.quantity)||1),0),
  equipmentCost:s=>s.data.equipment.reduce((sum,e)=>sum+(e.price==null?0:Number(e.price)||0)*(Number(e.quantity)||1),0),
  missingProductsCost:s=>s.data.products.filter(p=>!p.available).reduce((sum,p)=>sum+(p.price==null?0:Number(p.price)||0)*(Number(p.quantity)||1),0),
  totalKnownCost:s=>s.data.products.reduce((sum,p)=>sum+(p.price==null?0:Number(p.price)||0)*(Number(p.quantity)||1),0)+s.data.equipment.reduce((sum,e)=>sum+(e.price==null?0:Number(e.price)||0)*(Number(e.quantity)||1),0),
  peopleWeights:s=>s.data.people.map(person=>({person,weight:s.data.days.reduce((sum,d)=>sum+d.meals.reduce((ms,m)=>ms+m.items.filter(i=>i.personId===person.id).reduce((is,i)=>is+(Number(i.weight)||0)*(Number(i.quantity)||1),0),0),0)+s.data.equipment.filter(e=>e.personId===person.id).reduce((sum,e)=>sum+(Number(e.weight)||0)*(Number(e.quantity)||1),0)}))
 },
 actions:{
  async load(){if(window.trekplan){this.data=await window.trekplan.read('trip-data',initial())}const defaults=initial();this.data={...defaults,...(this.data||{}),trip:{...defaults.trip,...(this.data?.trip||{})},medicalKit:this.data?.medicalKit||[],days:(this.data?.days||defaults.days).map(d=>({...d,dayOff:!!d.dayOff,radial:!!d.radial,meals:d.meals||[]})),people:(this.data?.people||[]).map(p=>({...p,email:p.email||''})),dictionaries:{...defaults.dictionaries,...(this.data?.dictionaries||{})}};this.loaded=true},
  async save(){if(window.trekplan) await window.trekplan.write('trip-data',this.data)},
  addProduct(p){const product={id:id('PR'),name:p.name,weight:Number(p.weight)||0,quantity:Number(p.quantity)||1,category:p.category||'Продукты',available:!!p.available,price:p.price==null||p.price===''?null:Number(p.price)||0,notes:p.notes||'',nutritionPer100g:p.nutritionPer100g||null,waterRequiredMlPer100g:p.waterRequiredMlPer100g||0,requiresCooking:!!p.requiresCooking,catalogId:p.catalogId||null,tags:p.tags||[]};this.data.products.push(product);this.save();return product},
  removeProduct(pid){this.data.products=this.data.products.filter(p=>p.id!==pid);this.save()},
  addRecipe(r){const recipe={id:id('RC'),name:r.name,category:r.category||'Второе блюдо',servings:Number(r.servings)||1,cookingTime:Number(r.cookingTime)||0,ingredients:r.ingredients||[],steps:r.steps||[],notes:r.notes||'',estimatedKcalPerServing:Number(r.estimatedKcalPerServing)||null,waterRequiredMl:Number(r.waterRequiredMl)||0,tags:r.tags||[]};this.data.recipes.push(recipe);this.save();return recipe},
  addPerson(p){if(p.id){const existing=this.data.people.find(x=>x.id===p.id);if(existing)Object.assign(existing,p)}else this.data.people.push({id:id('P'),name:p.name,role:p.role||'',age:p.age||'',info:p.info||'',diet:p.diet||'',email:p.email||''});this.save()},
  addDay(){const n=this.data.days.length+1;this.data.days.push({id:id('DAY'),date:'',title:`День ${n}`,description:'',distance:'',dayOff:false,radial:false,meals:[]});this.activeDay=this.data.days.length-1;this.save()},
  addMeal(day){day.meals.push({id:id('MEAL'),type:'snack',title:`Перекус ${day.meals.filter(m=>m.type==='snack').length+1}`,timeFrom:'',timeTo:'',comment:'',recipeId:null,items:[]});this.save()},
  addItem(meal,item){meal.items.push({id:id('ITEM'),productId:item.productId||null,name:item.name,weight:Number(item.weight)||0,quantity:Number(item.quantity)||1,personId:item.personId||null,category:item.category||'Продукт',nutritionPer100g:item.nutritionPer100g||null});this.save()},
  deleteMeal(day,mealId){day.meals=day.meals.filter(m=>m.id!==mealId);this.save()},
  deleteDay(dayId){if(this.data.days.length>1){this.data.days=this.data.days.filter(d=>d.id!==dayId);this.activeDay=Math.max(0,Math.min(this.activeDay,this.data.days.length-1));this.save()}},
  deletePerson(id){this.data.people=this.data.people.filter(p=>p.id!==id);this.save()},
  deleteRecipe(id){this.data.recipes=this.data.recipes.filter(r=>r.id!==id);this.save()},
  addMedicalItem(item){const row={id:item.id||id('MED'),name:item.name,category:item.category||'Медицинские товары',unit:item.unit||'шт.',quantity:Number(item.quantity)||1,available:!!item.available,price:item.price==null||item.price===''?null:Number(item.price)||0,notes:item.notes||'',personId:item.personId||null};this.data.medicalKit.push(row);this.save();return row},
  deleteMedicalItem(id){this.data.medicalKit=this.data.medicalKit.filter(x=>x.id!==id);this.save()}
 }
})