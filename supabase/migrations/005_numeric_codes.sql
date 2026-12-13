-- PC·키오스크 등록 코드를 숫자 6자리로 변경합니다. 기존 데이터는 그대로 보존됩니다.
-- 004_tickets.sql까지 적용된 프로젝트에서 SQL Editor로 이 파일만 실행하세요.
do $patch$
declare
  def text;
  old_code text := 'code=upper(encode(extensions.gen_random_bytes(6),''hex''));';
  new_code text := 'code=lpad((((''x''||encode(extensions.gen_random_bytes(4),''hex''))::bit(32)::bigint)%1000000)::text,6,''0'');';
begin
  select pg_get_functiondef('public.club_call(text,jsonb,text,uuid)'::regprocedure) into def;
  if position(old_code in def) = 0 then
    if position('%1000000' in def) > 0 then return; end if; -- 이미 적용됨
    raise exception '004_tickets.sql을 먼저 실행하세요.';
  end if;
  execute replace(def, old_code, new_code);
end
$patch$;
