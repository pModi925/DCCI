SET local check_function_bodies = off;

CREATE TABLE "public"."gallery_items" (
  "id"         uuid NOT NULL DEFAULT gen_random_uuid(),
  "title"      text NOT NULL,
  "category"   text NOT NULL,
  "media_url"  text NOT NULL,
  "media_type" text NOT NULL DEFAULT 'image'::text,
  "event_date" date NOT NULL DEFAULT CURRENT_DATE,
  CONSTRAINT "gallery_items_category_check" CHECK ((category = ANY (ARRAY['Events'::text, 'Delegations'::text, 'Press'::text, 'Video'::text]))),
  CONSTRAINT "gallery_items_media_type_check" CHECK ((media_type = ANY (ARRAY['image'::text, 'video'::text]))),
  CONSTRAINT "gallery_items_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."gallery_items"
  ENABLE ROW LEVEL SECURITY;

CREATE TABLE "public"."grievances" (
  "id"          uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "ticket_id"   text                     NOT NULL,
  "member_name" text                     NOT NULL,
  "firm_name"   text                     NOT NULL DEFAULT ''::text,
  "mobile"      text                     NOT NULL,
  "email"       text                     NOT NULL DEFAULT ''::text,
  "subject"     text                     NOT NULL,
  "description" text                     NOT NULL,
  "status"      text                     NOT NULL DEFAULT 'Pending'::text,
  "admin_notes" text                     NOT NULL DEFAULT ''::text,
  "created_at"  timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "grievances_pkey" PRIMARY KEY (id),
  CONSTRAINT "grievances_status_check" CHECK ((status = ANY (ARRAY['Pending'::text, 'In Review'::text, 'Resolved'::text]))),
  CONSTRAINT "grievances_ticket_id_key" UNIQUE (ticket_id)
);

ALTER TABLE "public"."grievances"
  ENABLE ROW LEVEL SECURITY;

CREATE TABLE "public"."leadership" (
  "id"            uuid    NOT NULL DEFAULT gen_random_uuid(),
  "name"          text    NOT NULL,
  "role"          text    NOT NULL,
  "message"       text    NOT NULL,
  "photo_url"     text,
  "display_order" integer NOT NULL DEFAULT 1,
  CONSTRAINT "leadership_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."leadership"
  ENABLE ROW LEVEL SECURITY;

CREATE TABLE "public"."members" (
  "id"              uuid    NOT NULL DEFAULT gen_random_uuid(),
  "serial_no"       integer NOT NULL,
  "name"            text    NOT NULL,
  "firm_name"       text    NOT NULL,
  "mobile"          text    NOT NULL,
  "category"        text    NOT NULL,
  "annual_fee_paid" boolean NOT NULL DEFAULT false,
  "joined_year"     integer NOT NULL DEFAULT (EXTRACT(year FROM now()))::integer,
  CONSTRAINT "members_category_check" CHECK ((category = ANY (ARRAY['Life'::text, 'General'::text, 'Corporate'::text, 'Patron'::text, 'Affiliated'::text]))),
  CONSTRAINT "members_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."members"
  ENABLE ROW LEVEL SECURITY;

CREATE TABLE "public"."notices" (
  "id"             uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "title"          text                     NOT NULL,
  "description"    text                     NOT NULL DEFAULT ''::text,
  "category"       text                     NOT NULL,
  "language"       text                     NOT NULL DEFAULT 'en'::text,
  "pdf_url"        text,
  "published_date" date                     NOT NULL DEFAULT CURRENT_DATE,
  "is_pinned"      boolean                  NOT NULL DEFAULT false,
  "created_at"     timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "notices_category_check" CHECK ((category = ANY (ARRAY['Notice'::text, 'Memorandum'::text, 'Letter'::text, 'Result'::text, 'Event'::text]))),
  CONSTRAINT "notices_language_check" CHECK ((language = ANY (ARRAY['en'::text, 'hi'::text]))),
  CONSTRAINT "notices_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."notices"
  ENABLE ROW LEVEL SECURITY;

CREATE TABLE "public"."site_settings" (
  "key"        text                     NOT NULL,
  "value"      jsonb                    NOT NULL,
  "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "site_settings_pkey" PRIMARY KEY (key)
);

ALTER TABLE "public"."site_settings"
  ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.lookup_grievance_by_ticket (
  p_ticket_id text
)
  RETURNS TABLE (
    ticket_id   text,
    member_name text,
    firm_name   text,
    subject     text,
    status      text,
    admin_notes text,
    created_at  timestamp with time zone
  )
  LANGUAGE sql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select
    g.ticket_id,
    g.member_name,
    g.firm_name,
    g.subject,
    g.status,
    g.admin_notes,
    g.created_at
  from public.grievances g
  where upper(g.ticket_id) = upper(trim(p_ticket_id))
  limit 1;
$function$;

CREATE INDEX idx_gallery_event_date ON public.gallery_items USING btree (event_date DESC);

CREATE INDEX idx_grievances_status ON public.grievances USING btree (status);

CREATE INDEX idx_grievances_ticket_id ON public.grievances USING btree (ticket_id);

CREATE INDEX idx_members_category ON public.members USING btree (category);

CREATE INDEX idx_members_serial_no ON public.members USING btree (serial_no);

CREATE INDEX idx_notices_category ON public.notices USING btree (category);

CREATE INDEX idx_notices_published_date ON public.notices USING btree (published_date DESC);

CREATE POLICY "Authenticated admins can delete gallery_items" ON "public"."gallery_items"
  FOR DELETE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Authenticated admins can insert gallery_items" ON "public"."gallery_items"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Authenticated admins can update gallery_items" ON "public"."gallery_items"
  FOR UPDATE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL))
  WITH CHECK ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Public can read gallery_items" ON "public"."gallery_items"
  FOR SELECT
  TO "anon", "authenticated"
  USING (true);

CREATE POLICY "Authenticated admins can delete grievances" ON "public"."grievances"
  FOR DELETE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Authenticated admins can read grievances" ON "public"."grievances"
  FOR SELECT
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Authenticated admins can update grievances" ON "public"."grievances"
  FOR UPDATE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL))
  WITH CHECK ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Public can submit grievances" ON "public"."grievances"
  FOR INSERT
  TO "anon", "authenticated"
  WITH CHECK (((char_length(TRIM(BOTH FROM ticket_id)) > 0) AND (char_length(TRIM(BOTH FROM subject)) > 0)));

CREATE POLICY "Authenticated admins can delete leadership" ON "public"."leadership"
  FOR DELETE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Authenticated admins can insert leadership" ON "public"."leadership"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Authenticated admins can update leadership" ON "public"."leadership"
  FOR UPDATE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL))
  WITH CHECK ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Public can read leadership" ON "public"."leadership"
  FOR SELECT
  TO "anon", "authenticated"
  USING (true);

CREATE POLICY "Authenticated admins can delete members" ON "public"."members"
  FOR DELETE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Authenticated admins can insert members" ON "public"."members"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Authenticated admins can update members" ON "public"."members"
  FOR UPDATE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL))
  WITH CHECK ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Public can read members" ON "public"."members"
  FOR SELECT
  TO "anon", "authenticated"
  USING (true);

CREATE POLICY "Authenticated admins can delete notices" ON "public"."notices"
  FOR DELETE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Authenticated admins can insert notices" ON "public"."notices"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Authenticated admins can update notices" ON "public"."notices"
  FOR UPDATE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL))
  WITH CHECK ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Public can read notices" ON "public"."notices"
  FOR SELECT
  TO "anon", "authenticated"
  USING (true);

CREATE POLICY "Authenticated admins can delete site_settings" ON "public"."site_settings"
  FOR DELETE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Authenticated admins can insert site_settings" ON "public"."site_settings"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Authenticated admins can update site_settings" ON "public"."site_settings"
  FOR UPDATE
  TO "authenticated"
  USING ((( SELECT auth.uid() AS uid) IS NOT NULL))
  WITH CHECK ((( SELECT auth.uid() AS uid) IS NOT NULL));

CREATE POLICY "Public can read site_settings" ON "public"."site_settings"
  FOR SELECT
  TO "anon", "authenticated"
  USING (true);

REVOKE ALL ON FUNCTION "public"."lookup_grievance_by_ticket"(text) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION "public"."lookup_grievance_by_ticket"(text) TO "anon", "authenticated";

REVOKE ALL ON FUNCTION "public"."lookup_grievance_by_ticket"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."lookup_grievance_by_ticket"(text) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."lookup_grievance_by_ticket"(text) TO "service_role";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."gallery_items" TO "anon", "authenticated";

REVOKE ALL ON TABLE "public"."gallery_items" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."gallery_items" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."gallery_items" TO "service_role";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."grievances" TO "anon", "authenticated";

REVOKE ALL ON TABLE "public"."grievances" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."grievances" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."grievances" TO "service_role";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."leadership" TO "anon", "authenticated";

REVOKE ALL ON TABLE "public"."leadership" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."leadership" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."leadership" TO "service_role";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."members" TO "anon", "authenticated";

REVOKE ALL ON TABLE "public"."members" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."members" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."members" TO "service_role";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."notices" TO "anon", "authenticated";

REVOKE ALL ON TABLE "public"."notices" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."notices" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."notices" TO "service_role";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."site_settings" TO "anon", "authenticated";

REVOKE ALL ON TABLE "public"."site_settings" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."site_settings" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."site_settings" TO "service_role";
