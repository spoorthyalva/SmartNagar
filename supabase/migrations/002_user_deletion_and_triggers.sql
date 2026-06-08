-- Supabase Migration: Account Deletion, Issue Deletion Policy, and Automatic Notification Triggers

-- 1. Account Deletion RPC Function
-- Allows authenticated users to delete their own account from auth.users (cascades to public.users)
CREATE OR REPLACE FUNCTION delete_user_account()
RETURNS void AS $$
DECLARE
  current_user_id UUID;
BEGIN
  current_user_id := auth.uid();
  
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated: current user ID is null';
  END IF;

  DELETE FROM auth.users WHERE id = current_user_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User account not found in auth.users';
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth;

-- Grant execution to authenticated users
GRANT EXECUTE ON FUNCTION public.delete_user_account() TO authenticated;

-- 2. Issue Deletion Policy
-- Allows issue authors to delete their own reported issues
CREATE POLICY "Users can delete own issues" 
ON public.issues 
FOR DELETE 
USING (auth.uid() = user_id);

-- 3. Automatic Notification Triggers

-- Trigger 3.1: Notify on Issue Status Change
CREATE OR REPLACE FUNCTION notify_on_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status AND NEW.user_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, message, type, issue_id)
    VALUES (
      NEW.user_id,
      'Your issue "' || NEW.title || '" status has been updated to ' || NEW.status::text || '.',
      'status_change',
      NEW.id
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER issue_status_notification
  AFTER UPDATE OF status ON public.issues
  FOR EACH ROW EXECUTE FUNCTION notify_on_status_change();


-- Trigger 3.2: Notify on New Comment
CREATE OR REPLACE FUNCTION notify_on_new_comment()
RETURNS TRIGGER AS $$
DECLARE
  v_issue_title TEXT;
  v_issue_owner UUID;
BEGIN
  SELECT title, user_id INTO v_issue_title, v_issue_owner
  FROM public.issues
  WHERE id = NEW.issue_id;

  IF v_issue_owner IS NOT NULL AND v_issue_owner != NEW.user_id THEN
    INSERT INTO public.notifications (user_id, message, type, issue_id)
    VALUES (
      v_issue_owner,
      'Someone commented on your issue "' || v_issue_title || '": "' || substring(NEW.content from 1 for 40) || '..."',
      'comment',
      NEW.issue_id
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER comment_notification
  AFTER INSERT ON public.comments
  FOR EACH ROW EXECUTE FUNCTION notify_on_new_comment();


-- Trigger 3.3: Notify on Upvote Milestones
CREATE OR REPLACE FUNCTION notify_on_upvote_milestone()
RETURNS TRIGGER AS $$
DECLARE
  v_upvote_count INTEGER;
  v_issue_title TEXT;
  v_issue_owner UUID;
BEGIN
  SELECT count(*) INTO v_upvote_count FROM public.upvotes WHERE issue_id = NEW.issue_id;
  
  SELECT title, user_id INTO v_issue_title, v_issue_owner
  FROM public.issues
  WHERE id = NEW.issue_id;

  IF v_issue_owner IS NOT NULL AND v_upvote_count IN (5, 10, 25, 50, 100, 250, 500) THEN
    INSERT INTO public.notifications (user_id, message, type, issue_id)
    VALUES (
      v_issue_owner,
      'Your issue "' || v_issue_title || '" reached ' || v_upvote_count || ' upvotes! 🎉',
      'upvote_milestone',
      NEW.issue_id
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER upvote_milestone_notification
  AFTER INSERT ON public.upvotes
  FOR EACH ROW EXECUTE FUNCTION notify_on_upvote_milestone();
