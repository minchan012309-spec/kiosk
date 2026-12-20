-- 입장권 코인 추가·차감(/admin/tickets/award)을 500개 단위로만 허용합니다. 기존 데이터는 그대로 보존됩니다.
-- 004_tickets.sql(필요 시 005_numeric_codes.sql)까지 적용된 프로젝트에서 SQL Editor로 이 파일만 실행하세요.
do $patch$
declare
  def text;
  old_check text := 'amount not between -100000 and 100000 or (x->>''coins'')::bigint+amount<0 then raise exception ''코인 값을 확인하세요.'';';
  new_check text := 'amount not between -100000 and 100000 or (x->>''coins'')::bigint+amount<0 then raise exception ''코인 값을 확인하세요.''; end if; if amount%500<>0 then raise exception ''코인은 500개 단위로 추가·차감하세요.'';';
begin
  select pg_get_functiondef('public.club_call(text,jsonb,text,uuid)'::regprocedure) into def;
  if position(old_check in def) = 0 then
    if position('amount%500<>0' in def) > 0 then return; end if; -- 이미 적용됨
    raise exception '004_tickets.sql을 먼저 실행하세요.';
  end if;
  execute replace(def, old_check, new_check);
end
$patch$;
