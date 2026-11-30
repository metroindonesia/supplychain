-- reg.sql


/* =============================================
 * CREATE TABLE public."regitem"
 * ============================================*/
create table public."regitem" (
	regitem_id bigint not null,
	constraint regitem_pk primary key (regitem_id)
);
comment on table public."regitem" is '';	


-- =============================================
-- FIELD: regitem_line int
-- =============================================
-- ADD regitem_line
alter table public."regitem" add regitem_line int  ;
comment on column public."regitem".regitem_line is '';

-- MODIFY regitem_line
alter table public."regitem"
	alter column regitem_line type int,
	ALTER COLUMN regitem_line DROP DEFAULT,
	ALTER COLUMN regitem_line DROP NOT NULL;
comment on column public."regitem".regitem_line is '';


-- =============================================
-- FIELD: regitem_product text
-- =============================================
-- ADD regitem_product
alter table public."regitem" add regitem_product text  ;
comment on column public."regitem".regitem_product is '';

-- MODIFY regitem_product
alter table public."regitem"
	alter column regitem_product type text,
	ALTER COLUMN regitem_product DROP DEFAULT,
	ALTER COLUMN regitem_product DROP NOT NULL;
comment on column public."regitem".regitem_product is '';


-- =============================================
-- FIELD: regitem_variance text
-- =============================================
-- ADD regitem_variance
alter table public."regitem" add regitem_variance text  ;
comment on column public."regitem".regitem_variance is '';

-- MODIFY regitem_variance
alter table public."regitem"
	alter column regitem_variance type text,
	ALTER COLUMN regitem_variance DROP DEFAULT,
	ALTER COLUMN regitem_variance DROP NOT NULL;
comment on column public."regitem".regitem_variance is '';


-- =============================================
-- FIELD: regitem_option text
-- =============================================
-- ADD regitem_option
alter table public."regitem" add regitem_option text  ;
comment on column public."regitem".regitem_option is '';

-- MODIFY regitem_option
alter table public."regitem"
	alter column regitem_option type text,
	ALTER COLUMN regitem_option DROP DEFAULT,
	ALTER COLUMN regitem_option DROP NOT NULL;
comment on column public."regitem".regitem_option is '';


-- =============================================
-- FIELD: regitem_barcode text
-- =============================================
-- ADD regitem_barcode
alter table public."regitem" add regitem_barcode text  ;
comment on column public."regitem".regitem_barcode is '';

-- MODIFY regitem_barcode
alter table public."regitem"
	alter column regitem_barcode type text,
	ALTER COLUMN regitem_barcode DROP DEFAULT,
	ALTER COLUMN regitem_barcode DROP NOT NULL;
comment on column public."regitem".regitem_barcode is '';


-- =============================================
-- FIELD: regitem_name text
-- =============================================
-- ADD regitem_name
alter table public."regitem" add regitem_name text  ;
comment on column public."regitem".regitem_name is '';

-- MODIFY regitem_name
alter table public."regitem"
	alter column regitem_name type text,
	ALTER COLUMN regitem_name DROP DEFAULT,
	ALTER COLUMN regitem_name DROP NOT NULL;
comment on column public."regitem".regitem_name is '';


-- =============================================
-- FIELD: regitem_origroup text
-- =============================================
-- ADD regitem_origroup
alter table public."regitem" add regitem_origroup text  ;
comment on column public."regitem".regitem_origroup is '';

-- MODIFY regitem_origroup
alter table public."regitem"
	alter column regitem_origroup type text,
	ALTER COLUMN regitem_origroup DROP DEFAULT,
	ALTER COLUMN regitem_origroup DROP NOT NULL;
comment on column public."regitem".regitem_origroup is '';


-- =============================================
-- FIELD: regitem_oricategory text
-- =============================================
-- ADD regitem_oricategory
alter table public."regitem" add regitem_oricategory text  ;
comment on column public."regitem".regitem_oricategory is '';

-- MODIFY regitem_oricategory
alter table public."regitem"
	alter column regitem_oricategory type text,
	ALTER COLUMN regitem_oricategory DROP DEFAULT,
	ALTER COLUMN regitem_oricategory DROP NOT NULL;
comment on column public."regitem".regitem_oricategory is '';


-- =============================================
-- FIELD: regitem_pricefob decimal(9, 2)
-- =============================================
-- ADD regitem_pricefob
alter table public."regitem" add regitem_pricefob decimal(9, 2) not null default 0;
comment on column public."regitem".regitem_pricefob is '';

-- MODIFY regitem_pricefob
alter table public."regitem"
	alter column regitem_pricefob type decimal(9, 2),
	ALTER COLUMN regitem_pricefob SET DEFAULT 0,
	ALTER COLUMN regitem_pricefob SET NOT NULL;
comment on column public."regitem".regitem_pricefob is '';


-- =============================================
-- FIELD: regitem_curr text
-- =============================================
-- ADD regitem_curr
alter table public."regitem" add regitem_curr text  ;
comment on column public."regitem".regitem_curr is '';

-- MODIFY regitem_curr
alter table public."regitem"
	alter column regitem_curr type text,
	ALTER COLUMN regitem_curr DROP DEFAULT,
	ALTER COLUMN regitem_curr DROP NOT NULL;
comment on column public."regitem".regitem_curr is '';


-- =============================================
-- FIELD: regitem_pricesell decimal(9, 0)
-- =============================================
-- ADD regitem_pricesell
alter table public."regitem" add regitem_pricesell decimal(9, 0) not null default 0;
comment on column public."regitem".regitem_pricesell is '';

-- MODIFY regitem_pricesell
alter table public."regitem"
	alter column regitem_pricesell type decimal(9, 0),
	ALTER COLUMN regitem_pricesell SET DEFAULT 0,
	ALTER COLUMN regitem_pricesell SET NOT NULL;
comment on column public."regitem".regitem_pricesell is '';


-- =============================================
-- FIELD: regitem_qty int
-- =============================================
-- ADD regitem_qty
alter table public."regitem" add regitem_qty int not null default 0;
comment on column public."regitem".regitem_qty is '';

-- MODIFY regitem_qty
alter table public."regitem"
	alter column regitem_qty type int,
	ALTER COLUMN regitem_qty SET DEFAULT 0,
	ALTER COLUMN regitem_qty SET NOT NULL;
comment on column public."regitem".regitem_qty is '';


-- =============================================
-- FIELD: regitem_data json
-- =============================================
-- ADD regitem_data
alter table public."regitem" add regitem_data json  ;
comment on column public."regitem".regitem_data is '';

-- MODIFY regitem_data
alter table public."regitem"
	alter column regitem_data type json,
	ALTER COLUMN regitem_data DROP DEFAULT,
	ALTER COLUMN regitem_data DROP NOT NULL;
comment on column public."regitem".regitem_data is '';


-- =============================================
-- FIELD: reg_id bigint
-- =============================================
-- ADD reg_id
alter table public."regitem" add reg_id bigint  ;
comment on column public."regitem".reg_id is '';

-- MODIFY reg_id
alter table public."regitem"
	alter column reg_id type bigint,
	ALTER COLUMN reg_id DROP DEFAULT,
	ALTER COLUMN reg_id DROP NOT NULL;
comment on column public."regitem".reg_id is '';


-- =============================================
-- FIELD: _createby integer
-- =============================================
-- ADD _createby
alter table public."regitem" add _createby integer not null ;
comment on column public."regitem"._createby is 'user yang pertama kali membuat record ini';

-- MODIFY _createby
alter table public."regitem"
	alter column _createby type integer,
	ALTER COLUMN _createby DROP DEFAULT,
	ALTER COLUMN _createby SET NOT NULL;
comment on column public."regitem"._createby is 'user yang pertama kali membuat record ini';


-- =============================================
-- FIELD: _createdate timestamp with time zone
-- =============================================
-- ADD _createdate
alter table public."regitem" add _createdate timestamp with time zone not null default now();
comment on column public."regitem"._createdate is 'waktu record dibuat pertama kali';

-- MODIFY _createdate
alter table public."regitem"
	alter column _createdate type timestamp with time zone,
	ALTER COLUMN _createdate SET DEFAULT now(),
	ALTER COLUMN _createdate SET NOT NULL;
comment on column public."regitem"._createdate is 'waktu record dibuat pertama kali';


-- =============================================
-- FIELD: _modifyby integer
-- =============================================
-- ADD _modifyby
alter table public."regitem" add _modifyby integer  ;
comment on column public."regitem"._modifyby is 'user yang terakhir modifikasi record ini';

-- MODIFY _modifyby
alter table public."regitem"
	alter column _modifyby type integer,
	ALTER COLUMN _modifyby DROP DEFAULT,
	ALTER COLUMN _modifyby DROP NOT NULL;
comment on column public."regitem"._modifyby is 'user yang terakhir modifikasi record ini';


-- =============================================
-- FIELD: _modifydate timestamp with time zone
-- =============================================
-- ADD _modifydate
alter table public."regitem" add _modifydate timestamp with time zone  ;
comment on column public."regitem"._modifydate is 'waktu terakhir record dimodifikasi';

-- MODIFY _modifydate
alter table public."regitem"
	alter column _modifydate type timestamp with time zone,
	ALTER COLUMN _modifydate DROP DEFAULT,
	ALTER COLUMN _modifydate DROP NOT NULL;
comment on column public."regitem"._modifydate is 'waktu terakhir record dimodifikasi';


-- =============================================
-- FIELD: _timestamp timestamp with time zone
-- =============================================
-- ADD _timestamp
alter table public."regitem" add _timestamp timestamp with time zone not null default now();
comment on column public."regitem"._timestamp is 'data timestamp';

-- MODIFY _timestamp
alter table public."regitem"
	alter column _timestamp type timestamp with time zone,
	ALTER COLUMN _timestamp SET DEFAULT now(),
	ALTER COLUMN _timestamp SET NOT NULL;
comment on column public."regitem"._timestamp is 'data timestamp';


-- =============================================
-- INDEX
-- =============================================
DROP INDEX IF EXISTS public.idx$public$regitem$_timestamp;
CREATE INDEX idx$public$regitem$_timestamp ON public.regitem (_timestamp);




-- =============================================
-- UNIQUE INDEX
-- =============================================
-- Drop existing unique index 
alter table public."regitem"
	drop constraint uq$public$regitem$regitem_line;
	

-- Add unique index 
alter table  public."regitem"
	add constraint uq$public$regitem$regitem_line unique (reg_id, regitem_line); 

