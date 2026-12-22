-- 등록한 게임 삭제(/admin/games/{id}/delete)를 추가합니다. 다른 데이터는 그대로 보존됩니다.
-- 004_tickets.sql까지 적용된 프로젝트에서 SQL Editor로 이 파일만 실행하세요.
do $patch$
declare
  def text;
  old_perm text := 'when a=''/admin/games'' then ''games.manage''';
  anchor text := 'elsif a like ''/admin/seats/%/delete'' then';
  branch text := 'elsif a like ''/admin/games/%/delete'' then
  if public.club_find(s,''games'',target) is null then raise exception ''게임이 없습니다.'';end if;
  s=jsonb_set(s,''{games}'',(select coalesce(jsonb_agg(x order by ord),''[]'') from jsonb_array_elements(s->''games'') with ordinality t(x,ord) where x->>''id''<>target));
  result=jsonb_build_object(''ok'',true);
 ';
begin
  select pg_get_functiondef('public.club_call(text,jsonb,text,uuid)'::regprocedure) into def;
  if position('/admin/games/%/delete' in def) > 0 then return; end if; -- 이미 적용됨
  if position(old_perm in def) = 0 or position(anchor in def) = 0 then
    raise exception '004_tickets.sql을 먼저 실행하세요.';
  end if;
  def := replace(def, old_perm, 'when a like ''/admin/games/%/delete'' then ''games.manage'' ' || old_perm);
  execute replace(def, anchor, branch || anchor);
end
$patch$;
