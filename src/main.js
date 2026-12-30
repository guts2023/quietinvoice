
import { initSdk, createUserKeyring, getPayAddressFromKeyring, isValidPayAddress, toUserKeyringJson, fromUserKeyringJson } from "@anomaorg/anoma-app-sdk";
let MY_PAY_ADDRESS = "";
async function initIdentity(regen=false){
  try{ await initSdk(); }catch(e){ /* keyring derivation is local */ }
  let kr;
  const saved = localStorage.getItem("qi_keyring_demo");
  if(saved && !regen){ kr = fromUserKeyringJson(JSON.parse(saved)); }
  else { kr = createUserKeyring(); localStorage.setItem("qi_keyring_demo", JSON.stringify(toUserKeyringJson(kr))); }
  MY_PAY_ADDRESS = getPayAddressFromKeyring(kr);
  document.getElementById("myPay").textContent = MY_PAY_ADDRESS;
  document.getElementById("myPayValid").textContent = "isValidPayAddress: " + isValidPayAddress(MY_PAY_ADDRESS) + " · demo keyring stored only in this browser";
}
initIdentity();
document.getElementById("regenBtn").onclick = () => initIdentity(true);
const $ = id => document.getElementById(id);
const store = {
  get(){ try{return JSON.parse(localStorage.getItem("qi_invoices")||"[]")}catch(e){return[]} },
  set(v){ localStorage.setItem("qi_invoices", JSON.stringify(v)) }
};
function render(){
  const invs = store.get();
  $("list").innerHTML = invs.length ? invs.map((v,i)=>`
    <div class="inv"><div><b>${v.client}</b> · ${v.amount} USDT
    <div class="mut">${v.memo||""} ${v.due?("· due "+v.due):""} ${v.split?("· split "+v.split+"%"):""}</div></div>
    <div><span class="pill ${v.paid?"paid":"open"}">${v.paid?"Paid":"Open"}</span>
    ${v.paid?`<button class="ghost" onclick="receipt(${i})">Receipt</button>`:""}</div></div>`).join("")
    : '<p class="mut">No invoices yet. Create one above.</p>';
}
window.receipt = i => {
  const v = store.get()[i];
  alert("Selective-disclosure receipt (demo)\nAmount: "+v.amount+" USDT\nPaid: yes\nClient identity: withheld\nShare this with your accountant — nobody else can reconstruct it from chain data.");
};
$("createBtn").onclick = () => {
  let splitAddr = $("splitAddr").value.trim();
  const splitPct = Number($("split").value||0);
  if(splitPct>0 && !splitAddr){ splitAddr = getPayAddressFromKeyring(createUserKeyring()); $("splitAddr").value = splitAddr; }
  if(splitPct>0 && !isValidPayAddress(splitAddr)){ $("splitValid").textContent = "❌ Collaborator Pay Address failed SDK validation"; return; }
  if(!MY_PAY_ADDRESS || !isValidPayAddress(MY_PAY_ADDRESS)){ alert("Identity still generating, try again in a second"); return; }
  const inv = {client:$("client").value||"Client", amount:$("amount").value||"0",
    due:$("due").value, memo:$("memo").value, split:splitPct, splitName:$("splitName").value, splitAddr, paid:false,
    pay:MY_PAY_ADDRESS, id:Date.now().toString(36)};
  const invs = store.get(); invs.unshift(inv); store.set(invs); render();
  const link = location.origin + location.pathname + "#pay=" + btoa(unescape(encodeURIComponent(JSON.stringify(inv))));
  $("linkOut").innerHTML = "Payment link (demo):<br>" + link;
};
// Payer view via #pay=
if(location.hash.startsWith("#pay=")){
  try{
    const inv = JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(5)))));
    $("payCard").classList.remove("hidden");
    $("payInfo").innerHTML = `<p><b>${inv.amount} USDT</b> · ${inv.memo||"Invoice"}<br>
      <span class="mut">To Pay Address:</span> <span class="mono">${inv.pay}</span><br>
      <span class="mut">SDK validation: ${isValidPayAddress(inv.pay)?"✅ valid Pay Address":"❌ invalid"}</span><br>
      ${inv.split?`<span class="mut">Atomic split: ${100-inv.split}% to payee, ${inv.split}% to ${inv.splitName||"collaborator"} (${isValidPayAddress(inv.splitAddr||"")?"✅ valid":"❌"}) — one shielded transfer, multiple receivers.</span><br>`:""}
      <span class="mut">Amount and parties will not appear on the public ledger.</span></p>`;
    $("payBtn").onclick = () => {
      const steps = document.querySelectorAll("#paySteps li");
      steps.forEach((li,i)=> setTimeout(()=>{ li.classList.add("done");
        if(i===steps.length-1){
          const invs = store.get().map(v=> v.id===inv.id ? {...v,paid:true} : v);
          store.set(invs); render();
          $("payBtn").textContent = "Paid ✓ (simulated)"; $("payBtn").disabled = true;
        }}, 600*(i+1)));
    };
  }catch(e){}
}
render();
