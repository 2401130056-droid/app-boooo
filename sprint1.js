/* Sprint 1: prototipo local. No hay OTP real, cuenta remota ni permisos comerciales. */
const DEMO_DOC_VERSION = '0.1-demo-2026-10-18';
const DEMO_ROLES = {customer:'Cliente',courier:'Repartidor',merchant:'Comerciante'};
let registrationFlow = null, otpInterval = null;
function demoOtpMatches(flow,value,now=Date.now()) {return !!flow && !flow.locked && now<flow.expires && flow.attempts<5 && /^\d{6}$/.test(value) && flow.code===value;}
function newDemoCode() {const n=new Uint32Array(1);crypto.getRandomValues(n);return String(100000+n[0]%900000);}
function issueDemoCode() {
  registrationFlow.code=newDemoCode(); registrationFlow.expires=Date.now()+180000;
  registrationFlow.resendAt=Date.now()+60000;registrationFlow.attempts=0;registrationFlow.locked=false;
  registrationFlow.verified=false;$('otpCode').value='';$('otpError').textContent='';
  $('otpDemoCode').textContent=registrationFlow.code;updateOtpClock();
  clearInterval(otpInterval);otpInterval=setInterval(updateOtpClock,1000);
}
function updateOtpClock(){if(!registrationFlow)return;const secs=Math.max(0,Math.ceil((registrationFlow.resendAt-Date.now())/1000));$('otpResend').disabled=secs>0;$('otpCooldown').textContent=secs?'Puedes generar otro código en '+secs+' s.':'Ya puedes generar otro código de prueba.';if(Date.now()>=registrationFlow.expires)$('otpError').textContent='El código de prueba venció. Genera otro para continuar.';}
function startRegistrationDemo(phone){
  registrationFlow={phone};$('registrationForm').reset();$('regError').textContent='';
  $('otpPhone').textContent='Celular capturado: '+phone;$('userPhone').textContent=phone;
  issueDemoCode();show('otpView');$('otpCode').focus();
}
$('otpCode').oninput=e=>e.target.value=e.target.value.replace(/\D/g,'').slice(0,6);
$('otpForm').onsubmit=e=>{e.preventDefault();const f=registrationFlow,value=$('otpCode').value.trim();if(!f)return;if(!/^\d{6}$/.test(value)){$('otpError').textContent='Escribe los 6 dígitos.';return;}if(f.locked){$('otpError').textContent='Se agotaron los intentos. Espera para generar otro código.';return;}if(Date.now()>=f.expires){$('otpError').textContent='El código venció. Genera otro.';return;}if(!demoOtpMatches(f,value)){f.attempts++;f.locked=f.attempts>=5;$('otpError').textContent=f.locked?'Se agotaron los 5 intentos. Genera otro código cuando termine la espera.':'Código incorrecto. Te quedan '+(5-f.attempts)+' intentos.';return;}f.verified=true;f.demoValidatedAt=new Date().toISOString();clearInterval(otpInterval);show('registrationView');};
$('otpResend').onclick=()=>{if(registrationFlow&&Date.now()>=registrationFlow.resendAt)issueDemoCode();};
$('otpBack').onclick=()=>{clearInterval(otpInterval);registrationFlow=null;show('login');};
$('regBack').onclick=()=>{if(registrationFlow)registrationFlow.verified=false;show('otpView');updateOtpClock();clearInterval(otpInterval);otpInterval=setInterval(updateOtpClock,1000);};
$('registrationForm').onsubmit=e=>{e.preventDefault();if(!registrationFlow?.verified){show('otpView');return;}const choice=$('registrationForm').querySelector('[name=role]:checked');if(!choice||!DEMO_ROLES[choice.value]||!$('regTerms').checked||!$('regPrivacy').checked){$('regError').textContent='Elige un rol y marca las dos casillas para continuar.';return;}registrationFlow.role=choice.value;registrationFlow.consent={termsVersion:DEMO_DOC_VERSION,privacyVersion:DEMO_DOC_VERSION,acceptedAt:new Date().toISOString(),termsAccepted:true,privacyAcknowledged:true};show('registrationAddress');renderRegistrationAddress();};
function renderRegistrationAddress(){
  if(!$('regAddressSummary'))return;const good=addressCovered(addr);$('regFinish').disabled=!good;
  $('regAddressSummary').hidden=!addr;
  if(addr){$('regAddressSummary').textContent=addrLabel(addr)+(addr.ref?' · Referencias: '+addr.ref:'')+(good?' · Dentro de cobertura':' · Debes ajustar el punto a la cobertura');}
  $('regChooseAddress').textContent=addr?'Editar mi dirección':'Agregar dirección';
  $('regAddressError').textContent=addr&&!good?'La dirección actual no tiene cobertura validada.':'';
}
$('regAddressBack').onclick=()=>show('registrationView');
$('regChooseAddress').onclick=()=>{if(addr)editDeliveryAddress(addr.id);else openAddr();};
$('regFinish').onclick=()=>{
  const f=registrationFlow;
  if(!f?.verified||!DEMO_ROLES[f.role]||!f.consent?.termsAccepted||!f.consent?.privacyAcknowledged){show('registrationView');return;}
  if(!addressCovered(addr)){renderRegistrationAddress();return;}
  const record={phone:f.phone,phoneVerification:'demo_only_not_sms',demoValidatedAt:f.demoValidatedAt,role:f.role,consent:f.consent,addressId:addr.id,completedAt:new Date().toISOString()};
  try{localStorage.setItem('bm_registration_demo',JSON.stringify(record));}catch(error){$('regAddressError').textContent='No se pudo guardar el perfil. Revisa el almacenamiento del navegador.';return;}
  $('userRegistrationRole').textContent=DEMO_ROLES[f.role]+' · Perfil de demostración';$('userPhone').textContent=f.phone;show('home');
};
// Roles describe the requested profile; they do not grant server/admin privileges.
try{const saved=JSON.parse(localStorage.getItem('bm_registration_demo'));if(saved&&DEMO_ROLES[saved.role]){$('userRegistrationRole').textContent=DEMO_ROLES[saved.role]+' · Perfil de demostración';}}catch(error){}
// Avoid pretending the alternative login buttons are connected.
document.querySelectorAll('#login .opt').forEach(button=>button.onclick=()=>alert('Este acceso todavía no está conectado. Usa tu celular para probar el flujo de registro local. No se envía ningún SMS.'));

function addressCovered(a){return !!a&&Number.isFinite(Number(a.lat))&&Number.isFinite(Number(a.lng))&&a.lat!==null&&a.lng!==null&&a.lat!==''&&a.lng!==''&&kmBetween({lat:Number(a.lat),lng:Number(a.lng)},{lat:CENTER[0],lng:CENTER[1]})<=RADIO_KM;}
function updateAddressSaveState(){const good=addressCovered(draft);$('asave').disabled=!good||$('acalle').value.trim().length<3;if(draft&&!good){$('acov').className='amsg bad';$('acov').textContent='Fuera de cobertura o sin punto confirmado. Ajusta la ubicación en el mapa.';}}
function editDeliveryAddress(id){const a=addrs.find(x=>x.id===id);if(!a)return;openAddr();editingAddressId=id;gotDraft({...a});$('asave').textContent='Guardar cambios';}
let addressPickerMap=null,addressPickerMarker=null,pickerPoint=null,pickerReturn='home',pickerDraft=null;
function pickerStatus(){const good=addressCovered(pickerPoint);$('pickerConfirm').disabled=!good;$('pickerCoverage').textContent=good?'✓ Punto dentro de cobertura.':'Fuera de cobertura. Elige un punto dentro del círculo naranja.';$('pickerCoverage').style.color=good?'#15753C':'#B42318';}
function setPickerPoint(lat,lng){pickerPoint={lat:Number(lat),lng:Number(lng)};if(addressPickerMarker)addressPickerMarker.setLatLng([lat,lng]);pickerStatus();}
function openAddressPicker(){
  const active=document.querySelector('.view.active');pickerReturn=active?.id||'home';
  pickerDraft={...(draft||{}),calle:$('aform').style.display!=='none'?$('acalle').value.trim():draft?.calle||'',ref:$('aform').style.display!=='none'?$('aref').value.trim():draft?.ref||'',alias:draftAlias};
  pickerPoint=draft&&Number.isFinite(Number(draft.lat))&&Number.isFinite(Number(draft.lng))?{lat:Number(draft.lat),lng:Number(draft.lng)}:null;
  $('asheet').classList.remove('show');show('addressPicker');
  $('pickerCoverage').textContent='Selecciona un punto para validar cobertura.';$('pickerConfirm').disabled=!addressCovered(pickerPoint);
  if(typeof L==='undefined'||!navigator.onLine){$('pickerCoverage').textContent='El mapa necesita conexión. Para la exposición puedes usar el punto de ejemplo.';return;}
  if(!addressPickerMap){
    addressPickerMap=L.map('addressPickerMap',{zoomControl:true}).setView(CENTER,14);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(addressPickerMap);
    L.circle(CENTER,{radius:RADIO_KM*1000,color:'#FF6B00',fillColor:'#FF6B00',fillOpacity:.09}).addTo(addressPickerMap);
    const icon=L.divIcon({className:'',html:'<div style="font-size:32px;line-height:36px">📍</div>',iconSize:[36,36],iconAnchor:[18,34]});
    addressPickerMarker=L.marker(CENTER,{draggable:true,icon}).addTo(addressPickerMap);
    addressPickerMarker.on('dragend',()=>{const point=addressPickerMarker.getLatLng();setPickerPoint(point.lat,point.lng);});
    addressPickerMap.on('click',e=>setPickerPoint(e.latlng.lat,e.latlng.lng));
  }
  const center=pickerPoint?[pickerPoint.lat,pickerPoint.lng]:CENTER;addressPickerMarker.setLatLng(center);addressPickerMap.setView(center,14);setTimeout(()=>addressPickerMap.invalidateSize(),80);if(pickerPoint)pickerStatus();
}
function returnFromAddressPicker(){show(pickerReturn);$('asheet').classList.add('show');}
$('addressMapButton').onclick=openAddressPicker;
$('pickerBack').onclick=returnFromAddressPicker;
$('pickerConfirm').onclick=()=>{if(!addressCovered(pickerPoint))return;const picked={...pickerDraft,...pickerPoint,locationSource:'map',coverageDemo:true};gotDraft(picked);returnFromAddressPicker();};
$('pickerDemoPoint').onclick=()=>{setPickerPoint(CENTER[0],CENTER[1]);$('pickerCoverage').textContent='Punto de ejemplo dentro de la cobertura de demostración.';};
validate();
