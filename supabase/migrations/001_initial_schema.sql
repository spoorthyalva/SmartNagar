-- SmartNagar Database Schema
-- Run this in Supabase SQL Editor

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Custom types
CREATE TYPE user_role AS ENUM ('citizen', 'government', 'admin');
CREATE TYPE issue_status AS ENUM ('reported', 'in_review', 'assigned', 'in_progress', 'resolved');
CREATE TYPE issue_urgency AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE issue_category AS ENUM ('roads', 'water', 'sanitation', 'electricity', 'public_safety', 'environment', 'other');
CREATE TYPE badge_type AS ENUM ('city_hero', 'top_reporter', 'problem_solver');
CREATE TYPE notification_type AS ENUM ('comment', 'upvote_milestone', 'status_change', 'badge_unlocked', 'civibot_tip');

-- Users profile (extends auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role user_role DEFAULT 'citizen' NOT NULL,
  region TEXT NOT NULL DEFAULT 'Mumbai Central',
  points INTEGER DEFAULT 0 NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Issues
CREATE TABLE public.issues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  media_url TEXT,
  media_type TEXT CHECK (media_type IN ('image', 'video')),
  after_image_url TEXT,
  category issue_category NOT NULL DEFAULT 'other',
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  region TEXT NOT NULL,
  status issue_status DEFAULT 'reported' NOT NULL,
  urgency issue_urgency DEFAULT 'medium' NOT NULL,
  sla_due_date TIMESTAMPTZ,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  upvotes INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Timeline events
CREATE TABLE public.timeline_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  issue_id UUID REFERENCES public.issues(id) ON DELETE CASCADE NOT NULL,
  status issue_status NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Comments
CREATE TABLE public.comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  issue_id UUID REFERENCES public.issues(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Notifications
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  message TEXT NOT NULL,
  type notification_type NOT NULL,
  read BOOLEAN DEFAULT FALSE NOT NULL,
  issue_id UUID REFERENCES public.issues(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Badges
CREATE TABLE public.badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  badge_type badge_type NOT NULL,
  awarded_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, badge_type)
);

-- Upvotes tracking
CREATE TABLE public.upvotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  issue_id UUID REFERENCES public.issues(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(issue_id, user_id)
);

-- Indexes
CREATE INDEX idx_issues_status ON public.issues(status);
CREATE INDEX idx_issues_urgency ON public.issues(urgency);
CREATE INDEX idx_issues_category ON public.issues(category);
CREATE INDEX idx_issues_region ON public.issues(region);
CREATE INDEX idx_issues_created_at ON public.issues(created_at DESC);
CREATE INDEX idx_issues_location ON public.issues USING GIST(location);
CREATE INDEX idx_notifications_user ON public.notifications(user_id, read);
CREATE INDEX idx_timeline_issue ON public.timeline_events(issue_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER issues_updated_at
  BEFORE UPDATE ON public.issues
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create timeline on status change
CREATE OR REPLACE FUNCTION create_timeline_on_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.timeline_events (issue_id, status, note)
    VALUES (NEW.id, NEW.status, 'Status updated to ' || NEW.status::text);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER issue_status_timeline
  AFTER UPDATE OF status ON public.issues
  FOR EACH ROW EXECUTE FUNCTION create_timeline_on_status_change();

-- RLS Policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upvotes ENABLE ROW LEVEL SECURITY;

-- Public read for issues
CREATE POLICY "Issues are viewable by everyone" ON public.issues FOR SELECT USING (true);
CREATE POLICY "Users can insert own issues" ON public.issues FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Gov can update issues" ON public.issues FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('government', 'admin'))
);

CREATE POLICY "Users viewable by everyone" ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Timeline viewable by everyone" ON public.timeline_events FOR SELECT USING (true);
CREATE POLICY "Comments viewable by everyone" ON public.comments FOR SELECT USING (true);
CREATE POLICY "Auth users can comment" ON public.comments FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users see own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Badges viewable by everyone" ON public.badges FOR SELECT USING (true);
CREATE POLICY "Upvotes viewable by everyone" ON public.upvotes FOR SELECT USING (true);
CREATE POLICY "Auth users can upvote" ON public.upvotes FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Storage bucket for issue media
-- Run in Supabase Dashboard: Storage > Create bucket "issue-media" (public)

-- Helper function: find nearby issues
CREATE OR REPLACE FUNCTION find_nearby_issues(
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION,
  p_category issue_category,
  p_radius_meters DOUBLE PRECISION DEFAULT 500
)
RETURNS SETOF public.issues AS $$
BEGIN
  RETURN QUERY
  SELECT i.*
  FROM public.issues i
  WHERE i.category = p_category
    AND i.status != 'resolved'
    AND ST_DWithin(
      i.location::geography,
      ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography,
      p_radius_meters
    );
END;
$$ LANGUAGE plpgsql;
