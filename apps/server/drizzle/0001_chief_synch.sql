CREATE TYPE "public"."meal_type" AS ENUM('breakfast', 'lunch', 'dinner');--> statement-breakpoint
CREATE TYPE "public"."menu_type" AS ENUM('daily', 'fixed');--> statement-breakpoint
CREATE TABLE "corner_items" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "corner_items_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"corner_id" integer NOT NULL,
	"name" varchar(50) NOT NULL,
	"caption" varchar(100),
	"price" integer,
	CONSTRAINT "corner_items_price_check" CHECK ("corner_items"."price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "corners" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "corners_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"restaurant_id" integer NOT NULL,
	"name" varchar(50) NOT NULL,
	"card_name" varchar(50),
	"meal_type" "meal_type" NOT NULL,
	"menu_type" "menu_type" NOT NULL,
	"toggle_key" varchar(20),
	"start_time" time,
	"end_time" time,
	"friday_end_time" time,
	"location" varchar(100),
	"price_text" varchar(100),
	"note" varchar(200),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "corners_hours_pair_check" CHECK (("corners"."start_time" IS NULL) = ("corners"."end_time" IS NULL)),
	CONSTRAINT "corners_hours_order_check" CHECK ("corners"."start_time" < "corners"."end_time"),
	CONSTRAINT "corners_friday_end_check" CHECK ("corners"."friday_end_time" IS NULL OR ("corners"."start_time" IS NOT NULL AND "corners"."friday_end_time" > "corners"."start_time"))
);
--> statement-breakpoint
CREATE TABLE "daily_menus" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "daily_menus_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"corner_id" integer NOT NULL,
	"menu_date" date NOT NULL,
	"tag" varchar(30),
	"main" varchar(100) NOT NULL,
	"caption" varchar(100),
	"sides" text[] DEFAULT '{}'::text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "daily_menus_corner_id_menu_date_unique" UNIQUE("corner_id","menu_date")
);
--> statement-breakpoint
CREATE TABLE "feedbacks" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "feedbacks_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"bad_options" text[] DEFAULT '{}'::text[] NOT NULL,
	"good_options" text[] DEFAULT '{}'::text[] NOT NULL,
	"bad_etc" varchar(300),
	"good_etc" varchar(300),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "feedbacks_options_check" CHECK (cardinality("feedbacks"."bad_options") + cardinality("feedbacks"."good_options") >= 1)
);
--> statement-breakpoint
CREATE TABLE "holidays" (
	"holiday_date" date PRIMARY KEY NOT NULL
);
--> statement-breakpoint
CREATE TABLE "restaurants" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "restaurants_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"university_id" integer NOT NULL,
	"code" varchar(50) NOT NULL,
	"name" varchar(50) NOT NULL,
	"location" varchar(100),
	"source_url" varchar(500),
	"source_label" varchar(50),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "restaurants_code_unique" UNIQUE("code"),
	CONSTRAINT "restaurants_university_id_name_unique" UNIQUE("university_id","name")
);
--> statement-breakpoint
ALTER TABLE "corner_items" ADD CONSTRAINT "corner_items_corner_id_corners_id_fk" FOREIGN KEY ("corner_id") REFERENCES "public"."corners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "corners" ADD CONSTRAINT "corners_restaurant_id_restaurants_id_fk" FOREIGN KEY ("restaurant_id") REFERENCES "public"."restaurants"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "daily_menus" ADD CONSTRAINT "daily_menus_corner_id_corners_id_fk" FOREIGN KEY ("corner_id") REFERENCES "public"."corners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "restaurants" ADD CONSTRAINT "restaurants_university_id_universities_id_fk" FOREIGN KEY ("university_id") REFERENCES "public"."universities"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "corner_items_corner_id_idx" ON "corner_items" USING btree ("corner_id");--> statement-breakpoint
CREATE INDEX "corners_restaurant_id_idx" ON "corners" USING btree ("restaurant_id");--> statement-breakpoint
CREATE INDEX "daily_menus_menu_date_idx" ON "daily_menus" USING btree ("menu_date");