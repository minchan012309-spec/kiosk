// Deploy as Supabase Edge Function "club-admin". service_role stays in function secrets.
import { createClient } from 'npm:@supabase/supabase-js@2';
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST,OPTIONS'};
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});
 const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...headers,'Content-Type':'application/json'}});
 try{
  if(req.method!=='POST')return reply({error:'POST 요청만 지원합니다.'},405);
  const url=Deno.env.get('SUPABASE_URL')!,key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const admin=createClient(url,key,{auth:{persistSession:false}});
  const jwt=req.headers.get('Authorization')?.replace(/^Bearer /,'');if(!jwt)return reply({error:'로그인이 필요합니다.'},401);
  const {data:{user},error}=await admin.auth.getUser(jwt);if(error||!user)return reply({error:'로그인이 만료됐습니다.'},401);
  const {data:profile}=await admin.from('club_profiles').select('*').eq('id',user.id).single();
  if(!profile?.active||profile.role!=='owner')return reply({error:'계정 관리는 소유자만 가능합니다.'},403);
  const body=await req.json();
  // 부스 운영자 계정: 이메일 대신 아이디로 로그인 (가상 도메인 이메일로 저장, 메일 발송 없음). 코인 추가·차감 권한만 가집니다.
  const BOOTH='@booth.pcclub.local';
  const pwOk=(p:unknown,min:number)=>typeof p==='string'&&p.length>=min&&p.length<=128;
  if(body.action==='reset-password'){
   const {data:target}=await admin.from('club_profiles').select('id,email').eq('id',body.id).single();if(!target)return reply({error:'대상 계정이 없습니다.'},404);
   const booth=String(target.email||'').toLowerCase().endsWith(BOOTH);
   if(!pwOk(body.password,booth?6:10))return reply({error:booth?'부스 계정 비밀번호는 6~128자로 설정하세요.':'비밀번호는 10~128자로 설정하세요.'},400);
   const {error}=await admin.auth.admin.updateUserById(body.id,{password:body.password});if(error)throw error;return reply({ok:true});
  }
  if(body.action!=='create')return reply({error:'계정 입력 내용을 확인하세요.'},400);
  if(body.kind==='booth'){
   const id=typeof body.username==='string'?body.username.trim().toLowerCase():'';
   if(!/^[a-z0-9][a-z0-9_.-]{2,29}$/.test(id))return reply({error:'아이디는 영문 소문자·숫자·_ . - 로 3~30자입니다.'},400);
   if(!pwOk(body.password,6))return reply({error:'부스 계정 비밀번호는 6~128자로 설정하세요.'},400);
   body.email=id+BOOTH;body.role='staff';body.permissions=['dashboard.view','tickets.coins'];
   if(typeof body.display_name!=='string'||!body.display_name.trim())body.display_name=id;
  }else if(!pwOk(body.password,10))return reply({error:'비밀번호는 10~128자로 설정하세요.'},400);
  if(typeof body.email!=='string'||!body.email.includes('@')||typeof body.display_name!=='string'||!body.display_name.trim()||!['owner','admin','staff','viewer'].includes(body.role)||!Array.isArray(body.permissions)||body.permissions.some((p:unknown)=>typeof p!=='string'||p.length>80))return reply({error:'계정 입력 내용을 확인하세요.'},400);
  const {data:created,error:createError}=await admin.auth.admin.createUser({email:body.email.trim(),password:body.password,email_confirm:true});if(createError)return reply({error:/already|registered|exists/i.test(createError.message)?'이미 사용 중인 아이디(이메일)입니다.':createError.message},400);
  // Forward the caller's identity to the transactional permission RPC.
  const caller=createClient(url,(req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY')!),{global:{headers:{Authorization:'Bearer '+jwt}},auth:{persistSession:false}});
  const {error:saveError}=await caller.rpc('club_call',{p_action:'/admin/accounts/save',p_payload:{id:created.user.id,email:created.user.email,display_name:body.display_name,role:body.role,permissions:body.permissions,active:true}});
  if(saveError){await admin.auth.admin.deleteUser(created.user.id);throw saveError;}
  return reply({ok:true,id:created.user.id});
 }catch(e){return reply({error:e instanceof Error?e.message:'계정 처리 중 오류가 발생했습니다.'},400);}
});
