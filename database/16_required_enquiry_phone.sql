-- Require a phone on new public enquiries only. Existing rows are unchanged.
-- Keep the v2 signatures, role grants, rate limits and reference generation.
-- The pre-v2 wrappers pass NULL and cannot submit an enquiry without a number.
CREATE OR REPLACE FUNCTION public.create_donation_intent_v2(p_name text, p_email text, p_phone text, p_designation text, p_amount numeric, p_currency text, p_donation_type text DEFAULT 'one_time'::text, p_preferred_method text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare ref text;intent_uuid uuid;
begin
 p_name:=trim(coalesce(p_name,''));
 p_email:=lower(trim(coalesce(p_email,'')));
 p_phone:=trim(coalesce(p_phone,''));
 p_designation:=trim(coalesce(p_designation,''));
 p_currency:=upper(trim(coalesce(p_currency,'')));
 p_donation_type:=lower(trim(coalesce(p_donation_type,'one_time')));
 p_preferred_method:=trim(coalesce(p_preferred_method,''));
 if length(p_name) not between 2 and 120 then raise exception 'Invalid name'; end if;
 if length(p_email)>180 or p_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then raise exception 'Invalid email'; end if;
 if p_phone is null or length(p_phone)>50 or p_phone !~ '^[+]?[0-9 ().-]+$'
    or length(regexp_replace(p_phone,'[^0-9]','','g')) not between 7 and 15 then
   raise exception 'Enter a phone number with 7 to 15 digits' using errcode='22023';
 end if;
 if length(p_designation) not between 2 and 120 then raise exception 'Invalid designation'; end if;
 if p_amount<=0 or p_amount>100000000 then raise exception 'Invalid amount'; end if;
 if p_currency not in('GHS','USD','GBP','EUR') then raise exception 'Invalid currency'; end if;
 if p_donation_type not in('one_time','monthly') then raise exception 'Invalid donation type'; end if;
 if length(p_preferred_method)>120 then raise exception 'Invalid payment method'; end if;
 if not exists(select 1 from public.donation_designations where is_active=true and lower(name)=lower(p_designation)) then raise exception 'Invalid or inactive donation designation'; end if;
 if p_preferred_method<>'' and not exists(select 1 from public.donation_payment_methods where is_active=true and lower(name)=lower(p_preferred_method)) then raise exception 'Invalid or inactive payment method'; end if;
 if (select count(*) from public.donation_intents where lower(email)=p_email and created_at>now()-interval '1 hour')>=5 then raise exception 'Rate limit exceeded'; end if;
 ref:=public.next_donation_reference();
 insert into public.donation_intents(reference_code,name,email,phone,designation,amount,currency,donation_type,preferred_method,status) values(ref,p_name,p_email,nullif(p_phone,''),p_designation,p_amount,p_currency,p_donation_type,nullif(p_preferred_method,''),'new') returning id into intent_uuid;
 return jsonb_build_object('ok',true,'intent_id',intent_uuid,'reference_code',ref,'message','Donation reference created: '||ref||'.');
end$function$;

CREATE OR REPLACE FUNCTION public.submit_contact_message_v2(p_name text, p_email text, p_phone text, p_category text, p_subject text, p_message text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare ref text; begin
 p_name:=trim(coalesce(p_name,''));
 p_email:=lower(trim(coalesce(p_email,'')));
 p_phone:=nullif(trim(coalesce(p_phone,'')),'');
 p_category:=left(trim(coalesce(p_category,'General')),80);
 p_subject:=nullif(left(trim(coalesce(p_subject,'')),180),'');
 p_message:=trim(coalesce(p_message,''));
 if length(p_name)<2 or length(p_name)>120 then raise exception 'Invalid name'; end if;
 if p_email!~* '^[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}$' or length(p_email)>180 then raise exception 'Invalid email'; end if;
 if p_phone is null or length(p_phone)>50 or p_phone !~ '^[+]?[0-9 ().-]+$'
    or length(regexp_replace(p_phone,'[^0-9]','','g')) not between 7 and 15 then
   raise exception 'Enter a phone number with 7 to 15 digits' using errcode='22023';
 end if;
 if length(p_message)<2 or length(p_message)>3000 then raise exception 'Invalid message'; end if;
 if (select count(*) from public.contact_messages where lower(email)=p_email and created_at>now()-interval '1 hour')>=5 then raise exception 'Rate limit exceeded'; end if;
 ref:=public.next_contact_reference();
 insert into public.contact_messages(reference_code,name,email,phone,category,subject,message,status) values(ref,p_name,p_email,p_phone,p_category,p_subject,p_message,'new');
 return jsonb_build_object('ok',true,'reference_code',ref,'message','Thank you. Your enquiry has been received. Reference: '||ref);
end$function$;
