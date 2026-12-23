-- 간식을 PC존용 / 환전소용 / 공용으로 구분합니다. 기존 데이터는 그대로 보존되고, 구분이 없는 기존 상품은 공용입니다.
-- 004_tickets.sql까지 적용된 프로젝트에서 SQL Editor로 이 파일만 실행하세요. 다시 실행해도 안전합니다.
do $patch$
declare
  def text;
  i int;
  old_text text[] := array[
    -- PC 화면: 환전소용 상품 숨기기
    'jsonb_array_elements(s->''products'')x where (x->>''enabled'')::boolean)',
    -- PC 주문: 환전소용 상품 거부
    'if k=''products'' then if (item->>''stock'')::bigint<1 then raise exception ''품절 상품입니다.'';end if;',
    -- 환전소 교환: PC존용 상품 거부
    'amount not between 1 and 50 then raise exception ''교환할 상품을 확인하세요.'';end if;'
  ];
  new_text text[] := array[
    'jsonb_array_elements(s->''products'')x where (x->>''enabled'')::boolean and coalesce(x->>''zone'',''all'')<>''exchange'')',
    'if k=''products'' then if coalesce(item->>''zone'',''all'')=''exchange'' then raise exception ''환전소에서만 바꿀 수 있는 상품입니다.'';end if;if (item->>''stock'')::bigint<1 then raise exception ''품절 상품입니다.'';end if;',
    'amount not between 1 and 50 then raise exception ''교환할 상품을 확인하세요.'';end if;if coalesce(item->>''zone'',''all'')=''pc'' then raise exception ''% 상품은 PC존에서만 주문할 수 있습니다.'',item->>''name'';end if;'
  ];
begin
  select pg_get_functiondef('public.club_call(text,jsonb,text,uuid)'::regprocedure) into def;
  for i in 1..3 loop
    if position(new_text[i] in def) > 0 then continue; end if; -- 이미 적용됨
    if position(old_text[i] in def) = 0 then raise exception '004_tickets.sql을 먼저 실행하세요. (%)', i; end if;
    def := replace(def, old_text[i], new_text[i]);
  end loop;
  execute def;
end
$patch$;
