-- ============================================================================
-- Growvia Database Schema (Phase 3 — Schema Design Only)
-- Target: Supabase PostgreSQL 15+
-- Notes:
--   * Review carefully before executing in the Supabase SQL Editor.
--   * Contains zero destructive DROP statements.
--   * Catalog seed records live separately in supabase/seed.sql.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Reusable updated_at trigger function
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. Catalog Tables (Read-only to authenticated users via RLS)
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.careers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  track text,
  target_readiness_benchmark integer NOT NULL DEFAULT 80
    CHECK (target_readiness_benchmark BETWEEN 1 AND 100),
  entry_accessibility text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  category text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.career_required_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  career_id uuid NOT NULL REFERENCES public.careers(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  target_level integer NOT NULL DEFAULT 75
    CHECK (target_level BETWEEN 1 AND 100),
  importance text NOT NULL DEFAULT 'core'
    CHECK (importance IN ('core', 'supporting')),
  weight numeric(4,2) NOT NULL DEFAULT 1.00
    CHECK (weight > 0),
  why_it_matters text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT career_required_skills_unique UNIQUE (career_id, skill_id)
);

CREATE TABLE IF NOT EXISTS public.assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  question_count integer NOT NULL DEFAULT 0
    CHECK (question_count >= 0),
  estimated_minutes integer NOT NULL DEFAULT 10
    CHECK (estimated_minutes > 0),
  status text NOT NULL DEFAULT 'available'
    CHECK (status IN ('available', 'coming_soon', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 2. Student Profile & Evidence Tables (Owned per auth.uid())
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text,
  avatar_url text,
  target_career_id uuid REFERENCES public.careers(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.assessment_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assessment_id uuid NOT NULL REFERENCES public.assessments(id) ON DELETE RESTRICT,
  score integer NOT NULL CHECK (score BETWEEN 0 AND 100),
  total_questions integer NOT NULL CHECK (total_questions > 0),
  correct_answers integer NOT NULL
    CHECK (correct_answers >= 0 AND correct_answers <= total_questions),
  result_details jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.student_skill_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  source_type text NOT NULL
    CHECK (source_type IN ('assessment', 'project', 'interview', 'learning_task')),
  source_id uuid,
  score integer CHECK (score BETWEEN 0 AND 100),
  proficiency_state text NOT NULL DEFAULT 'Not Assessed'
    CHECK (proficiency_state IN ('Not Assessed', 'Beginner / Developing', 'Proficient')),
  evidence_details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.roadmaps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  career_id uuid NOT NULL REFERENCES public.careers(id) ON DELETE RESTRICT,
  title text NOT NULL,
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'completed', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT roadmaps_user_career_unique UNIQUE (user_id, career_id)
);

CREATE TABLE IF NOT EXISTS public.roadmap_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  roadmap_id uuid NOT NULL REFERENCES public.roadmaps(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_id uuid REFERENCES public.skills(id) ON DELETE SET NULL,
  stage text NOT NULL,
  milestone_key text NOT NULL,
  milestone_title text NOT NULL,
  task_key text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  difficulty text NOT NULL DEFAULT 'Beginner'
    CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  task_order integer NOT NULL CHECK (task_order >= 0),
  estimated_duration_minutes integer NOT NULL DEFAULT 30
    CHECK (estimated_duration_minutes > 0),
  resource_url text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_progress', 'completed')),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT roadmap_tasks_completed_at_check CHECK (status <> 'completed' OR completed_at IS NOT NULL),
  CONSTRAINT roadmap_tasks_roadmap_task_key_unique UNIQUE (roadmap_id, task_key)
);

CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  catalog_slug text,
  origin text NOT NULL DEFAULT 'custom'
    CHECK (origin IN ('recommended', 'custom')),
  title text NOT NULL,
  description text NOT NULL,
  difficulty text NOT NULL DEFAULT 'Beginner'
    CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  project_url text,
  github_url text,
  status text NOT NULL DEFAULT 'in_progress'
    CHECK (status IN ('in_progress', 'completed')),
  evidence_status text NOT NULL DEFAULT 'student_submitted'
    CHECK (evidence_status IN ('student_submitted', 'externally_verified')),
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT projects_completed_at_check CHECK (status <> 'completed' OR completed_at IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS public.project_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT project_skills_unique UNIQUE (project_id, skill_id)
);

-- ----------------------------------------------------------------------------
-- 3. Indexes for Foreign Keys & Frequent Queries
-- ----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_profiles_target_career_id
  ON public.profiles(target_career_id);

CREATE INDEX IF NOT EXISTS idx_career_required_skills_career_id
  ON public.career_required_skills(career_id);

CREATE INDEX IF NOT EXISTS idx_career_required_skills_skill_id
  ON public.career_required_skills(skill_id);

CREATE INDEX IF NOT EXISTS idx_assessment_results_user_completed
  ON public.assessment_results(user_id, completed_at DESC);

CREATE INDEX IF NOT EXISTS idx_assessment_results_assessment_id
  ON public.assessment_results(assessment_id);

CREATE INDEX IF NOT EXISTS idx_student_skill_evidence_user_skill
  ON public.student_skill_evidence(user_id, skill_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_roadmap_tasks_roadmap_order
  ON public.roadmap_tasks(roadmap_id, task_order);

CREATE INDEX IF NOT EXISTS idx_roadmap_tasks_user_status
  ON public.roadmap_tasks(user_id, status);

CREATE INDEX IF NOT EXISTS idx_projects_user_status
  ON public.projects(user_id, status);

CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_user_catalog_slug_unique
  ON public.projects(user_id, catalog_slug)
  WHERE catalog_slug IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_project_skills_skill_id
  ON public.project_skills(skill_id);

-- ----------------------------------------------------------------------------
-- 4. Updated-at Triggers (Non-destructive creation)
-- ----------------------------------------------------------------------------

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_profiles_set_updated_at') THEN
    CREATE TRIGGER trg_profiles_set_updated_at
      BEFORE UPDATE ON public.profiles
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_roadmaps_set_updated_at') THEN
    CREATE TRIGGER trg_roadmaps_set_updated_at
      BEFORE UPDATE ON public.roadmaps
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_projects_set_updated_at') THEN
    CREATE TRIGGER trg_projects_set_updated_at
      BEFORE UPDATE ON public.projects
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END
$$;

-- ----------------------------------------------------------------------------
-- 5. Auth Signup -> Profile Auto-Creation Trigger
-- ----------------------------------------------------------------------------
-- Safely creates a matching public.profiles row whenever a new user signs up
-- in auth.users. Uses minimal metadata (full_name / name) with safe fallbacks
-- and logs a warning rather than failing silently if profile creation errors.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  extracted_name text;
BEGIN
  extracted_name := COALESCE(
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'name'), ''),
    ''
  );

  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, extracted_name, NEW.email)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'public.handle_new_user failed for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created') THEN
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
  END IF;
END
$$;

-- ----------------------------------------------------------------------------
-- 6. Row Level Security (RLS)
-- ----------------------------------------------------------------------------

ALTER TABLE public.careers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_required_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_skill_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadmap_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_skills ENABLE ROW LEVEL SECURITY;

-- Catalog tables: authenticated users can read only
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'careers' AND policyname = 'careers_read_authenticated'
  ) THEN
    CREATE POLICY careers_read_authenticated ON public.careers
      FOR SELECT TO authenticated USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'skills' AND policyname = 'skills_read_authenticated'
  ) THEN
    CREATE POLICY skills_read_authenticated ON public.skills
      FOR SELECT TO authenticated USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'career_required_skills' AND policyname = 'career_required_skills_read_authenticated'
  ) THEN
    CREATE POLICY career_required_skills_read_authenticated ON public.career_required_skills
      FOR SELECT TO authenticated USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessments' AND policyname = 'assessments_read_authenticated'
  ) THEN
    CREATE POLICY assessments_read_authenticated ON public.assessments
      FOR SELECT TO authenticated USING (true);
  END IF;
END
$$;

-- profiles: read, insert, update own row only; cannot reassign id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_select_own'
  ) THEN
    CREATE POLICY profiles_select_own ON public.profiles
      FOR SELECT TO authenticated USING (auth.uid() = id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_insert_own'
  ) THEN
    CREATE POLICY profiles_insert_own ON public.profiles
      FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_update_own'
  ) THEN
    CREATE POLICY profiles_update_own ON public.profiles
      FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
  END IF;
END
$$;

-- assessment_results: full CRUD restricted to auth.uid() = user_id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessment_results' AND policyname = 'assessment_results_select_own'
  ) THEN
    CREATE POLICY assessment_results_select_own ON public.assessment_results
      FOR SELECT TO authenticated USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessment_results' AND policyname = 'assessment_results_insert_own'
  ) THEN
    CREATE POLICY assessment_results_insert_own ON public.assessment_results
      FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessment_results' AND policyname = 'assessment_results_update_own'
  ) THEN
    CREATE POLICY assessment_results_update_own ON public.assessment_results
      FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessment_results' AND policyname = 'assessment_results_delete_own'
  ) THEN
    CREATE POLICY assessment_results_delete_own ON public.assessment_results
      FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END
$$;

-- student_skill_evidence: full CRUD restricted to auth.uid() = user_id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'student_skill_evidence' AND policyname = 'student_skill_evidence_select_own'
  ) THEN
    CREATE POLICY student_skill_evidence_select_own ON public.student_skill_evidence
      FOR SELECT TO authenticated USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'student_skill_evidence' AND policyname = 'student_skill_evidence_insert_own'
  ) THEN
    CREATE POLICY student_skill_evidence_insert_own ON public.student_skill_evidence
      FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'student_skill_evidence' AND policyname = 'student_skill_evidence_update_own'
  ) THEN
    CREATE POLICY student_skill_evidence_update_own ON public.student_skill_evidence
      FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'student_skill_evidence' AND policyname = 'student_skill_evidence_delete_own'
  ) THEN
    CREATE POLICY student_skill_evidence_delete_own ON public.student_skill_evidence
      FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END
$$;

-- roadmaps: full CRUD restricted to auth.uid() = user_id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'roadmaps' AND policyname = 'roadmaps_select_own'
  ) THEN
    CREATE POLICY roadmaps_select_own ON public.roadmaps
      FOR SELECT TO authenticated USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'roadmaps' AND policyname = 'roadmaps_insert_own'
  ) THEN
    CREATE POLICY roadmaps_insert_own ON public.roadmaps
      FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'roadmaps' AND policyname = 'roadmaps_update_own'
  ) THEN
    CREATE POLICY roadmaps_update_own ON public.roadmaps
      FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'roadmaps' AND policyname = 'roadmaps_delete_own'
  ) THEN
    CREATE POLICY roadmaps_delete_own ON public.roadmaps
      FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END
$$;

-- roadmap_tasks: restricted to auth.uid() = user_id AND parent roadmap owned by auth.uid()
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'roadmap_tasks' AND policyname = 'roadmap_tasks_select_own'
  ) THEN
    CREATE POLICY roadmap_tasks_select_own ON public.roadmap_tasks
      FOR SELECT TO authenticated USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'roadmap_tasks' AND policyname = 'roadmap_tasks_insert_own'
  ) THEN
    CREATE POLICY roadmap_tasks_insert_own ON public.roadmap_tasks
      FOR INSERT TO authenticated
      WITH CHECK (
        auth.uid() = user_id
        AND EXISTS (
          SELECT 1 FROM public.roadmaps r
          WHERE r.id = roadmap_id AND r.user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'roadmap_tasks' AND policyname = 'roadmap_tasks_update_own'
  ) THEN
    CREATE POLICY roadmap_tasks_update_own ON public.roadmap_tasks
      FOR UPDATE TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (
        auth.uid() = user_id
        AND EXISTS (
          SELECT 1 FROM public.roadmaps r
          WHERE r.id = roadmap_id AND r.user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'roadmap_tasks' AND policyname = 'roadmap_tasks_delete_own'
  ) THEN
    CREATE POLICY roadmap_tasks_delete_own ON public.roadmap_tasks
      FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END
$$;

-- projects: full CRUD restricted to auth.uid() = user_id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'projects' AND policyname = 'projects_select_own'
  ) THEN
    CREATE POLICY projects_select_own ON public.projects
      FOR SELECT TO authenticated USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'projects' AND policyname = 'projects_insert_own'
  ) THEN
    CREATE POLICY projects_insert_own ON public.projects
      FOR INSERT TO authenticated
      WITH CHECK (
        auth.uid() = user_id
        AND evidence_status = 'student_submitted'
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'projects' AND policyname = 'projects_update_own'
  ) THEN
    CREATE POLICY projects_update_own ON public.projects
      FOR UPDATE TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (
        auth.uid() = user_id
        AND evidence_status = 'student_submitted'
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'projects' AND policyname = 'projects_delete_own'
  ) THEN
    CREATE POLICY projects_delete_own ON public.projects
      FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END
$$;

-- project_skills: ownership checked against parent public.projects row
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'project_skills' AND policyname = 'project_skills_select_own'
  ) THEN
    CREATE POLICY project_skills_select_own ON public.project_skills
      FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.projects p
          WHERE p.id = project_id AND p.user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'project_skills' AND policyname = 'project_skills_insert_own'
  ) THEN
    CREATE POLICY project_skills_insert_own ON public.project_skills
      FOR INSERT TO authenticated
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.projects p
          WHERE p.id = project_id AND p.user_id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'project_skills' AND policyname = 'project_skills_delete_own'
  ) THEN
    CREATE POLICY project_skills_delete_own ON public.project_skills
      FOR DELETE TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.projects p
          WHERE p.id = project_id AND p.user_id = auth.uid()
        )
      );
  END IF;
END
$$;
