# Register Item

Registrasi item

## Contoh Header

LINE|PRODUCT|VARIANCE|OPTION|BARCODE|NAME|PRICEFOB|CURR|PRICESELL|ORICATEGORY|ORIGROUP|GENDER


valid header diset di **tipe register**



## Contoh Mapping


```json
{
	"regitem_line":"LINE",
	"regitem_product":"PRODUCT",
	"regitem_variance":"VARIANCE",
	"regitem_option":"OPTION",
	"regitem_barcode":"BARCODE",
	"regitem_name":"NAME",
	"regitem_pricesell":"PRICESELL",
	"regitem_pricefob":"PRICEFOB",
	"regitem_curr":"CURR",
	"regitem_oricategory":"ORICATEGORY",
	"regitem_origroup":"ORIGROUP",
	"regitem_gender":"GENDER"
}
```



## Table Temporary

```SQL
CREATE UNLOGGED TABLE "temp".regupload (
	reg_id int8 NOT NULL,
	row_index int4 NOT NULL,
	regitem_id int8 NULL,
	regitem_line int4 NULL,
	regitem_product text not null default ''::text,
	regitem_variance text not null default ''::text,
	regitem_option text not null default ''::text,
	regitem_barcode text NULL,
	regitem_name text NULL,
	regitem_origroup text NULL,
	regitem_oricategory text NULL,
	regitem_pricefob numeric(18, 2) NULL,
	regitem_curr text NULL,
	regitem_pricesell numeric(18, 2) NULL,
	regitem_qty numeric(9, 2) NULL,
	regitem_data json NULL,
	CONSTRAINT pk_regupload PRIMARY KEY (reg_id, row_index)
);

-- Permissions

ALTER TABLE "temp".regupload OWNER TO postgres;
GRANT ALL ON TABLE "temp".regupload TO postgres;

```