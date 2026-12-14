-- La Cocina de Karyne: fecha de cocina y variaciones sin foto.
ALTER TABLE business_settings ADD COLUMN IF NOT EXISTS delivery_date date;
ALTER TABLE product_images ALTER COLUMN object_key DROP NOT NULL;
